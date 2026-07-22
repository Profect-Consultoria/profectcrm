import React, { useEffect, useState } from 'react';
import { UserPlus, Trash2, Shield, User as UserIcon, AlertCircle, Loader2, Mail, X } from 'lucide-react';
import { MemberRole, PendingInvite, WorkspaceInfo, WorkspaceMemberInfo } from '../types';

interface WorkspaceMembersViewProps {
  workspace: WorkspaceInfo | null;
  currentRole: MemberRole | null;
  currentUserId: string;
  onRenameWorkspace: (name: string) => void;
}

export const WorkspaceMembersView: React.FC<WorkspaceMembersViewProps> = ({ workspace, currentRole, currentUserId, onRenameWorkspace }) => {
  const [members, setMembers] = useState<WorkspaceMemberInfo[]>([]);
  const [invites, setInvites] = useState<PendingInvite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<MemberRole>('member');
  const [isInviting, setIsInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null);

  const [workspaceName, setWorkspaceName] = useState(workspace?.name || '');

  const isAdmin = currentRole === 'admin';

  const loadMembers = () => {
    setIsLoading(true);
    setLoadError(null);
    fetch('/api/workspace/members', { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setMembers(data.members);
        setInvites(data.invites);
      })
      .catch((err) => setLoadError(err instanceof Error ? err.message : 'Erro ao carregar membros.'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadMembers();
  }, []);

  useEffect(() => {
    setWorkspaceName(workspace?.name || '');
  }, [workspace]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    setInviteSuccess(null);
    setIsInviting(true);
    try {
      const res = await fetch('/api/workspace/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: inviteEmail, role: inviteRole })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Não foi possível enviar o convite.');
      setInviteSuccess(`Convite enviado para ${inviteEmail}`);
      setInviteEmail('');
      loadMembers();
    } catch (err) {
      setInviteError(err instanceof Error ? err.message : 'Erro ao enviar convite.');
    } finally {
      setIsInviting(false);
    }
  };

  const handleCancelInvite = async (id: string) => {
    await fetch(`/api/workspace/invites/${id}`, { method: 'DELETE', credentials: 'include' });
    loadMembers();
  };

  const handleChangeRole = async (memberId: string, role: MemberRole) => {
    const res = await fetch(`/api/workspace/members/${memberId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ role })
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Não foi possível alterar o papel.');
      return;
    }
    loadMembers();
  };

  const handleRemoveMember = async (memberId: string, name: string) => {
    if (!window.confirm(`Remover "${name}" do workspace?`)) return;
    const res = await fetch(`/api/workspace/members/${memberId}`, { method: 'DELETE', credentials: 'include' });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Não foi possível remover o membro.');
      return;
    }
    loadMembers();
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceName.trim()) return;
    onRenameWorkspace(workspaceName.trim());
  };

  return (
    <div style={{ padding: '20px 24px 24px 24px', width: '100%', maxWidth: '760px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#f5f0ff', color: '#6d1af2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Shield size={18} />
        </div>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>Equipe do workspace</h1>
      </div>

      {isAdmin && (
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #eaecf0', borderRadius: '12px', padding: '18px', marginBottom: '18px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>Nome do workspace</h3>
          <form onSubmit={handleRenameSubmit} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              style={{ flex: 1, padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
            />
            <button type="submit" style={{ padding: '9px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#6d1af2', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
              Salvar
            </button>
          </form>
        </div>
      )}

      {isAdmin && (
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #eaecf0', borderRadius: '12px', padding: '18px', marginBottom: '18px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <UserPlus size={16} style={{ color: '#6d1af2' }} /> Convidar novo membro
          </h3>
          <form onSubmit={handleInvite} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              type="email"
              required
              placeholder="email@exemplo.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              style={{ flex: 1, minWidth: '200px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as MemberRole)}
              style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: '#ffffff' }}
            >
              <option value="member">Membro</option>
              <option value="admin">Administrador</option>
            </select>
            <button
              type="submit"
              disabled={isInviting}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', borderRadius: '8px', border: 'none', backgroundColor: isInviting ? '#c4b5fd' : '#6d1af2', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: isInviting ? 'not-allowed' : 'pointer' }}
            >
              {isInviting ? <Loader2 size={14} className="spin" /> : <Mail size={14} />}
              Enviar convite
            </button>
          </form>
          {inviteError && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: '#b91c1c', fontSize: '12px', marginTop: '10px' }}>
              <AlertCircle size={13} style={{ flexShrink: 0, marginTop: '1px' }} /> {inviteError}
            </div>
          )}
          {inviteSuccess && (
            <div style={{ color: '#15803d', fontSize: '12px', marginTop: '10px' }}>{inviteSuccess}</div>
          )}
        </div>
      )}

      {loadError && (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', padding: '10px 12px', fontSize: '13px', marginBottom: '16px' }}>
          <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>{loadError}</span>
        </div>
      )}

      <div style={{ backgroundColor: '#ffffff', border: '1px solid #eaecf0', borderRadius: '12px', overflow: 'hidden', marginBottom: '18px' }}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid #f1f5f9', fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
          Membros ({members.length})
        </div>
        {isLoading ? (
          <div style={{ padding: '24px', textAlign: 'center' }}><Loader2 size={18} className="spin" style={{ color: '#6d1af2' }} /></div>
        ) : (
          members.map((member) => (
            <div key={member.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 18px', borderBottom: '1px solid #f1f5f9' }}>
              {member.user.avatarUrl ? (
                <img src={member.user.avatarUrl} alt={member.user.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#6d1af2', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>
                  <UserIcon size={15} />
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>
                  {member.user.name} {member.user.id === currentUserId && <span style={{ color: '#94a3b8', fontWeight: 400 }}>(você)</span>}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{member.user.email}</div>
              </div>

              {isAdmin ? (
                <>
                  <select
                    value={member.role}
                    onChange={(e) => handleChangeRole(member.id, e.target.value as MemberRole)}
                    style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '12px', backgroundColor: '#ffffff', color: '#334155' }}
                  >
                    <option value="member">Membro</option>
                    <option value="admin">Administrador</option>
                  </select>
                  <button
                    onClick={() => handleRemoveMember(member.id, member.user.name)}
                    title="Remover do workspace"
                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                  >
                    <Trash2 size={15} />
                  </button>
                </>
              ) : (
                <span style={{ fontSize: '12px', padding: '3px 10px', borderRadius: '12px', backgroundColor: member.role === 'admin' ? '#f5f0ff' : '#f1f5f9', color: member.role === 'admin' ? '#6d1af2' : '#475569', fontWeight: 600 }}>
                  {member.role === 'admin' ? 'Administrador' : 'Membro'}
                </span>
              )}
            </div>
          ))
        )}
      </div>

      {isAdmin && invites.length > 0 && (
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #eaecf0', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid #f1f5f9', fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
            Convites pendentes ({invites.length})
          </div>
          {invites.map((invite) => (
            <div key={invite.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 18px', borderBottom: '1px solid #f1f5f9' }}>
              <Mail size={16} style={{ color: '#94a3b8' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{invite.email}</div>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                  {invite.role === 'admin' ? 'Administrador' : 'Membro'} · expira em {new Date(invite.expiresAt).toLocaleDateString('pt-BR')}
                </div>
              </div>
              <button
                onClick={() => handleCancelInvite(invite.id)}
                title="Cancelar convite"
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
