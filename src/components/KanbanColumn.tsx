import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { ColumnConfig, Lead, Meeting } from '../types';
import { LeadCard } from './LeadCard';

interface KanbanColumnProps {
  column: ColumnConfig;
  leads: Lead[];
  meetings: Meeting[];
  onDropLead: (leadId: string, targetStatus: ColumnConfig['id']) => void;
  onOpenCreateForStatus: (status: ColumnConfig['id']) => void;
  onSelectLead: (lead: Lead) => void;
  onQuickNote: (lead: Lead) => void;
  onEmailLead: (lead: Lead) => void;
  onCallLead: (lead: Lead) => void;
  onDeleteLead: (id: string) => void;
  onEditLead: (lead: Lead) => void;
  onScheduleMeeting: (lead: Lead) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  column,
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
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const leadId = e.dataTransfer.getData('text/plain');
    if (leadId) {
      onDropLead(leadId, column.id);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`kanban-column ${isDragOver ? 'drag-over' : ''}`}
      style={{
        flex: '1 1 260px',
        minWidth: '260px',
        maxWidth: '340px',
        backgroundColor: 'rgba(255, 255, 255, 0.4)',
        borderRadius: '12px',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        maxHeight: 'calc(100vh - 170px)',
        border: '1px solid rgba(226, 232, 240, 0.6)',
        transition: 'background-color 0.15s, border-color 0.15s'
      }}
    >
      {/* Column Header */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        padding: '10px 14px',
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: 'var(--shadow-sm)',
        border: '1px solid #eaecf0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>
            {column.title}
          </span>
          <span style={{
            fontSize: '12px',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: '12px',
            backgroundColor: column.badgeBg,
            color: column.badgeText
          }}>
            {leads.length}
          </span>
        </div>
      </div>

      {/* Inline "+ Add leads" Button */}
      <button
        onClick={() => onOpenCreateForStatus(column.id)}
        style={{
          width: '100%',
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
          cursor: 'pointer',
          marginBottom: '12px',
          transition: 'all 0.15s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e0f2fe'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f0f9ff'}
      >
        <Plus size={15} strokeWidth={2.5} />
        Adicionar leads
      </button>

      {/* Lead Cards List Container */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        paddingRight: '2px'
      }}>
        {leads.length === 0 ? (
          <div style={{
            padding: '30px 10px',
            textAlign: 'center',
            color: '#94a3b8',
            fontSize: '13px',
            border: '2px dashed #e2e8f0',
            borderRadius: '8px',
            marginTop: '8px'
          }}>
            Solte os cards de leads aqui
          </div>
        ) : (
          leads.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              meeting={meetings.find((m) => m.leadId === lead.id)}
              onSelectLead={onSelectLead}
              onQuickNote={onQuickNote}
              onEmailLead={onEmailLead}
              onCallLead={onCallLead}
              onDeleteLead={onDeleteLead}
              onEditLead={onEditLead}
              onScheduleMeeting={onScheduleMeeting}
            />
          ))
        )}
      </div>
    </div>
  );
};
