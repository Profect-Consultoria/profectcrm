import express from 'express';
import { prisma } from './db.js';
import { hashPassword, comparePassword, requireAuth, publicUser } from './auth.js';
import { isGoogleLoginConfigured, getGoogleLoginUrl, getGoogleProfileFromCode } from './googleIdentityAuth.js';

export const authRouter = express.Router();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

async function createUserWithWorkspace({ name, email, passwordHash, googleId, avatarUrl }) {
  const user = await prisma.user.create({
    data: { name, email, passwordHash, googleId, avatarUrl }
  });
  const workspace = await prisma.workspace.create({
    data: {
      name: `Workspace de ${name}`,
      members: {
        create: { userId: user.id, role: 'admin' }
      }
    }
  });
  return { user, workspace };
}

authRouter.post('/signup', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Nome, e-mail e senha são obrigatórios.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'A senha precisa ter pelo menos 6 caracteres.' });
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return res.status(409).json({ error: 'Já existe uma conta com esse e-mail.' });
    }

    const passwordHash = await hashPassword(password);
    const { user, workspace } = await createUserWithWorkspace({
      name,
      email: email.toLowerCase(),
      passwordHash
    });

    req.session.userId = user.id;
    res.json({ user: publicUser(user), workspace: { id: workspace.id, name: workspace.name }, role: 'admin' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar a conta.' });
  }
});

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Informe e-mail e senha.' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }
    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }

    req.session.userId = user.id;
    const membership = await prisma.workspaceMember.findFirst({ where: { userId: user.id }, include: { workspace: true } });
    res.json({
      user: publicUser(user),
      workspace: membership ? { id: membership.workspace.id, name: membership.workspace.name } : null,
      role: membership?.role || null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao fazer login.' });
  }
});

authRouter.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

authRouter.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.session.userId } });
    if (!user) {
      req.session.destroy(() => {});
      return res.status(401).json({ error: 'Sessão inválida.' });
    }
    const membership = await prisma.workspaceMember.findFirst({ where: { userId: user.id }, include: { workspace: true } });
    res.json({
      user: publicUser(user),
      workspace: membership ? { id: membership.workspace.id, name: membership.workspace.name } : null,
      role: membership?.role || null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar usuário.' });
  }
});

authRouter.patch('/me', requireAuth, async (req, res) => {
  const { name, avatarUrl } = req.body || {};
  try {
    const user = await prisma.user.update({
      where: { id: req.session.userId },
      data: {
        ...(name ? { name } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl } : {})
      }
    });
    res.json({ user: publicUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar perfil.' });
  }
});

// --- Entrar com o Google (identidade - não tem relação com a integração de Calendar) ---

authRouter.get('/login/google', (req, res) => {
  if (!isGoogleLoginConfigured()) {
    return res.status(500).send('GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET não configurados no servidor.');
  }
  res.redirect(getGoogleLoginUrl());
});

authRouter.get('/login/google/callback', async (req, res) => {
  const { code, error } = req.query;
  if (error || !code) {
    return res.redirect(`${FRONTEND_URL}/login?error=google`);
  }

  try {
    const profile = await getGoogleProfileFromCode(code);
    if (!profile.email) {
      return res.redirect(`${FRONTEND_URL}/login?error=google`);
    }

    let user = await prisma.user.findFirst({
      where: { OR: [{ googleId: profile.id }, { email: profile.email.toLowerCase() }] }
    });

    if (!user) {
      const created = await createUserWithWorkspace({
        name: profile.name || profile.email,
        email: profile.email.toLowerCase(),
        googleId: profile.id,
        avatarUrl: profile.picture
      });
      user = created.user;
    } else if (!user.googleId) {
      user = await prisma.user.update({ where: { id: user.id }, data: { googleId: profile.id } });
    }

    req.session.userId = user.id;
    res.redirect(`${FRONTEND_URL}/?loggedIn=1`);
  } catch (err) {
    console.error(err);
    res.redirect(`${FRONTEND_URL}/login?error=google`);
  }
});
