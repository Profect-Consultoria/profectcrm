import express from 'express';
import crypto from 'crypto';
import { prisma } from './db.js';
import { requireAuth, attachMembership, requireAdmin, publicUser } from './auth.js';
import { hashPassword, comparePassword } from './auth.js';
import { sendInviteEmail } from './email.js';

export const workspaceRouter = express.Router();

const INVITE_EXPIRY_DAYS = 7;

workspaceRouter.use(requireAuth, attachMembership);

workspaceRouter.get('/', async (req, res) => {
  const workspace = await prisma.workspace.findUnique({ where: { id: req.membership.workspaceId } });
  res.json({ workspace, role: req.membership.role });
});

workspaceRouter.patch('/', requireAdmin, async (req, res) => {
  const { name } = req.body || {};
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Informe um nome para o workspace.' });
  }
  const workspace = await prisma.workspace.update({
    where: { id: req.membership.workspaceId },
    data: { name: name.trim() }
  });
  res.json({ workspace });
});

workspaceRouter.get('/members', async (req, res) => {
  const [members, invites] = await Promise.all([
    prisma.workspaceMember.findMany({
      where: { workspaceId: req.membership.workspaceId },
      include: { user: true },
      orderBy: { createdAt: 'asc' }
    }),
    prisma.invite.findMany({
      where: { workspaceId: req.membership.workspaceId, status: 'pending' },
      orderBy: { createdAt: 'desc' }
    })
  ]);

  res.json({
    members: members.map((m) => ({
      id: m.id,
      role: m.role,
      createdAt: m.createdAt,
      user: publicUser(m.user)
    })),
    invites: invites.map((i) => ({
      id: i.id,
      email: i.email,
      role: i.role,
      createdAt: i.createdAt,
      expiresAt: i.expiresAt
    }))
  });
});

