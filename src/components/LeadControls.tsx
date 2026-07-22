import React, { useRef, useState } from 'react';
import {
  Filter,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Download,
  Upload,
  Plus,
  ChevronDown,
  MoreHorizontal,
  Workflow
} from 'lucide-react';
import { AdvancedFilters, DEFAULT_ADVANCED_FILTERS, Lead, LeadStatus, STATUS_LABELS, ViewMode, VisibleColumns } from '../types';
import { parseLeadsCsv } from '../utils/csv';
import { useClickOutside } from '../hooks/useClickOutside';

interface LeadControlsProps {
  totalLeads: number;
  viewMode: ViewMode;
  onToggleViewMode: (mode: ViewMode) => void;
  onOpenCreateLead: () => void;
  onExport: () => void;
  onOpenIntegrations: () => void;
  advancedFilters: AdvancedFilters;
  onChangeAdvancedFilters: (filters: AdvancedFilters) => void;
  visibleColumns: VisibleColumns;
  onChangeVisibleColumns: (columns: VisibleColumns) => void;
  onImportCsv: (leadsData: Partial<Lead>[]) => void;
}

const ALL_STATUSES: LeadStatus[] = ['new', 'qualified', 'meeting_scheduled', 'pending', 'rejected'];

export const LeadControls: React.FC<LeadControlsProps> = ({
  totalLeads,
  viewMode,
  onToggleViewMode,
  onOpenCreateLead,
  onExport,
  onOpenIntegrations,
  advancedFilters,
  onChangeAdvancedFilters,
  visibleColumns,
  onChangeVisibleColumns,
  onImportCsv
}) => {
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showColumnsPanel, setShowColumnsPanel] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const filterPanelRef = useRef<HTMLDivElement>(null);
  const columnsPanelRef = useRef<HTMLDivElement>(null);

  useClickOutside(moreMenuRef, () => setShowMoreMenu(false), showMoreMenu);
  useClickOutside(filterPanelRef, () => setShowFilterPanel(false), showFilterPanel);
  useClickOutside(columnsPanelRef, () => setShowColumnsPanel(false), showColumnsPanel);

  const activeFilterCount =
    advancedFilters.statuses.length +
    (advancedFilters.minScore > 0 ? 1 : 0) +
    (advancedFilters.onlyWithWhatsapp ? 1 : 0);

  const toggleStatusFilter = (status: LeadStatus) => {
    const statuses = advancedFilters.statuses.includes(status)
      ? advancedFilters.statuses.filter((s) => s !== status)
      : [...advancedFilters.statuses, status];
    onChangeAdvancedFilters({ ...advancedFilters, statuses });
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const leadsData = parseLeadsCsv(text);
      if (leadsData.length > 0) {
        onImportCsv(leadsData);
      } else {
        alert('Nenhum lead válido encontrado no CSV. Verifique se a primeira linha tem os cabeçalhos Nome, Localização, Telefone, E-mail.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div style={{ padding: '20px 24px 16px 24px' }}>
      {/* Top Title & Integration Indicator Row */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px'
      }}>
        {/* Title */}
        <h1 style={{
          fontSize: '24px',
          fontWeight: 700,
          color: '#0f172a',
          letterSpacing: '-0.4px'
        }}>
          {totalLeads} leads
        </h1>

        {/* Integration Pill Badge */}
        <div
          onClick={onOpenIntegrations}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '20px',
            padding: '4px 12px',
            fontSize: '12px',
            fontWeight: 500,
            color: '#475569',
            cursor: 'pointer',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#cbd5e1';
            e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
          }}
        >
          <span>Integrações:</span>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            backgroundColor: '#f5f0ff',
            padding: '2px 6px',
            borderRadius: '4px',
            color: '#6d1af2',
            fontWeight: 700,
            fontSize: '11px'
          }}>
            <Workflow size={12} /> Google APIs
          </div>
        </div>
      </div>

      {/* Action Toolbar Row */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        {/* Left Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* Filter */}
          <div ref={filterPanelRef} style={{ position: 'relative' }}>
            <button
              onClick={() => { setShowFilterPanel(!showFilterPanel); setShowColumnsPanel(false); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: activeFilterCount > 0 ? '#f5f0ff' : '#ffffff',
                border: activeFilterCount > 0 ? '1px solid #ddd6fe' : '1px solid #d0d5dd',
                borderRadius: '8px',
                padding: '7px 14px',
                fontSize: '13px',
                fontWeight: 600,
                color: activeFilterCount > 0 ? '#6d1af2' : '#344054',
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(16, 24, 40, 0.05)',
                transition: 'background-color 0.15s'
              }}
            >
              <Filter size={15} style={{ color: activeFilterCount > 0 ? '#6d1af2' : '#667085' }} />
              Filtro
              {activeFilterCount > 0 && (
                <span style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  backgroundColor: '#6d1af2',
                  color: '#fff',
                  borderRadius: '999px',
                  width: '16px',
                  height: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {activeFilterCount}
                </span>
              )}
            </button>

            {showFilterPanel && (
              <div className="animate-fade-in" style={{
                position: 'absolute',
                top: '42px',
                left: 0,
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                width: '250px',
                padding: '14px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                zIndex: 40
              }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Status
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
                  {ALL_STATUSES.map((status) => (
                    <label key={status} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={advancedFilters.statuses.includes(status)}
                        onChange={() => toggleStatusFilter(status)}
                        style={{ cursor: 'pointer', accentColor: '#6d1af2' }}
                      />
                      {STATUS_LABELS[status]}
                    </label>
                  ))}
                </div>

                <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Pontuação mínima
                </div>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={advancedFilters.minScore}
                  onChange={(e) => onChangeAdvancedFilters({ ...advancedFilters, minScore: Number(e.target.value) || 0 })}
                  style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', marginBottom: '14px' }}
                />

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#334155', cursor: 'pointer', marginBottom: '14px' }}>
                  <input
                    type="checkbox"
                    checked={advancedFilters.onlyWithWhatsapp}
                    onChange={(e) => onChangeAdvancedFilters({ ...advancedFilters, onlyWithWhatsapp: e.target.checked })}
                    style={{ cursor: 'pointer', accentColor: '#6d1af2' }}
                  />
                  Somente com WhatsApp
                </label>

                <button
                  onClick={() => onChangeAdvancedFilters(DEFAULT_ADVANCED_FILTERS)}
                  style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', color: '#475569', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Limpar filtros
                </button>
              </div>
            )}
          </div>

          {/* Customize table */}
          <div ref={columnsPanelRef} style={{ position: 'relative' }}>
            <button
              onClick={() => { setShowColumnsPanel(!showColumnsPanel); setShowFilterPanel(false); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#ffffff',
                border: '1px solid #d0d5dd',
                borderRadius: '8px',
                padding: '7px 14px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#344054',
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(16, 24, 40, 0.05)',
                transition: 'background-color 0.15s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
            >
              <SlidersHorizontal size={15} style={{ color: '#667085' }} />
              Personalizar tabela
            </button>

            {showColumnsPanel && (
              <div className="animate-fade-in" style={{
                position: 'absolute',
                top: '42px',
                left: 0,
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                width: '210px',
                padding: '14px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                zIndex: 40
              }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Colunas visíveis (tabela)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={visibleColumns.location}
                      onChange={(e) => onChangeVisibleColumns({ ...visibleColumns, location: e.target.checked })}
                      style={{ cursor: 'pointer', accentColor: '#6d1af2' }}
                    />
                    Localização
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={visibleColumns.phone}
                      onChange={(e) => onChangeVisibleColumns({ ...visibleColumns, phone: e.target.checked })}
                      style={{ cursor: 'pointer', accentColor: '#6d1af2' }}
                    />
                    Telefone
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={visibleColumns.email}
                      onChange={(e) => onChangeVisibleColumns({ ...visibleColumns, email: e.target.checked })}
                      style={{ cursor: 'pointer', accentColor: '#6d1af2' }}
                    />
                    E-mail
                  </label>
                </div>
                <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '10px' }}>Só afeta a visualização em tabela.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* View Toggle Buttons Container */}
          <div style={{
            display: 'flex',
            backgroundColor: '#ffffff',
            border: '1px solid #d0d5dd',
            borderRadius: '8px',
            padding: '2px'
          }}>
            {/* Kanban View Toggle */}
            <button
              onClick={() => onToggleViewMode('kanban')}
              title="Visualização em quadro (Kanban)"
              style={{
                background: viewMode === 'kanban' ? '#f1f5f9' : 'none',
                border: 'none',
                borderRadius: '6px',
                padding: '6px 10px',
                color: viewMode === 'kanban' ? '#0f172a' : '#64748b',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s'
              }}
            >
              <LayoutGrid size={16} />
            </button>

            {/* Table View Toggle */}
            <button
              onClick={() => onToggleViewMode('table')}
              title="Visualização em tabela"
              style={{
                background: viewMode === 'table' ? '#f1f5f9' : 'none',
                border: 'none',
                borderRadius: '6px',
                padding: '6px 10px',
                color: viewMode === 'table' ? '#0f172a' : '#64748b',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.15s'
              }}
            >
              <List size={16} />
            </button>
          </div>

          {/* Export Button */}
          <button
            onClick={onExport}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#f0f9ff',
              border: '1px solid #bae6fd',
              borderRadius: '8px',
              padding: '7px 14px',
              fontSize: '13px',
              fontWeight: 600,
              color: '#0284c7',
              cursor: 'pointer',
              transition: 'background-color 0.15s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e0f2fe'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f0f9ff'}
          >
            <Download size={15} />
            Exportar
          </button>

          {/* Botão roxo principal "+ Criar leads" */}
          <div style={{ display: 'flex', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 2px rgba(109, 26, 242, 0.25)' }}>
            <button
              onClick={onOpenCreateLead}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#6d1af2',
                border: 'none',
                padding: '8px 16px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#ffffff',
                cursor: 'pointer',
                transition: 'background-color 0.15s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#5b15cc'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6d1af2'}
            >
              <Plus size={16} strokeWidth={2.5} />
              Criar leads
            </button>
            <button
              onClick={onOpenCreateLead}
              style={{
                backgroundColor: '#5b15cc',
                border: 'none',
                borderLeft: '1px solid rgba(255, 255, 255, 0.2)',
                padding: '8px 10px',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <ChevronDown size={14} />
            </button>
          </div>

          {/* Three Dots Button */}
          <div ref={moreMenuRef} style={{ position: 'relative' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileSelected}
              style={{ display: 'none' }}
            />
            <button
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#ffffff',
                border: '1px solid #d0d5dd',
                borderRadius: '8px',
                width: '36px',
                height: '36px',
                color: '#667085',
                cursor: 'pointer',
                transition: 'background-color 0.15s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
            >
              <MoreHorizontal size={18} />
            </button>

            {showMoreMenu && (
              <div className="animate-fade-in" style={{
                position: 'absolute',
                top: '42px',
                right: 0,
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                width: '190px',
                padding: '6px 0',
                boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                zIndex: 40
              }}>
                <div
                  onClick={() => { setShowMoreMenu(false); fileInputRef.current?.click(); }}
                  style={{ padding: '8px 14px', fontSize: '13px', color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <Upload size={14} /> Importar leads (CSV)
                </div>
                <div
                  onClick={() => { setShowMoreMenu(false); window.location.reload(); }}
                  style={{ padding: '8px 14px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  Atualizar visualização
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
