import React, { useRef, useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  MoreVertical,
  FileText,
  UserCheck,
  Trash2,
  Edit3,
  MessageCircle,
  Globe,
  ExternalLink,
  CalendarClock,
  Video
} from 'lucide-react';
import { Lead, Meeting } from '../types';
import { useClickOutside } from '../hooks/useClickOutside';

interface LeadCardProps {
  lead: Lead;
  meeting?: Meeting;
  onSelectLead: (lead: Lead) => void;
  onQuickNote: (lead: Lead) => void;
  onEmailLead: (lead: Lead) => void;
  onCallLead: (lead: Lead) => void;
  onDeleteLead: (id: string) => void;
  onEditLead: (lead: Lead) => void;
  onScheduleMeeting: (lead: Lead) => void;
}

export const LeadCard: React.FC<LeadCardProps> = ({
  lead,
  meeting,
  onSelectLead,
  onQuickNote,
  onEmailLead,
  onCallLead,
  onDeleteLead,
  onEditLead,
  onScheduleMeeting
}) => {
  const [showCardMenu, setShowCardMenu] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const cardMenuRef = useRef<HTMLDivElement>(null);

  useClickOutside(cardMenuRef, () => setShowCardMenu(false), showCardMenu);

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', lead.id);
    e.dataTransfer.effectAllowed = 'move';
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`lead-card ${isDragging ? 'is-dragging' : ''}`}
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '10px',
        border: '1px solid var(--border-card)',
        padding: '14px',
        marginBottom: '12px',
        boxShadow: 'var(--shadow-sm)',
        position: 'relative',
        cursor: 'grab',
        userSelect: 'none'
      }}
    >
      {/* Top Header: Avatar + Name/Location + Options Menu */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Avatar */}
          <img
            src={lead.avatar}
            alt={lead.name}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '1px solid #e2e8f0',
              flexShrink: 0
            }}
            onError={(e) => {
              e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(lead.name)}&background=0D8ABC&color=fff`;
            }}
          />
          {/* Name & Location */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h3
              onClick={() => onSelectLead(lead)}
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: '#1e293b',
                lineHeight: 1.2,
                cursor: 'pointer',
                transition: 'color 0.15s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#6d1af2'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#1e293b'}
            >
              {lead.name}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px', color: '#64748b', fontSize: '12px' }}>
              <MapPin size={12} style={{ color: '#94a3b8' }} />
              <span>{lead.location}</span>
            </div>
          </div>
        </div>

        {/* Card Options Dropdown */}
        <div ref={cardMenuRef} style={{ position: 'relative' }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowCardMenu(!showCardMenu);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '2px',
              borderRadius: '4px'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#475569'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
          >
            <MoreVertical size={16} />
          </button>

          {showCardMenu && (
            <div className="animate-fade-in" style={{
              position: 'absolute',
              top: '24px',
              right: 0,
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              width: '140px',
              padding: '4px 0',
              boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
              zIndex: 30
            }}>
              <div
                onClick={() => { setShowCardMenu(false); onEditLead(lead); }}
                style={{ padding: '6px 12px', fontSize: '12px', color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <Edit3 size={13} /> Editar detalhes
              </div>
              <div
                onClick={() => { setShowCardMenu(false); onSelectLead(lead); }}
                style={{ padding: '6px 12px', fontSize: '12px', color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <UserCheck size={13} /> Ver lead
              </div>
              <div style={{ height: '1px', backgroundColor: '#f1f5f9', margin: '4px 0' }} />
              <div
                onClick={() => { setShowCardMenu(false); onDeleteLead(lead.id); }}
                style={{ padding: '6px 12px', fontSize: '12px', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <Trash2 size={13} /> Excluir
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Middle Contact Details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', fontSize: '12px', color: '#475569' }}>
        {/* Phone */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Phone size={13} style={{ color: '#94a3b8' }} />
          <span>{lead.phone}</span>
        </div>

        {/* Email */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Mail size={13} style={{ color: '#94a3b8' }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {lead.email || '—'}
          </span>
        </div>

        {/* Site (quando disponível via busca automática) */}
        {lead.website && (
          <a
            href={lead.website}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#475569', textDecoration: 'none' }}
          >
            <Globe size={13} style={{ color: '#94a3b8' }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {lead.website.replace(/^https?:\/\//, '')}
            </span>
          </a>
        )}
      </div>

      {/* Meeting scheduled info / CTA */}
      {lead.status === 'meeting_scheduled' && (
        meeting ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            padding: '8px 10px',
            borderRadius: '8px',
            backgroundColor: '#f5f0ff',
            border: '1px solid #ddd6fe',
            marginBottom: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#6d1af2' }}>
              <CalendarClock size={13} />
              {new Date(meeting.startTime).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
            </div>
            {meeting.meetLink && (
              <a
                href={meeting.meetLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#16a34a', textDecoration: 'none', fontWeight: 600 }}
              >
                <Video size={12} /> Entrar no Google Meet
              </a>
            )}
          </div>
        ) : (
          <button
            onClick={() => onScheduleMeeting(lead)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '8px',
              borderRadius: '8px',
              border: '1px solid #ddd6fe',
              backgroundColor: '#f5f0ff',
              color: '#6d1af2',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              marginBottom: '12px'
            }}
          >
            <CalendarClock size={13} /> Agendar reunião
          </button>
        )
      )}

      {/* Bottom Row Quick Actions Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        paddingTop: '10px',
        borderTop: '1px solid #f1f5f9',
        flexWrap: 'wrap'
      }}>
        {/* Email action icon button */}
        <button
          onClick={() => onEmailLead(lead)}
          title="Enviar e-mail"
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '6px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.15s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f0f9ff';
            e.currentTarget.style.borderColor = '#bae6fd';
            e.currentTarget.style.color = '#0284c7';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.color = '#64748b';
          }}
        >
          <Mail size={14} />
        </button>

        {/* Phone action icon button */}
        <button
          onClick={() => onCallLead(lead)}
          title="Ligar para contato"
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '6px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.15s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f0fdf4';
            e.currentTarget.style.borderColor = '#bbf7d0';
            e.currentTarget.style.color = '#16a34a';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.color = '#64748b';
          }}
        >
          <Phone size={14} />
        </button>

        {/* Add Note action icon button */}
        <button
          onClick={() => onQuickNote(lead)}
          title="Adicionar nota rápida"
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '6px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.15s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f8fafc';
            e.currentTarget.style.borderColor = '#cbd5e1';
            e.currentTarget.style.color = '#0f172a';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.color = '#64748b';
          }}
        >
          <FileText size={14} />
        </button>

        {/* Lead profile action icon button */}
        <button
          onClick={() => onSelectLead(lead)}
          title="Perfil e histórico do lead"
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '6px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.15s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f8fafc';
            e.currentTarget.style.borderColor = '#cbd5e1';
            e.currentTarget.style.color = '#0f172a';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.color = '#64748b';
          }}
        >
          <UserCheck size={14} />
        </button>

        {/* WhatsApp action icon button (somente se disponível) */}
        {lead.whatsapp && (
          <a
            href={lead.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir conversa no WhatsApp"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              border: '1px solid #bbf7d0',
              backgroundColor: '#f0fdf4',
              color: '#16a34a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              textDecoration: 'none'
            }}
          >
            <MessageCircle size={14} />
          </a>
        )}

        {/* Google Maps / Perfil da empresa action icon button (somente se disponível) */}
        {lead.googleMapsUrl && (
          <a
            href={lead.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Ver no Google Maps"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#ffffff',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              textDecoration: 'none'
            }}
          >
            <ExternalLink size={14} />
          </a>
        )}
      </div>
    </div>
  );
};
