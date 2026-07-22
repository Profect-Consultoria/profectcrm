import React, { useState } from 'react';
import {
  Lead,
  LeadStatus,
  STATUS_LABELS,
  VisibleColumns
} from '../types';
import {
  Mail,
  Phone,
  Edit3,
  Trash2,
  ArrowUpDown,
  MapPin,
  Download,
  X
} from 'lucide-react';

interface TableViewProps {
  leads: Lead[];
  visibleColumns: VisibleColumns;
  onSelectLead: (lead: Lead) => void;
  onEmailLead: (lead: Lead) => void;
  onCallLead: (lead: Lead) => void;
  onDeleteLead: (id: string) => void;
  onEditLead: (lead: Lead) => void;
  onBulkUpdateStatus: (ids: string[], status: LeadStatus) => void;
  onBulkDelete: (ids: string[]) => void;
  onBulkExport: (ids: string[]) => void;
}

const ALL_STATUSES: LeadStatus[] = ['new', 'qualified', 'meeting_scheduled', 'pending', 'rejected'];

export const TableView: React.FC<TableViewProps> = ({
  leads,
  visibleColumns,
  onSelectLead,
  onEmailLead,
  onCallLead,
  onDeleteLead,
  onEditLead,
  onBulkUpdateStatus,
  onBulkDelete,
  onBulkExport
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<keyof Lead>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const toggleSelectAll = () => {
    if (selectedIds.length === leads.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(leads.map((l) => l.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSort = (field: keyof Lead) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedLeads = [...leads].sort((a, b) => {
    const valA = (a[sortField] || '').toString().toLowerCase();
    const valB = (b[sortField] || '').toString().toLowerCase();
    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'new':
        return { label: STATUS_LABELS.new, bg: '#f5f0ff', color: '#6d1af2' };
      case 'qualified':
        return { label: STATUS_LABELS.qualified, bg: '#dcfce7', color: '#15803d' };
      case 'meeting_scheduled':
        return { label: STATUS_LABELS.meeting_scheduled, bg: '#f5f0ff', color: '#6d1af2' };
      case 'pending':
        return { label: STATUS_LABELS.pending, bg: '#f1f5f9', color: '#475569' };
      case 'rejected':
      default:
        return { label: STATUS_LABELS.rejected, bg: '#fee2e2', color: '#b91c1c' };
    }
  };

  const columnCount = 3 + [visibleColumns.location, visibleColumns.phone, visibleColumns.email].filter(Boolean).length;

  return (
    <div style={{ padding: '0 24px 24px 24px', width: '100%' }}>
      {selectedIds.length > 0 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          marginBottom: '12px',
          borderRadius: '10px',
          backgroundColor: '#f5f0ff',
          border: '1px solid #ddd6fe'
        }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#6d1af2' }}>
            {selectedIds.length} selecionado{selectedIds.length > 1 ? 's' : ''}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  onBulkUpdateStatus(selectedIds, e.target.value as LeadStatus);
                  setSelectedIds([]);
                  e.target.value = '';
                }
              }}
              style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #ddd6fe', fontSize: '12px', backgroundColor: '#ffffff', color: '#334155' }}
            >
              <option value="" disabled>Mudar status para...</option>
              {ALL_STATUSES.map((status) => (
                <option key={status} value={status}>{STATUS_LABELS[status]}</option>
              ))}
            </select>
            <button
              onClick={() => { onBulkExport(selectedIds); }}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '6px', border: '1px solid #ddd6fe', backgroundColor: '#ffffff', color: '#6d1af2', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              <Download size={13} /> Exportar
            </button>
            <button
              onClick={() => { onBulkDelete(selectedIds); setSelectedIds([]); }}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '6px', border: '1px solid #fecaca', backgroundColor: '#fef2f2', color: '#dc2626', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              <Trash2 size={13} /> Excluir
            </button>
            <button
              onClick={() => setSelectedIds([])}
              title="Limpar seleção"
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #eaecf0',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden',
        overflowX: 'auto'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #eaecf0', color: '#64748b' }}>
              <th style={{ padding: '12px 16px', width: '40px' }}>
                <input
                  type="checkbox"
                  checked={selectedIds.length === leads.length && leads.length > 0}
                  onChange={toggleSelectAll}
                  style={{ cursor: 'pointer', accentColor: '#6d1af2' }}
                />
              </th>
              <th
                onClick={() => handleSort('name')}
                style={{ padding: '12px 16px', fontWeight: 600, cursor: 'pointer', userSelect: 'none' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  Nome do contato <ArrowUpDown size={13} />
                </div>
              </th>
              {visibleColumns.location && (
                <th
                  onClick={() => handleSort('location')}
                  style={{ padding: '12px 16px', fontWeight: 600, cursor: 'pointer', userSelect: 'none' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    Localização <ArrowUpDown size={13} />
                  </div>
                </th>
              )}
              {visibleColumns.phone && <th style={{ padding: '12px 16px', fontWeight: 600 }}>Telefone</th>}
              {visibleColumns.email && <th style={{ padding: '12px 16px', fontWeight: 600 }}>E-mail</th>}
              <th
                onClick={() => handleSort('status')}
                style={{ padding: '12px 16px', fontWeight: 600, cursor: 'pointer', userSelect: 'none' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  Status <ArrowUpDown size={13} />
                </div>
              </th>
              <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {sortedLeads.length === 0 ? (
              <tr>
                <td colSpan={columnCount} style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                  Nenhum lead encontrado com os critérios informados.
                </td>
              </tr>
            ) : (
              sortedLeads.map((lead) => {
                const badge = getStatusBadge(lead.status);
                const isSelected = selectedIds.includes(lead.id);
                return (
                  <tr
                    key={lead.id}
                    style={{
                      borderBottom: '1px solid #f1f5f9',
                      backgroundColor: isSelected ? '#f5f0ff' : 'transparent',
                      transition: 'background-color 0.15s'
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = '#f8fafc';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(lead.id)}
                        style={{ cursor: 'pointer', accentColor: '#6d1af2' }}
                      />
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div
                        onClick={() => onSelectLead(lead)}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
                      >
                        <img
                          src={lead.avatar}
                          alt={lead.name}
                          style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                          onError={(e) => {
                            e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(lead.name)}&background=0D8ABC&color=fff`;
                          }}
                        />
                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{lead.name}</span>
                      </div>
                    </td>
                    {visibleColumns.location && (
                      <td style={{ padding: '12px 16px', color: '#475569' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <MapPin size={13} style={{ color: '#94a3b8' }} />
                          {lead.location}
                        </div>
                      </td>
                    )}
                    {visibleColumns.phone && <td style={{ padding: '12px 16px', color: '#475569' }}>{lead.phone}</td>}
                    {visibleColumns.email && <td style={{ padding: '12px 16px', color: '#475569' }}>{lead.email || '—'}</td>}
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        backgroundColor: badge.bg,
                        color: badge.color
                      }}>
                        {badge.label}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                        <button
                          onClick={() => onEmailLead(lead)}
                          title="Enviar e-mail"
                          style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                        >
                          <Mail size={15} />
                        </button>
                        <button
                          onClick={() => onCallLead(lead)}
                          title="Ligar para o lead"
                          style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                        >
                          <Phone size={15} />
                        </button>
                        <button
                          onClick={() => onEditLead(lead)}
                          title="Editar lead"
                          style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={() => onDeleteLead(lead.id)}
                          title="Excluir lead"
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
