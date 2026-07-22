import React, { useRef, useState } from 'react';
import {
  User,
  PieChart,
  Settings,
  Phone,
  CalendarClock,
  ChevronDown,
  Plus,
  Trash2,
  Briefcase,
  Users
} from 'lucide-react';
import { SUB_NAV_ITEMS } from '../data/initialLeads';
import { Pipeline } from '../types';
import { useClickOutside } from '../hooks/useClickOutside';

export type AppView = 'leads' | 'calendar' | 'reports' | 'settings' | 'calls' | 'team';

interface SidebarProps {
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  onTriggerCommandPalette: () => void;
  activeView: AppView;
  onSwitchView: (view: AppView) => void;
  pipelines: Pipeline[];
  activePipelineId: string;
  onSwitchPipeline: (id: string) => void;
  onCreatePipeline: (name: string) => void;
  onDeletePipeline: (id: string) => void;
  profileAvatarUrl?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeCategory,
  onSelectCategory,
  onTriggerCommandPalette,
  activeView,
  onSwitchView,
  pipelines,
  activePipelineId,
  onSwitchPipeline,
  onCreatePipeline,
  onDeletePipeline,
  profileAvatarUrl
}) => {
  const [isPipelineMenuOpen, setIsPipelineMenuOpen] = useState(false);
  const [isCreatingPipeline, setIsCreatingPipeline] = useState(false);
  const [newPipelineName, setNewPipelineName] = useState('');
  const pipelineMenuRef = useRef<HTMLDivElement>(null);

  useClickOutside(pipelineMenuRef, () => setIsPipelineMenuOpen(false), isPipelineMenuOpen);

  const activePipeline = pipelines.find((p) => p.id === activePipelineId);

  const handleCreatePipeline = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPipelineName.trim();
    if (!trimmed) return;
    onCreatePipeline(trimmed);
    setNewPipelineName('');
    setIsCreatingPipeline(false);
    setIsPipelineMenuOpen(false);
  };

  return (
    <aside style={{
      display: 'flex',
      height: 'calc(100vh - 56px)',
      backgroundColor: '#ffffff',
      borderRight: '1px solid var(--border-light)',
      userSelect: 'none',
      zIndex: 30
    }}>
      {/* Primary Vertical Icon Rail */}
      <div style={{
        width: '56px',
        backgroundColor: '#ffffff',
        borderRight: '1px solid #f1f5f9',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 0'
      }}>
        {/* Top Navigation Icons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'center' }}>
          {/* Leads Icon (mostra a foto do perfil quando definida) */}
          <button
            title="Leads"
            onClick={() => onSwitchView('leads')}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: activeView === 'leads' ? '#f5f0ff' : 'transparent',
              border: activeView === 'leads' ? '1.5px solid #6d1af2' : '1.5px solid transparent',
              color: activeView === 'leads' ? '#6d1af2' : '#64748b',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: activeView === 'leads' ? '0 2px 4px rgba(109, 26, 242, 0.15)' : 'none',
              transition: 'all 0.15s',
              overflow: 'hidden',
              padding: 0
            }}
          >
            {profileAvatarUrl ? (
              <img src={profileAvatarUrl} alt="Perfil" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
            ) : (
              <User size={18} strokeWidth={2.2} />
            )}
          </button>

          {/* Calendar Icon */}
          <button
            title="Calendário"
            onClick={() => onSwitchView('calendar')}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: activeView === 'calendar' ? '#f5f0ff' : 'transparent',
              border: activeView === 'calendar' ? '1.5px solid #6d1af2' : '1.5px solid transparent',
              color: activeView === 'calendar' ? '#6d1af2' : '#64748b',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: activeView === 'calendar' ? '0 2px 4px rgba(109, 26, 242, 0.15)' : 'none',
              transition: 'all 0.15s'
            }}
          >
            <CalendarClock size={18} strokeWidth={2.2} />
          </button>

          {/* Reports Icon */}
          <button
            title="Relatórios e análises"
            onClick={() => onSwitchView('reports')}
            style={{
              background: activeView === 'reports' ? '#f5f0ff' : 'none',
              border: 'none',
              color: activeView === 'reports' ? '#6d1af2' : '#64748b',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '8px',
              display: 'flex',
              transition: 'all 0.15s'
            }}
            onMouseEnter={(e) => { if (activeView !== 'reports') e.currentTarget.style.color = '#6d1af2'; }}
            onMouseLeave={(e) => { if (activeView !== 'reports') e.currentTarget.style.color = '#64748b'; }}
          >
            <PieChart size={20} />
          </button>

          {/* Team Icon */}
          <button
            title="Equipe do workspace"
            onClick={() => onSwitchView('team')}
            style={{
              background: activeView === 'team' ? '#f5f0ff' : 'none',
              border: 'none',
              color: activeView === 'team' ? '#6d1af2' : '#64748b',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '8px',
              display: 'flex',
              transition: 'all 0.15s'
            }}
            onMouseEnter={(e) => { if (activeView !== 'team') e.currentTarget.style.color = '#6d1af2'; }}
            onMouseLeave={(e) => { if (activeView !== 'team') e.currentTarget.style.color = '#64748b'; }}
          >
            <Users size={20} />
          </button>
        </div>

        {/* Bottom Rail Icons & Ctrl+O Button */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
          {/* Settings Icon */}
          <button
            title="Configurações do CRM"
            onClick={() => onSwitchView('settings')}
            style={{
              background: activeView === 'settings' ? '#f5f0ff' : 'none',
              border: 'none',
              color: activeView === 'settings' ? '#6d1af2' : '#64748b',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '8px',
              display: 'flex',
              transition: 'all 0.15s'
            }}
            onMouseEnter={(e) => { if (activeView !== 'settings') e.currentTarget.style.color = '#6d1af2'; }}
            onMouseLeave={(e) => { if (activeView !== 'settings') e.currentTarget.style.color = '#64748b'; }}
          >
            <Settings size={18} />
          </button>

          {/* Call Log Icon */}
          <button
            title="Histórico de chamadas"
            onClick={() => onSwitchView('calls')}
            style={{
              background: activeView === 'calls' ? '#f5f0ff' : 'none',
              border: 'none',
              color: activeView === 'calls' ? '#6d1af2' : '#64748b',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '8px',
              display: 'flex',
              transition: 'all 0.15s'
            }}
            onMouseEnter={(e) => { if (activeView !== 'calls') e.currentTarget.style.color = '#6d1af2'; }}
            onMouseLeave={(e) => { if (activeView !== 'calls') e.currentTarget.style.color = '#64748b'; }}
          >
            <Phone size={18} />
          </button>

          {/* Ctrl+O Shortcut Badge */}
          <button
            onClick={onTriggerCommandPalette}
            title="Paleta de comandos (Ctrl + O)"
            style={{
              backgroundColor: '#f1f5f9',
              border: '1px solid #cbd5e1',
              borderRadius: '4px',
              padding: '2px 5px',
              fontSize: '10px',
              fontWeight: 600,
              color: '#475569',
              cursor: 'pointer',
              marginTop: '4px',
              transition: 'background-color 0.15s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e2e8f0'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
          >
            Ctrl+O
          </button>
        </div>
      </div>

      {/* Secondary Sub-navigation Panel */}
      <div style={{
        width: '220px',
        backgroundColor: '#ffffff',
        padding: '16px 0',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Workspace / CRM Switcher */}
        <div ref={pipelineMenuRef} style={{ padding: '0 16px 14px 16px', borderBottom: '1px solid #f1f5f9', marginBottom: '10px', position: 'relative' }}>
          <div style={{ fontSize: '10px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '6px' }}>
            Área de trabalho
          </div>
          <button
            onClick={() => setIsPipelineMenuOpen(!isPipelineMenuOpen)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              padding: '8px 10px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc',
              cursor: 'pointer'
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <Briefcase size={14} style={{ color: '#6d1af2', flexShrink: 0 }} />
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {activePipeline?.name || 'CRM'}
              </span>
            </span>
            <ChevronDown size={14} style={{ color: '#94a3b8', flexShrink: 0 }} />
          </button>

          {isPipelineMenuOpen && (
            <div className="animate-fade-in" style={{
              position: 'absolute',
              top: '76px',
              left: '16px',
              right: '16px',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '6px 0',
              boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
              zIndex: 40
            }}>
              {pipelines.map((pipeline) => (
                <div
                  key={pipeline.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    gap: '8px',
                    backgroundColor: pipeline.id === activePipelineId ? '#f5f0ff' : 'transparent'
                  }}
                  onMouseEnter={(e) => { if (pipeline.id !== activePipelineId) e.currentTarget.style.backgroundColor = '#f8fafc'; }}
                  onMouseLeave={(e) => { if (pipeline.id !== activePipelineId) e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  <span
                    onClick={() => { onSwitchPipeline(pipeline.id); setIsPipelineMenuOpen(false); }}
                    style={{ fontSize: '13px', fontWeight: pipeline.id === activePipelineId ? 700 : 500, color: pipeline.id === activePipelineId ? '#6d1af2' : '#334155', cursor: 'pointer', flex: 1 }}
                  >
                    {pipeline.name}
                  </span>
                  {pipelines.length > 1 && (
                    <button
                      onClick={() => onDeletePipeline(pipeline.id)}
                      title="Excluir CRM (leads são movidos para o CRM padrão)"
                      style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: '2px', display: 'flex' }}
                      onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                      onMouseLeave={(e) => e.currentTarget.style.color = '#cbd5e1'}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))}

              <div style={{ height: '1px', backgroundColor: '#f1f5f9', margin: '6px 0' }} />

              {isCreatingPipeline ? (
                <form onSubmit={handleCreatePipeline} style={{ display: 'flex', gap: '6px', padding: '6px 12px' }}>
                  <input
                    autoFocus
                    type="text"
                    placeholder="Nome do novo CRM"
                    value={newPipelineName}
                    onChange={(e) => setNewPipelineName(e.target.value)}
                    style={{ flex: 1, padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', outline: 'none' }}
                  />
                  <button
                    type="submit"
                    style={{ padding: '6px 10px', borderRadius: '6px', border: 'none', backgroundColor: '#6d1af2', color: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Criar
                  </button>
                </form>
              ) : (
                <div
                  onClick={() => setIsCreatingPipeline(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', fontSize: '13px', fontWeight: 600, color: '#6d1af2', cursor: 'pointer' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <Plus size={14} /> Criar novo CRM
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {SUB_NAV_ITEMS.map((item) => {
            const isSelected = activeView === 'leads' && activeCategory === item.name;
            return (
              <div
                key={item.name}
                onClick={() => { onSelectCategory(item.name); onSwitchView('leads'); }}
                style={{
                  padding: '9px 20px',
                  fontSize: '13px',
                  fontWeight: isSelected ? 600 : 400,
                  color: isSelected ? '#6d1af2' : '#475569',
                  backgroundColor: isSelected ? '#f5f0ff' : 'transparent',
                  borderLeft: isSelected ? '3px solid #6d1af2' : '3px solid transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = '#f8fafc';
                    e.currentTarget.style.color = '#0f172a';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
                }}
              >
                <span>{item.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
