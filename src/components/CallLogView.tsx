import React from 'react';
import { Phone, User } from 'lucide-react';
import { CallLogEntry, Lead } from '../types';

interface CallLogViewProps {
  callLogs: CallLogEntry[];
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
}

export const CallLogView: React.FC<CallLogViewProps> = ({ callLogs, leads, onSelectLead }) => {
  const sorted = [...callLogs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div style={{ padding: '20px 24px 24px 24px', width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          backgroundColor: '#f5f0ff',
          color: '#6d1af2',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Phone size={18} />
        </div>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
          Histórico de chamadas — {callLogs.length} registro{callLogs.length === 1 ? '' : 's'}
        </h1>
      </div>

      {sorted.length === 0 ? (
        <div style={{
          padding: '48px 20px',
          textAlign: 'center',
          color: '#94a3b8',
          fontSize: '13px',
          border: '2px dashed #e2e8f0',
          borderRadius: '12px',
          backgroundColor: '#ffffff'
        }}>
          Nenhuma ligação registrada ainda. Clique no ícone de telefone de um lead e simule o atendimento para registrar aqui.
        </div>
      ) : (
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #eaecf0',
          boxShadow: 'var(--shadow-sm)',
          overflow: 'hidden'
        }}>
          {sorted.map((entry) => {
            const lead = leads.find((l) => l.id === entry.leadId);
            return (
              <div
                key={entry.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 20px',
                  borderBottom: '1px solid #f1f5f9'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#f0fdf4',
                    color: '#16a34a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Phone size={14} />
                  </div>
                  <button
                    onClick={() => lead && onSelectLead(lead)}
                    style={{ background: 'none', border: 'none', cursor: lead ? 'pointer' : 'default', textAlign: 'left', padding: 0, display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <User size={13} style={{ color: '#94a3b8' }} />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{entry.leadName}</span>
                  </button>
                </div>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {new Date(entry.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
