import React, { useEffect, useState } from 'react';
import { X, CalendarClock, Save, ExternalLink, AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { Lead, Meeting } from '../types';

interface ScheduleMeetingModalProps {
  lead: Lead | null;
  onClose: () => void;
  onScheduled: (meeting: Meeting) => void;
}

type GoogleStatus = 'checking' | 'connected' | 'disconnected';

function defaultDate(): string {
  return new Date().toISOString().split('T')[0];
}

function nextRoundedHour(): string {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  d.setHours(d.getHours() + 1);
  return d.toTimeString().slice(0, 5);
}

export const ScheduleMeetingModal: React.FC<ScheduleMeetingModalProps> = ({ lead, onClose, onScheduled }) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate());
  const [time, setTime] = useState(nextRoundedHour());
  const [duration, setDuration] = useState(30);
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [googleStatus, setGoogleStatus] = useState<GoogleStatus>('checking');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkGoogleStatus = async () => {
    setGoogleStatus('checking');
    try {
      const res = await fetch('/api/auth/google/status');
      const data = await res.json();
      setGoogleStatus(data.connected ? 'connected' : 'disconnected');
    } catch {
      setGoogleStatus('disconnected');
    }
  };

  useEffect(() => {
    if (!lead) return;
    setTitle(`Reunião com ${lead.name}`);
    setDate(defaultDate());
    setTime(nextRoundedHour());
    setDuration(30);
    setAttendeeEmail(lead.email || '');
    setNotes('');
    setError(null);
    checkGoogleStatus();
  }, [lead]);

  if (!lead) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (googleStatus !== 'connected' || isSubmitting) return;

    const startTime = new Date(`${date}T${time}:00`);
    const endTime = new Date(startTime.getTime() + duration * 60000);

    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/calendar/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          attendeeEmail: attendeeEmail || undefined,
          notes
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Não foi possível criar o evento no Google Agenda.');
      }

      const meeting: Meeting = {
        id: `meeting-${Date.now()}`,
        leadId: lead.id,
        pipelineId: lead.pipelineId || '',
        title,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        attendeeEmail: attendeeEmail || undefined,
        notes,
        googleEventId: data.eventId,
        googleEventLink: data.htmlLink,
        meetLink: data.meetLink,
        createdAt: new Date().toISOString()
      };
      onScheduled(meeting);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado ao agendar a reunião.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="backdrop-glass" onClick={onClose} style={{
      position: 'fixed',
      inset: 0,
      zIndex: 105,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="animate-modal" onClick={(e) => e.stopPropagation()} style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '480px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
        overflow: 'hidden',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{
          backgroundColor: '#f8fafc',
          padding: '16px 20px',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Agendar reunião</h2>
              <p style={{ fontSize: '12px', color: '#64748b' }}>com {lead.name}</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}>
            <X size={18} />
          </button>
        </div>

        {googleStatus !== 'connected' && (
          <div style={{
            margin: '16px 20px 0 20px',
            padding: '12px',
            borderRadius: '8px',
            backgroundColor: '#fff7ed',
            border: '1px solid #fed7aa',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#9a3412', lineHeight: 1.5 }}>
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>
                {googleStatus === 'checking'
                  ? 'Verificando conexão com o Google Agenda...'
                  : 'Conecte sua conta Google para criar o evento automaticamente com link do Meet.'}
              </span>
            </div>
            {googleStatus === 'disconnected' && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <a
                  href="/api/auth/google/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    backgroundColor: '#6d1af2',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 600,
                    textDecoration: 'none'
                  }}
                >
                  <ExternalLink size={13} /> Conectar Google Agenda
                </a>
                <button
                  type="button"
                  onClick={checkGoogleStatus}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid #fed7aa',
                    backgroundColor: '#ffffff',
                    color: '#9a3412',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <RefreshCw size={13} /> Já conectei, verificar
                </button>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
              Título do evento
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>Data</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{ width: '100%', padding: '9px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>Horário</label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                style={{ width: '100%', padding: '9px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>Duração</label>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                style={{ width: '100%', padding: '9px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', backgroundColor: '#ffffff' }}
              >
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
              E-mail do participante
            </label>
            <input
              type="email"
              placeholder="email@exemplo.com"
              value={attendeeEmail}
              onChange={(e) => setAttendeeEmail(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
              Notas (opcional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', resize: 'none' }}
            />
          </div>

          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              borderRadius: '8px',
              padding: '10px 12px',
              fontSize: '12px',
              lineHeight: 1.5
            }}>
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{error}</span>
            </div>
          )}

          <p style={{ fontSize: '11px', color: '#94a3b8', lineHeight: 1.4 }}>
            Ao confirmar, o evento é criado diretamente na sua conta Google com um link do Google Meet anexado automaticamente.
          </p>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: '1px solid #d0d5dd',
                backgroundColor: '#ffffff',
                color: '#344054',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={googleStatus !== 'connected' || isSubmitting}
              style={{
                padding: '8px 20px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: googleStatus !== 'connected' || isSubmitting ? '#c4b5fd' : '#6d1af2',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 600,
                cursor: googleStatus !== 'connected' || isSubmitting ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {isSubmitting ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
              {isSubmitting ? 'Agendando...' : 'Agendar e criar no Google Agenda'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
