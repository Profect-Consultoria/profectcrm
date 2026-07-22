import bcrypt from 'bcryptjs';
import { prisma } from './db.js';

export function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// Exige que exista uma sessão de usuário válida
export function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Não autenticado. Faça login novamente.' });
  }
  next();
}

// Resolve o workspace ativo do usuário logado (por enquanto, o primeiro em que ele é membro)
// e anexa req.membership com { workspaceId, role } para as rotas seguintes usarem.
export async function attachMembership(req, res, next) {
  try {
    const membership = await prisma.workspaceMember.findFirst({
      where: { userId: req.session.userId },
      orderBy: { createdAt: 'asc' }
    });
    if (!membership) {
      return res.status(403).json({ error: 'Usuário não pertence a nenhum espaço de trabalho.' });
    }
    req.membership = membership;
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao carregar o espaço de trabalho.' });
  }
}

// Exige que o membro logado seja administrador do workspace ativo
export function requireAdmin(req, res, next) {
  if (!req.membership || req.membership.role !== 'admin') {
    return res.status(403).json({ error: 'Apenas administradores podem executar essa ação.' });
  }
  next();
}

export function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl
  };
}
