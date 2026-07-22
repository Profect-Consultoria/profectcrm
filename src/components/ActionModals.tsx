import React, { useState } from 'react';
import { X, Send, PhoneCall, Workflow, CheckCircle, AlertCircle } from 'lucide-react';
import { Lead } from '../types';

/* Email Modal */
export const EmailComposerModal: React.FC<{
  lead: Lead | null;
  onClose: () => void;
  onSend: (subject: string, body: string) => void;
}> = ({ lead, onClose, onSend }) => {
  const [subject, setSubject] = useState(`Retorno sobre Profect CRM`);
  const [body, setBody] = useState(`Olá ${lead?.name || 'tudo bem'},\n\nGostaria de falar sobre nossas oportunidades de negócio.`);

  if (!lead) return null;

  return (
    <div className="backdrop-glass" onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="animate-modal" onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '500px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', backgroundColor: '#0b1a2d', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700 }}>Escrever e-mail para {lead.name}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={18} /></button>
        </div>
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Para:</label>
            <input type="text" readOnly value={lead.email} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontSize: '13px' }} />
          </div>
          <div>
            <label style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Assunto:</label>
            <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
          </div>
          <div>
            <label style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Mensagem:</label>
            <textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', resize: 'none' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <button onClick={onClose} style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#fff', fontSize: '13px', cursor: 'pointer' }}>Cancelar</button>
            <button onClick={() => { onSend(subject, body); onClose(); }} style={{ padding: '8px 18px', borderRadius: '6px', border: 'none', backgroundColor: '#6d1af2', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Send size={14} /> Enviar e-mail
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* Call Simulator Modal */
export const CallModal: React.FC<{
  lead: Lead | null;
  onClose: () => void;
  onCallLogged: (lead: Lead) => void;
}> = ({ lead, onClose, onCallLogged }) => {
  const [callingState, setCallingState] = useState<'calling' | 'connected'>('calling');

  React.useEffect(() => {
    setCallingState('calling');
  }, [lead]);

  if (!lead) return null;

  const handleAnswer = () => {
    setCallingState('connected');
    onCallLogged(lead);
  };

  return (
    <div className="backdrop-glass" onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="animate-modal" onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#0b1a2d', color: '#ffffff', borderRadius: '20px', width: '100%', maxWidth: '380px', padding: '30px 20px', textAlign: 'center', boxShadow: '0 25px 50px rgba(0,0,0,0.4)' }}>
        <img src={lead.avatar} alt={lead.name} style={{ width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 16px auto', border: '3px solid #6d1af2', objectFit: 'cover' }} />
        <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{lead.name}</h3>
        <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>{lead.phone}</p>

        <div style={{ margin: '24px 0', fontSize: '14px', fontWeight: 600, color: '#38bdf8' }}>
          {callingState === 'calling' ? 'Discando para o contato...' : '00:14 - Chamada em andamento'}
        </div>

        {callingState === 'calling' && (
          <button onClick={handleAnswer} style={{ padding: '8px 16px', borderRadius: '20px', border: 'none', backgroundColor: '#10b981', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer', marginBottom: '20px' }}>
            Simular atendimento
          </button>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
          <button onClick={onClose} style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#ef4444', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', margin: '0 auto' }}>
            <PhoneCall size={20} style={{ transform: 'rotate(135deg)' }} />
          </button>
        </div>
      </div>
    </div>
  );
};

/* Integrations Modal */
export const IntegrationsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const [googleStatus, setGoogleStatus] = useState<{ configured: boolean; connected: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/google/status');
      const data = await res.json();
      setGoogleStatus(data);
    } catch {
      setGoogleStatus({ configured: false, connected: false });
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (isOpen) {
      fetchStatus();
    }
  }, [isOpen]);

  const handleDisconnect = async () => {
    try {
      await fetch('/api/auth/google/disconnect', { method: 'POST' });
      fetchStatus();
    } catch (e) {
      console.error(e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="backdrop-glass" onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="animate-modal" onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '540px', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Workflow size={22} style={{ color: '#6d1af2' }} />
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>Integrações com Google APIs</h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={18} /></button>
        </div>
        <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '20px' }}>
          Gerencie suas conexões de API com a plataforma Google (Places API para captura de leads e Google Calendar / Meet para agendamento).
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Google Places API */}
          <div style={{ padding: '14px 16px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '14px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                Google Places API
                <span style={{ fontSize: '11px', padding: '2px 6px', borderRadius: '4px', backgroundColor: '#e2e8f0', color: '#475569' }}>Busca de Leads</span>
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                Captação automática de telefone, site, endereço e WhatsApp via Google Meu Negócio
              </div>
            </div>
            <span style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '12px', backgroundColor: '#f5f0ff', color: '#6d1af2', fontWeight: 600, flexShrink: 0 }}>
              Pronto / Ativo
            </span>
          </div>

          {/* Google Calendar & Meet OAuth */}
          <div style={{ padding: '14px 16px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ flex: 1, minWidth: '240px' }}>
              <div style={{ fontWeight: 700, fontSize: '14px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                Google Agenda & Google Meet
                <span style={{ fontSize: '11px', padding: '2px 6px', borderRadius: '4px', backgroundColor: '#e0f2fe', color: '#0369a1' }}>OAuth 2.0</span>
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                Agendamento de reuniões diretamente no seu Google Calendar com salas Meet geradas automaticamente
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {googleStatus?.connected ? (
                <>
                  <span style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '12px', backgroundColor: '#dcfce7', color: '#15803d', fontWeight: 600 }}>Conectado</span>
                  <button onClick={handleDisconnect} style={{ fontSize: '11px', padding: '4px 8px', borderRadius: '6px', border: '1px solid #fecaca', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>Desconectar</button>
                </>
              ) : (
                <a
                  href="/api/auth/google/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '12px', padding: '6px 12px', borderRadius: '6px', backgroundColor: '#6d1af2', color: '#ffffff', fontWeight: 600, textDecoration: 'none', display: 'inline-block' }}
                >
                  Conectar Conta Google
                </a>
              )}
            </div>
          </div>
        </div>

        <div style={{ marginTop: '20px', textAlign: 'right' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', backgroundColor: '#6d1af2', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Fechar</button>
        </div>
      </div>
    </div>
  );
};

/* Toast Notification Component */
export const Toast: React.FC<{
  message: string | null;
  onClose: () => void;
}> = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="animate-fade-in" style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 120,
      backgroundColor: '#0f172a',
      color: '#ffffff',
      padding: '12px 18px',
      borderRadius: '10px',
      boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      fontSize: '13px',
      fontWeight: 500
    }}>
      <CheckCircle size={16} style={{ color: '#38bdf8' }} />
      <span>{message}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', marginLeft: '8px' }}><X size={14} /></button>
    </div>
  );
};
