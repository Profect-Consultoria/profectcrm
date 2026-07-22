import React from 'react';
import { Trash2, RotateCcw, MapPin } from 'lucide-react';
import { Lead } from '../types';

interface TrashViewProps {
  leads: Lead[];
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
}

export const TrashView: React.FC<TrashViewProps> = ({ leads, onRestore, onPermanentDelete }) => {
  return (
    <div style={{ padding: '0 24px 24px 24px', width: '100%' }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #eaecf0',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden'
      }}>
        {leads.length === 0 ? (
          <div style={{ padding: '48px 20px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
            A lixeira está vazia.
          </div>
        ) : (
          leads.map((lead) => (
            <div
              key={lead.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px 20px',
                borderBottom: '1px solid #f1f5f9'
              }}
            >
              <img
                src={lead.avatar}
                alt={lead.name}
                style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                onError={(e) => {
                  e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(lead.name)}&background=0D8ABC&color=fff`;
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{lead.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#64748b' }}>
                  <MapPin size={12} /> {lead.location}
                </div>
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', flexShrink: 0 }}>
                Excluído em {lead.deletedAt ? new Date(lead.deletedAt).toLocaleDateString('pt-BR') : '—'}
              </div>
              <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                <button
                  onClick={() => onRestore(lead.id)}
                  title="Restaurar lead"
                  style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '6px', backgroundColor: '#f5f0ff', border: '1px solid #ddd6fe', color: '#6d1af2', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  <RotateCcw size={13} /> Restaurar
                </button>
                <button
                  onClick={() => onPermanentDelete(lead.id)}
                  title="Excluir definitivamente"
                  style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '6px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  <Trash2 size={13} /> Excluir definitivamente
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
