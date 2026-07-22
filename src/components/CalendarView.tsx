import React, { useState } from 'react';
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Video,
  User,
  Mail,
  Clock,
  Plus,
  Calendar as CalendarIcon,
  X
} from 'lucide-react';
import { Lead, Meeting, Pipeline } from '../types';

interface CalendarViewProps {
  meetings: Meeting[];
  leads: Lead[];
  pipelines: Pipeline[];
  onSelectLead: (lead: Lead) => void;
  onScheduleMeeting?: (lead: Lead) => void;
}

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const WEEKDAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatDateString(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  meetings,
  leads,
  pipelines,
  onSelectLead,
  onScheduleMeeting
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(formatDateString(new Date()));
  const [showSelectLeadModal, setShowSelectLeadModal] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Primeiro dia do mês e total de dias no mês atual
  const firstDayOfMonth = new Date(year, month, 1);
  const startingDayOfWeek = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Dias do mês anterior para preenchimento
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDateStr(formatDateString(today));
  };

  // Mapeia as reuniões por data formato YYYY-MM-DD
  const meetingsByDate: Record<string, Meeting[]> = {};
  meetings.forEach((m) => {
    const dStr = m.startTime.split('T')[0];
    if (!meetingsByDate[dStr]) {
      meetingsByDate[dStr] = [];
    }
    meetingsByDate[dStr].push(m);
  });

  // Constrói a lista de células da grade (mês anterior, mês atual, mês seguinte)
  const calendarCells = [];

  // Mês anterior (padding)
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const prevDay = daysInPrevMonth - i;
    const dateObj = new Date(year, month - 1, prevDay);
    const dateStr = formatDateString(dateObj);
    calendarCells.push({
      dayNumber: prevDay,
      dateStr,
      isCurrentMonth: false,
      isToday: false,
      meetings: meetingsByDate[dateStr] || []
    });
  }

  // Mês atual
  const todayStr = formatDateString(new Date());
  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(year, month, day);
    const dateStr = formatDateString(dateObj);
    calendarCells.push({
      dayNumber: day,
      dateStr,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
      meetings: meetingsByDate[dateStr] || []
    });
  }

  // Mês seguinte (padding para completar linhas de 7)
  const remainingCells = (7 - (calendarCells.length % 7)) % 7;
  for (let day = 1; day <= remainingCells; day++) {
    const dateObj = new Date(year, month + 1, day);
    const dateStr = formatDateString(dateObj);
    calendarCells.push({
      dayNumber: day,
      dateStr,
      isCurrentMonth: false,
      isToday: false,
      meetings: meetingsByDate[dateStr] || []
    });
  }

  // Reuniões do dia selecionado
  const selectedDayMeetings = meetingsByDate[selectedDateStr] || [];
  const selectedDateObj = new Date(selectedDateStr + 'T00:00:00');

  // Leads ativos para agendamento
  const availableLeads = leads.filter((l) => !l.deletedAt);

  return (
    <div style={{ padding: '20px 24px 32px 24px', width: '100%', display: 'flex', flexDirection: 'column', gap: '20px', overflowX: 'auto' }}>
      {/* Header com Controles do Calendário */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        {/* Título & Mês Atual */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            backgroundColor: '#f5f0ff',
            color: '#6d1af2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid #ddd6fe'
          }}>
            <CalendarClock size={20} />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.3px', lineHeight: 1.1 }}>
              {MONTH_NAMES[month]} {year}
            </h1>
            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>
              {meetings.length} reunião(ões) agendada(s) no total
            </span>
          </div>
        </div>

        {/* Botões de Navegação e Ação */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {onScheduleMeeting && availableLeads.length > 0 && (
            <button
              onClick={() => setShowSelectLeadModal(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#6d1af2',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '7px 14px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(109,26,242,0.2)',
                transition: 'background-color 0.15s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#5b15cc'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6d1af2'}
            >
              <Plus size={16} strokeWidth={2.5} />
              Agendar reunião
            </button>
          )}

          <button
            onClick={handleToday}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              border: '1px solid #d0d5dd',
              backgroundColor: '#ffffff',
              color: '#344054',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
              transition: 'all 0.15s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
          >
            Hoje
          </button>

          <div style={{ display: 'flex', borderRadius: '8px', border: '1px solid #d0d5dd', backgroundColor: '#ffffff', overflow: 'hidden' }}>
            <button
              onClick={handlePrevMonth}
              title="Mês anterior"
              style={{
                padding: '6px 10px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#475569',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <ChevronLeft size={18} />
            </button>
            <div style={{ width: '1px', backgroundColor: '#e2e8f0' }} />
            <button
              onClick={handleNextMonth}
              title="Próximo mês"
              style={{
                padding: '6px 10px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#475569',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Grade Principal do Calendário Mensal + Painel Lateral */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(600px, 1fr) 340px',
        gap: '20px',
        alignItems: 'start'
      }}>
        {/* Grade do Calendário */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
          overflow: 'hidden'
        }}>
          {/* Cabeçalho dos Dias da Semana */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            backgroundColor: '#f8fafc',
            borderBottom: '1px solid #e2e8f0'
          }}>
            {WEEKDAY_NAMES.map((w, idx) => (
              <div
                key={w}
                style={{
                  padding: '10px 0',
                  textAlign: 'center',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: idx === 0 || idx === 6 ? '#94a3b8' : '#475569',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                {w}
              </div>
            ))}
          </div>

          {/* Células dos Dias */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gridAutoRows: 'minmax(100px, auto)'
          }}>
            {calendarCells.map((cell, index) => {
              const isSelected = cell.dateStr === selectedDateStr;
              const hasMeetings = cell.meetings.length > 0;

              return (
                <div
                  key={index}
                  onClick={() => setSelectedDateStr(cell.dateStr)}
                  style={{
                    padding: '8px',
                    borderRight: (index + 1) % 7 === 0 ? 'none' : '1px solid #f1f5f9',
                    borderBottom: index < calendarCells.length - 7 ? '1px solid #f1f5f9' : 'none',
                    backgroundColor: isSelected
                      ? '#f5f0ff'
                      : !cell.isCurrentMonth
                      ? '#fafafa'
                      : hasMeetings
                      ? '#fcfaff'
                      : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    position: 'relative',
                    minHeight: '100px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.backgroundColor = cell.isCurrentMonth ? '#f8fafc' : '#f1f5f9';
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = !cell.isCurrentMonth
                        ? '#fafafa'
                        : hasMeetings
                        ? '#fcfaff'
                        : '#ffffff';
                    }
                  }}
                >
                  {/* Top Day Number Row */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{
                      fontSize: '13px',
                      fontWeight: cell.isToday || isSelected ? 800 : cell.isCurrentMonth ? 600 : 400,
                      color: cell.isToday
                        ? '#ffffff'
                        : isSelected
                        ? '#6d1af2'
                        : cell.isCurrentMonth
                        ? '#1e293b'
                        : '#cbd5e1',
                      backgroundColor: cell.isToday ? '#6d1af2' : 'transparent',
                      width: cell.isToday ? '24px' : 'auto',
                      height: cell.isToday ? '24px' : 'auto',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {cell.dayNumber}
                    </span>

                    {/* Destaque de reuniões na célula */}
                    {hasMeetings && (
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        backgroundColor: '#6d1af2',
                        color: '#ffffff',
                        padding: '1px 6px',
                        borderRadius: '999px'
                      }}>
                        {cell.meetings.length} reun.
                      </span>
                    )}
                  </div>

                  {/* Previa das Reuniões no Card do Dia */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '6px' }}>
                    {cell.meetings.slice(0, 2).map((m) => {
                      const lead = leads.find((l) => l.id === m.leadId);
                      return (
                        <div
                          key={m.id}
                          style={{
                            fontSize: '11px',
                            padding: '3px 6px',
                            borderRadius: '4px',
                            backgroundColor: '#f5f0ff',
                            border: '1px solid #ddd6fe',
                            color: '#6d1af2',
                            fontWeight: 600,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {formatTime(m.startTime)} {lead ? lead.name : m.title}
                        </div>
                      );
                    })}
                    {cell.meetings.length > 2 && (
                      <span style={{ fontSize: '10px', color: '#6d1af2', fontWeight: 700, paddingLeft: '2px' }}>
                        +{cell.meetings.length - 2} mais
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Painel Lateral com Detalhes do Dia Selecionado */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          {/* Título do Painel */}
          <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Reuniões do dia
            </span>
            <h2 style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', marginTop: '2px', textTransform: 'capitalize' }}>
              {selectedDateObj.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'long', year: 'numeric' })}
            </h2>
          </div>

          {/* Lista de Reuniões */}
          {selectedDayMeetings.length === 0 ? (
            <div style={{
              padding: '28px 16px',
              textAlign: 'center',
              color: '#64748b',
              fontSize: '13px',
              backgroundColor: '#f8fafc',
              borderRadius: '10px',
              border: '1px dashed #cbd5e1',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px'
            }}>
              <CalendarIcon size={24} style={{ color: '#94a3b8' }} />
              <div>Nenhuma reunião agendada para este dia.</div>
              {onScheduleMeeting && availableLeads.length > 0 && (
                <button
                  onClick={() => setShowSelectLeadModal(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: '#6d1af2',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    marginTop: '4px'
                  }}
                >
                  <Plus size={14} /> Agendar para este dia
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '480px', overflowY: 'auto' }}>
              {selectedDayMeetings.map((meeting) => {
                const lead = leads.find((l) => l.id === meeting.leadId);
                const pipeline = pipelines.find((p) => p.id === meeting.pipelineId);

                return (
                  <div
                    key={meeting.id}
                    style={{
                      padding: '14px',
                      borderRadius: '10px',
                      border: '1px solid #ddd6fe',
                      backgroundColor: '#fcfaff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px'
                    }}
                  >
                    {/* Horário & CRM */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 700, color: '#6d1af2' }}>
                        <Clock size={13} /> {formatTime(meeting.startTime)}
                      </span>
                      {pipeline && (
                        <span style={{ fontSize: '11px', padding: '2px 6px', borderRadius: '4px', backgroundColor: '#f5f0ff', color: '#6d1af2', fontWeight: 600 }}>
                          {pipeline.name}
                        </span>
                      )}
                    </div>

                    {/* Título da Reunião */}
                    <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                      {meeting.title}
                    </h3>

                    {/* Lead vinculado */}
                    {lead && (
                      <button
                        onClick={() => onSelectLead(lead)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#0f172a',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 0,
                          textAlign: 'left'
                        }}
                      >
                        <User size={13} style={{ color: '#6d1af2' }} />
                        <span style={{ textDecoration: 'underline' }}>{lead.name}</span>
                      </button>
                    )}

                    {/* Convidado */}
                    {meeting.attendeeEmail && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748b' }}>
                        <Mail size={13} /> {meeting.attendeeEmail}
                      </div>
                    )}

                    {/* Botões de Ação da Reunião */}
                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      {meeting.meetLink && (
                        <a
                          href={meeting.meetLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            flex: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px',
                            padding: '6px 10px',
                            borderRadius: '6px',
                            backgroundColor: '#f0fdf4',
                            border: '1px solid #bbf7d0',
                            color: '#16a34a',
                            fontSize: '12px',
                            fontWeight: 600,
                            textDecoration: 'none'
                          }}
                        >
                          <Video size={13} /> Entrar no Meet
                        </a>
                      )}

                      {meeting.googleEventLink && (
                        <a
                          href={meeting.googleEventLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px',
                            padding: '6px 10px',
                            borderRadius: '6px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #d0d5dd',
                            color: '#475569',
                            fontSize: '12px',
                            fontWeight: 600,
                            textDecoration: 'none'
                          }}
                        >
                          <ExternalLink size={13} /> Google Agenda
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal Selecionar Lead para Agendamento Direto pelo Calendário */}
      {showSelectLeadModal && onScheduleMeeting && (
        <div className="backdrop-glass" onClick={() => setShowSelectLeadModal(false)} style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="animate-modal" onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '420px', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Selecione o lead para agendar</h3>
              <button onClick={() => setShowSelectLeadModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '320px', overflowY: 'auto' }}>
              {availableLeads.map((lead) => (
                <div
                  key={lead.id}
                  onClick={() => {
                    setShowSelectLeadModal(false);
                    onScheduleMeeting(lead);
                  }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f0ff'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                >
                  <img src={lead.avatar} alt={lead.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{lead.name}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{lead.email || lead.phone}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
