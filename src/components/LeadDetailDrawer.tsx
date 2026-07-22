import React, { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  Phone,
  Mail,
  Send,
  Clock,
  UserCheck,
  FileText,
  Star,
  MessageCircle,
  Globe,
  ExternalLink
} from 'lucide-react';
import { Lead, LeadStatus, STATUS_LABELS } from '../types';

interface LeadDetailDrawerProps {
  lead: Lead | null;
  initialTab?: 'timeline' | 'notes';
  onClose: () => void;
  onUpdateStatus: (id: string, newStatus: LeadStatus) => void;
  onEmailLead: (lead: Lead) => void;
  onCallLead: (lead: Lead) => void;
  onAddNote: (leadId: string, note: string) => void;
}

export const LeadDetailDrawer: React.FC<LeadDetailDrawerProps> = ({
  lead,
  initialTab = 'timeline',
  onClose,
  onUpdateStatus,
  onEmailLead,
  onCallLead,
  onAddNote
}) => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'notes'>(initialTab);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    if (lead) setActiveTab(initialTab);
  }, [lead, initialTab]);

  if (!lead) return null;

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    onAddNote(lead.id, newNote.trim());
    setNewNote('');
  };

  return (
    <div className="backdrop-glass" onClick={onClose} style={{
      position: 'fixed',
      inset: 0,
      zIndex: 90,
      display: 'flex',
      justifyContent: 'flex-end'
    }}>
      <div className="animate-slide-right" onClick={(e) => e.stopPropagation()} style={{
        backgroundColor: '#ffffff',
        width: '100%',
        maxWidth: '440px',
        height: '100%',
        boxShadow: '-10px 0 30px rgba(0,0,0,0.15)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Drawer Header */}
        <div style={{
          backgroundColor: '#0b1a2d',
          color: '#ffffff',
          padding: '20px',
          position: 'relative'
        }}>
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer'
            }}
          >
            <X size={20} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '10px' }}>
            <img
              src={lead.avatar}
              alt={lead.name}
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid #6d1af2'
              }}
              onError={(e) => {
                e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(lead.name)}&background=0D8ABC&color=fff`;
              }}
            />
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 700, lineHeight: 1.2 }}>{lead.name}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                <MapPin size={13} /> {lead.location}
              </div>
            </div>
          </div>

          {/* Quick Stats Banner inside header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
            marginTop: '16px',
            backgroundColor: 'rgba(255,255,255,0.08)',
            padding: '10px',
            borderRadius: '8px'
          }}>
            <div>
              <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block' }}>Pontuação do lead</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Star size={14} fill="#38bdf8" /> {lead.score || 85} / 100
              </span>
            </div>
            <div>
              <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block' }}>Status</span>
              <select
                value={lead.status}
                onChange={(e) => onUpdateStatus(lead.id, e.target.value as LeadStatus)}
                style={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  color: '#ffffff',
                  fontSize: '12px',
                  borderRadius: '4px',
                  padding: '2px 6px',
                  marginTop: '2px'
                }}
              >
                <option value="new">{STATUS_LABELS.new}</option>
                <option value="qualified">{STATUS_LABELS.qualified}</option>
                <option value="meeting_scheduled">{STATUS_LABELS.meeting_scheduled}</option>
                <option value="pending">{STATUS_LABELS.pending}</option>
                <option value="rejected">{STATUS_LABELS.rejected}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '10px',
          padding: '14px 20px',
          borderBottom: '1px solid #e2e8f0',
          backgroundColor: '#f8fafc'
        }}>
          <button
            onClick={() => onEmailLead(lead)}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: '8px',
              border: '1px solid #bae6fd',
              backgroundColor: '#f0f9ff',
              color: '#0284c7',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <Mail size={15} /> Enviar e-mail
          </button>

          <button
            onClick={() => onCallLead(lead)}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: '8px',
              border: '1px solid #bbf7d0',
              backgroundColor: '#f0fdf4',
              color: '#16a34a',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <Phone size={15} /> Ligar para o lead
          </button>
        </div>

        {/* Contact Info Detail List */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', fontSize: '13px', color: '#334155' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: '#64748b' }}>Telefone:</span>
            <span style={{ fontWeight: 600 }}>{lead.phone}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: '#64748b' }}>E-mail:</span>
            <span style={{ fontWeight: 600 }}>{lead.email || '—'}</span>
          </div>
          {lead.website && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#64748b' }}>Site:</span>
              <a href={lead.website} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, color: '#0284c7', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Globe size={13} /> {lead.website.replace(/^https?:\/\//, '')}
              </a>
            </div>
          )}
          {lead.whatsapp && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#64748b' }}>WhatsApp:</span>
              <a href={lead.whatsapp} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, color: '#16a34a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MessageCircle size={13} /> Abrir conversa
              </a>
            </div>
          )}
          {lead.googleMapsUrl && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#64748b' }}>Google Maps:</span>
              <a href={lead.googleMapsUrl} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, color: '#0284c7', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <ExternalLink size={13} /> Ver perfil
              </a>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#64748b' }}>Data de criação:</span>
            <span>{lead.createdAt || '2026-07-20'}</span>
          </div>
        </div>

        {/* Content Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
          <button
            onClick={() => setActiveTab('timeline')}
            style={{
              flex: 1,
              padding: '12px',
              fontSize: '13px',
              fontWeight: activeTab === 'timeline' ? 700 : 500,
              color: activeTab === 'timeline' ? '#6d1af2' : '#64748b',
              borderBottom: activeTab === 'timeline' ? '2px solid #6d1af2' : 'none',
              background: 'none',
              borderTop: 'none',
              borderLeft: 'none',
              borderRight: 'none',
              cursor: 'pointer'
            }}
          >
            Linha do tempo
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            style={{
              flex: 1,
              padding: '12px',
              fontSize: '13px',
              fontWeight: activeTab === 'notes' ? 700 : 500,
              color: activeTab === 'notes' ? '#6d1af2' : '#64748b',
              borderBottom: activeTab === 'notes' ? '2px solid #6d1af2' : 'none',
              background: 'none',
              borderTop: 'none',
              borderLeft: 'none',
              borderRight: 'none',
              cursor: 'pointer'
            }}
          >
            Notas rápidas
          </button>
        </div>

        {/* Tab Contents */}
        <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
          {activeTab === 'timeline' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#e0f2fe',
                  color: '#0284c7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <UserCheck size={14} />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>Lead criado</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Adicionado pelo painel do Profect CRM</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>20 de julho de 2026 às 09:30</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#dcfce7',
                  color: '#16a34a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Clock size={14} />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>Status atualizado para {STATUS_LABELS[lead.status]}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Etapa do funil atualizada por Jane Cooper</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>Hoje às 11:15</div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <form onSubmit={handleAddNote} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Adicionar uma nova nota..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#6d1af2',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <Send size={15} />
                </button>
              </form>

              {lead.notes && (
                <div style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  fontSize: '13px',
                  color: '#334155'
                }}>
                  <FileText size={14} style={{ color: '#0284c7', marginBottom: '4px' }} />
                  {lead.notes}
                </div>
              )}

              {(lead.noteLog || []).map((entry, index) => (
                <div key={index} style={{
                  backgroundColor: '#f0f9ff',
                  border: '1px solid #bae6fd',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  fontSize: '13px',
                  color: '#0369a1'
                }}>
                  <div>{entry.text}</div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                    {new Date(entry.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
              {(!lead.noteLog || lead.noteLog.length === 0) && (
                <p style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', padding: '10px 0' }}>
                  Nenhuma nota rápida ainda.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