workspaceRouter.post('/invites', requireAdmin, async (req, res) => {
  const { email, role } = req.body || {};
  if (!email || !email.trim()) {
    return res.status(400).json({ error: 'Informe o e-mail do convidado.' });
  }
  if (!['admin', 'member'].includes(role)) {
    return res.status(400).json({ error: 'Papel inválido. Use "admin" ou "member".' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingMember = await prisma.workspaceMember.findFirst({
    where: { workspaceId: req.membership.workspaceId, user: { email: normalizedEmail } }
  });
  if (existingMember) {
    return res.status(409).json({ error: 'Essa pessoa já faz parte do workspace.' });
  }

  const existingInvite = await prisma.invite.findFirst({
    where: { workspaceId: req.membership.workspaceId, email: normalizedEmail, status: 'pending' }
  });
  if (existingInvite) {
    return res.status(409).json({ error: 'Já existe um convite pendente para esse e-mail.' });
  }

  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + INVITE_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

  const [workspace, inviter] = await Promise.all([
    prisma.workspace.findUnique({ where: { id: req.membership.workspaceId } }),
    prisma.user.findUnique({ where: { id: req.session.userId } })
  ]);

  const invite = await prisma.invite.create({
    data: {
      workspaceId: req.membership.workspaceId,
      email: normalizedEmail,
      role,
      token,
      expiresAt,
      invitedById: req.session.userId
    }
  });

  try {
    await sendInviteEmail({
      to: normalizedEmail,
      workspaceName: workspace.name,
      inviterName: inviter.name,
      role,
      token
    });
  } catch (err) {
    console.error(err);
    // O convite fica registrado mesmo se o e-mail falhar, mas avisamos o admin
    return res.status(502).json({ error: err.message, invite: { id: invite.id, email: invite.email } });
  }

  res.json({ invite: { id: invite.id, email: invite.email, role: invite.role, createdAt: invite.createdAt } });
});

workspaceRouter.delete('/invites/:id', requireAdmin, async (req, res) => {
  const invite = await prisma.invite.findUnique({ where: { id: req.params.id } });
  if (!invite || invite.workspaceId !== req.membership.workspaceId) {
    return res.status(404).json({ error: 'Convite não encontrado.' });
  }
  await prisma.invite.delete({ where: { id: invite.id } });
  res.json({ ok: true });
});

workspaceRouter.patch('/members/:id', requireAdmin, async (req, res) => {
  const { role } = req.body || {};
  if (!['admin', 'member'].includes(role)) {
    return res.status(400).json({ error: 'Papel inválido. Use "admin" ou "member".' });
  }

  const member = await prisma.workspaceMember.findUnique({ where: { id: req.params.id } });
  if (!member || member.workspaceId !== req.membership.workspaceId) {
    return res.status(404).json({ error: 'Membro não encontrado.' });
  }

  if (member.role === 'admin' && role === 'member') {
    const adminCount = await prisma.workspaceMember.count({
      where: { workspaceId: req.membership.workspaceId, role: 'admin' }
    });
    if (adminCount <= 1) {
      return res.status(400).json({ error: 'Não é possível remover o último administrador do workspace.' });
    }
  }

  const updated = await prisma.workspaceMember.update({ where: { id: member.id }, data: { role } });
  res.json({ member: updated });
});

workspaceRouter.delete('/members/:id', requireAdmin, async (req, res) => {
  const member = await prisma.workspaceMember.findUnique({ where: { id: req.params.id } });
  if (!member || member.workspaceId !== req.membership.workspaceId) {
    return res.status(404).json({ error: 'Membro não encontrado.' });
  }

  if (member.role === 'admin') {
    const adminCount = await prisma.workspaceMember.count({
      where: { workspaceId: req.membership.workspaceId, role: 'admin' }
    });
    if (adminCount <= 1) {
      return res.status(400).json({ error: 'Não é possível remover o último administrador do workspace.' });
    }
  }

  await prisma.workspaceMember.delete({ where: { id: member.id } });
  res.json({ ok: true });
});

// --- Fluxo público de aceite de convite (sem sessão ainda) ---

export const inviteRouter = express.Router();

inviteRouter.get('/:token', async (req, res) => {
  const invite = await prisma.invite.findUnique({
    where: { token: req.params.token },
    include: { workspace: true, invitedBy: true }
  });

  if (!invite) {
    return res.status(404).json({ error: 'Convite não encontrado.' });
  }
  const expired = invite.status !== 'pending' || invite.expiresAt < new Date();
  const existingUser = await prisma.user.findUnique({ where: { email: invite.email } });

  res.json({
    valid: !expired,
    email: invite.email,
    role: invite.role,
    workspaceName: invite.workspace.name,
    inviterName: invite.invitedBy.name,
    userExists: Boolean(existingUser)
  });
});

// Cria conta nova a partir do convite (quando o e-mail convidado ainda não tem usuário)
inviteRouter.post('/:token/accept', async (req, res) => {
  const { name, password } = req.body || {};
  if (!name || !password || password.length < 6) {
    return res.status(400).json({ error: 'Informe nome e uma senha com pelo menos 6 caracteres.' });
  }

  const invite = await prisma.invite.findUnique({ where: { token: req.params.token }, include: { workspace: true } });
  if (!invite || invite.status !== 'pending' || invite.expiresAt < new Date()) {
    return res.status(400).json({ error: 'Convite inválido ou expirado.' });
  }

  const existingUser = await prisma.user.findUnique({ where: { email: invite.email } });
  if (existingUser) {
    return res.status(409).json({ error: 'Já existe uma conta com esse e-mail. Faça login para aceitar o convite.' });
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({ data: { name, email: invite.email, passwordHash } });
  await prisma.workspaceMember.create({ data: { workspaceId: invite.workspaceId, userId: user.id, role: invite.role } });
  await prisma.invite.update({ where: { id: invite.id }, data: { status: 'accepted' } });

  req.session.userId = user.id;
  res.json({ user: publicUser(user), workspace: { id: invite.workspace.id, name: invite.workspace.name }, role: invite.role });
});

// Entra num convite usando uma conta que já existe (faz login e associa ao workspace)
inviteRouter.post('/:token/login-and-join', async (req, res) => {
  const { password } = req.body || {};
  const invite = await prisma.invite.findUnique({ where: { token: req.params.token }, include: { workspace: true } });
  if (!invite || invite.status !== 'pending' || invite.expiresAt < new Date()) {
    return res.status(400).json({ error: 'Convite inválido ou expirado.' });
  }

  const user = await prisma.user.findUnique({ where: { email: invite.email } });
  if (!user || !user.passwordHash) {
    return res.status(401).json({ error: 'Não foi possível autenticar com essa conta.' });
  }
  const valid = await comparePassword(password || '', user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Senha incorreta.' });
  }

  const alreadyMember = await prisma.workspaceMember.findFirst({ where: { workspaceId: invite.workspaceId, userId: user.id } });
  if (!alreadyMember) {
    await prisma.workspaceMember.create({ data: { workspaceId: invite.workspaceId, userId: user.id, role: invite.role } });
  }
  await prisma.invite.update({ where: { id: invite.id }, data: { status: 'accepted' } });

  req.session.userId = user.id;
  res.json({ user: publicUser(user), workspace: { id: invite.workspace.id, name: invite.workspace.name }, role: invite.role });
});
