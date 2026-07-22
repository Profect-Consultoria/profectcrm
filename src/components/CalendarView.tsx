import React from 'react';
import { CalendarClock, ExternalLink, Video, User, Mail } from 'lucide-react';
import { Lead, Meeting, Pipeline } from '../types';

interface CalendarViewProps {
  meetings: Meeting[];
  leads: Lead[];
  pipelines: Pipeline[];
  onSelectLead: (lead: Lead) => void;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export const CalendarView: React.FC<CalendarViewProps> = ({ meetings, leads, pipelines, onSelectLead }) => {
  const sorted = [...meetings].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  const now = Date.now();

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
          <CalendarClock size={18} />
        </div>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
          Calendário — {meetings.length} agendamento{meetings.length === 1 ? '' : 's'}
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
          Nenhuma reunião agendada ainda. Arraste um lead para a coluna "Reunião agendada" no Kanban para agendar.
        </div>
      ) : (
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #eaecf0',
          boxShadow: 'var(--shadow-sm)',
          overflow: 'hidden'
        }}>
          {sorted.map((meeting) => {
            const lead = leads.find((l) => l.id === meeting.leadId);
            const pipeline = pipelines.find((p) => p.id === meeting.pipelineId);
            const isPast = new Date(meeting.startTime).getTime() < now;
            return (
              <div
                key={meeting.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '14px 20px',
                  borderBottom: '1px solid #f1f5f9',
                  opacity: isPast ? 0.55 : 1
                }}
              >
                <div style={{ width: '150px', flexShrink: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{formatDateTime(meeting.startTime)}</div>
                  {pipeline && <div style={{ fontSize: '11px', color: '#6d1af2', fontWeight: 600 }}>{pipeline.name}</div>}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{meeting.title}</div>
                  {lead && (
                    <button
                      onClick={() => onSelectLead(lead)}
                      style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#64748b', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginTop: '2px' }}
                    >
                      <User size={12} /> {lead.name}
                    </button>
                  )}
                  {meeting.attendeeEmail && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                      <Mail size={12} /> {meeting.attendeeEmail}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                  {meeting.meetLink && (
                    <a
                      href={meeting.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '6px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', fontSize: '12px', fontWeight: 600, textDecoration: 'none' }}
                    >
                      <Video size={13} /> Meet
                    </a>
                  )}
                  {meeting.googleEventLink && (
                    <a
                      href={meeting.googleEventLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '6px', backgroundColor: '#f5f0ff', border: '1px solid #ddd6fe', color: '#6d1af2', fontSize: '12px', fontWeight: 600, textDecoration: 'none' }}
                    >
                      <ExternalLink size={13} /> Agenda
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
