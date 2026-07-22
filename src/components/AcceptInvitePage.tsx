import React, { useEffect, useState } from 'react';
import { Lock, User, AlertCircle, Loader2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { AuthUser, InviteDetails, MemberRole, WorkspaceInfo } from '../types';

interface AcceptInvitePageProps {
  token: string;
  onAuthenticated: (data: { user: AuthUser; workspace: WorkspaceInfo | null; role: MemberRole | null }) => void;
}

export const AcceptInvitePage: React.FC<AcceptInvitePageProps> = ({ token, onAuthenticated }) => {
  const [invite, setInvite] = useState<InviteDetails | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/invites/${token}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setLoadError(data.error);
        } else {
          setInvite(data);
        }
      })
      .catch(() => setLoadError('Não foi possível carregar o convite.'));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invite) return;
    setFormError(null);
    setIsSubmitting(true);
    try {
      const endpoint = invite.userExists ? 'login-and-join' : 'accept';
      const body = invite.userExists ? { password } : { name, password };
      const res = await fetch(`/api/invites/${token}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Não foi possível aceitar o convite.');
      }
      onAuthenticated(data);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro inesperado.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--bg-main)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '380px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
        padding: '32px 28px'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <BrandLogo size={44} />
          <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', textAlign: 'center' }}>Convite para workspace</h1>
        </div>

        {loadError && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', padding: '10px 12px', fontSize: '13px' }}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{loadError}</span>
          </div>
        )}

        {!invite && !loadError && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
            <Loader2 size={22} className="spin" style={{ color: '#6d1af2' }} />
          </div>
        )}

        {invite && !invite.valid && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', padding: '10px 12px', fontSize: '13px' }}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>Este convite já foi usado ou expirou. Peça para o administrador enviar um novo.</span>
          </div>
        )}

        {invite && invite.valid && (
          <>
            <p style={{ fontSize: '13px', color: '#334155', textAlign: 'center', marginBottom: '20px', lineHeight: 1.5 }}>
              <strong>{invite.inviterName}</strong> convidou <strong>{invite.email}</strong> para colaborar no workspace{' '}
              <strong>{invite.workspaceName}</strong> como {invite.role === 'admin' ? 'Administrador' : 'Membro'}.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {!invite.userExists && (
                <div style={{ position: 'relative' }}>
                  <User size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="text"
                    required
                    placeholder="Seu nome"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                  />
                </div>
              )}

              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder={invite.userExists ? 'Sua senha' : 'Crie uma senha'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                />
              </div>

              {formError && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', padding: '8px 10px', fontSize: '12px' }}>
                  <AlertCircle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: isSubmitting ? '#c4b5fd' : '#6d1af2',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                {isSubmitting && <Loader2 size={15} className="spin" />}
                {invite.userExists ? 'Entrar e aceitar convite' : 'Criar conta e entrar no workspace'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
