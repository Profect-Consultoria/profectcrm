import React, { useState, useEffect } from 'react';
import { Search, User, Plus, Download, X } from 'lucide-react';
import { Lead, STATUS_LABELS } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onOpenCreateLead: () => void;
  onExport: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  leads,
  onSelectLead,
  onOpenCreateLead,
  onExport
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        if (isOpen) onClose();
        else setQuery('');
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredLeads = leads.filter(
    (l) =>
      l.name.toLowerCase().includes(query.toLowerCase()) ||
      l.email.toLowerCase().includes(query.toLowerCase()) ||
      l.location.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 5);

  return (
    <div className="backdrop-glass" onClick={onClose} style={{
      position: 'fixed',
      inset: 0,
      zIndex: 110,
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      paddingTop: '100px'
    }}>
      <div className="animate-modal" onClick={(e) => e.stopPropagation()} style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '560px',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
        overflow: 'hidden',
        border: '1px solid #cbd5e1'
      }}>
        {/* Search input header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          padding: '14px 18px',
          borderBottom: '1px solid #e2e8f0',
          gap: '10px'
        }}>
          <Search size={18} style={{ color: '#94a3b8' }} />
          <input
            autoFocus
            type="text"
            placeholder="Digite um comando ou busque leads (ex: Albert)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: '15px',
              color: '#0f172a'
            }}
          />
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        {/* Results list */}
        <div style={{ maxHeight: '320px', overflowY: 'auto', padding: '8px 0' }}>
          {/* Quick Actions */}
          <div style={{ padding: '6px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
            Ações
          </div>
          <div
            onClick={() => { onClose(); onOpenCreateLead(); }}
            style={{
              padding: '10px 16px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
              color: '#0f172a'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Plus size={16} style={{ color: '#6d1af2' }} /> Criar novo lead
          </div>
          <div
            onClick={() => { onClose(); onExport(); }}
            style={{
              padding: '10px 16px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
              color: '#0f172a'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Download size={16} style={{ color: '#0284c7' }} /> Exportar leads atuais (CSV)
          </div>

          {/* Leads correspondentes */}
          <div style={{ padding: '12px 16px 6px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
            Leads ({filteredLeads.length})
          </div>
          {filteredLeads.map((lead) => (
            <div
              key={lead.id}
              onClick={() => { onClose(); onSelectLead(lead); }}
              style={{
                padding: '10px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <User size={16} style={{ color: '#64748b' }} />
                <div>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{lead.name}</span>
                  <span style={{ fontSize: '12px', color: '#64748b', marginLeft: '8px' }}>{lead.location}</span>
                </div>
              </div>
              <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '12px', backgroundColor: '#e2e8f0', color: '#475569' }}>
                {STATUS_LABELS[lead.status]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
