import React from 'react';
import { ColumnConfig, Lead, LeadStatus, Meeting, STATUS_LABELS } from '../types';
import { KanbanColumn } from './KanbanColumn';

interface KanbanBoardProps {
  leads: Lead[];
  meetings: Meeting[];
  onDropLead: (leadId: string, targetStatus: LeadStatus) => void;
  onOpenCreateForStatus: (status: LeadStatus) => void;
  onSelectLead: (lead: Lead) => void;
  onQuickNote: (lead: Lead) => void;
  onEmailLead: (lead: Lead) => void;
  onCallLead: (lead: Lead) => void;
  onDeleteLead: (id: string) => void;
  onEditLead: (lead: Lead) => void;
  onScheduleMeeting: (lead: Lead) => void;
}

export const COLUMNS: ColumnConfig[] = [
  {
    id: 'new',
    title: STATUS_LABELS.new,
    count: 13,
    badgeBg: '#e0f2fe',
    badgeText: '#0369a1',
    borderColor: '#3b82f6'
  },
  {
    id: 'qualified',
    title: STATUS_LABELS.qualified,
    count: 8,
    badgeBg: '#dcfce7',
    badgeText: '#15803d',
    borderColor: '#10b981'
  },
  {
    id: 'meeting_scheduled',
    title: STATUS_LABELS.meeting_scheduled,
    count: 0,
    badgeBg: '#f5f0ff',
    badgeText: '#6d1af2',
    borderColor: '#8b5cf6'
  },
  {
    id: 'pending',
    title: STATUS_LABELS.pending,
    count: 3,
    badgeBg: '#f1f5f9',
    badgeText: '#475569',
    borderColor: '#64748b'
  },
  {
    id: 'rejected',
    title: STATUS_LABELS.rejected,
    count: 2,
    badgeBg: '#fee2e2',
    badgeText: '#b91c1c',
    borderColor: '#ef4444'
  }
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  leads,
  meetings,
  onDropLead,
  onOpenCreateForStatus,
  onSelectLead,
  onQuickNote,
  onEmailLead,
  onCallLead,
  onDeleteLead,
  onEditLead,
  onScheduleMeeting
}) => {
  return (
    <div style={{
      display: 'flex',
      gap: '16px',
      padding: '0 24px 24px 24px',
      overflowX: 'auto',
      height: 'calc(100vh - 150px)'
    }}>
      {COLUMNS.map((col) => {
        const columnLeads = leads.filter((lead) => lead.status === col.id);
        return (
          <KanbanColumn
            key={col.id}
            column={{ ...col, count: columnLeads.length }}
            leads={columnLeads}
            meetings={meetings}
            onDropLead={onDropLead}
            onOpenCreateForStatus={onOpenCreateForStatus}
            onSelectLead={onSelectLead}
            onQuickNote={onQuickNote}
            onEmailLead={onEmailLead}
            onCallLead={onCallLead}
            onDeleteLead={onDeleteLead}
            onEditLead={onEditLead}
            onScheduleMeeting={onScheduleMeeting}
          />
        );
      })}
    </div>
  );
};
