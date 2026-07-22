import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Header } from './components/Header';
import { Sidebar, AppView } from './components/Sidebar';
import { LeadControls } from './components/LeadControls';
import { KanbanBoard } from './components/KanbanBoard';
import { TableView } from './components/TableView';
import { TrashView } from './components/TrashView';
import { CalendarView } from './components/CalendarView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { CallLogView } from './components/CallLogView';
import { WorkspaceMembersView } from './components/WorkspaceMembersView';
import { LoginPage } from './components/LoginPage';
import { AcceptInvitePage } from './components/AcceptInvitePage';
import { CreateLeadModal } from './components/CreateLeadModal';
import { LeadDetailDrawer } from './components/LeadDetailDrawer';
import { CommandPalette } from './components/CommandPalette';
import { ScheduleMeetingModal } from './components/ScheduleMeetingModal';
import { ProfileSettingsModal } from './components/ProfileSettingsModal';
import {
  EmailComposerModal,
  CallModal,
  IntegrationsModal,
  Toast
} from './components/ActionModals';
import {
  Lead, LeadStatus, ViewMode, STATUS_LABELS, Pipeline, Meeting,
  AppNotification, CallLogEntry, AdvancedFilters, DEFAULT_ADVANCED_FILTERS,
  VisibleColumns, DEFAULT_VISIBLE_COLUMNS, LeadSource, UserProfile,
  AuthUser, WorkspaceInfo, MemberRole
} from './types';
import { INITIAL_LEADS, DEFAULT_PIPELINE, DEFAULT_PIPELINE_ID } from './data/initialLeads';
import { filterLeadsByCategory } from './utils/leadFilters';

const LOCAL_STORAGE_KEYS = [
  'salessage_leads',
  'salessage_pipelines',
  'salessage_active_pipeline',
  'salessage_meetings',
  'salessage_notifications',
  'salessage_call_logs',
  'salessage_visible_columns'
];

export const App: React.FC = () => {
  // Load initial leads from localStorage or default dataset (migra leads antigos sem pipelineId)
  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem('salessage_leads');
    let loaded: Lead[] = INITIAL_LEADS;
    if (saved) {
      try {
        loaded = JSON.parse(saved);
      } catch (e) {
        loaded = INITIAL_LEADS;
      }
    }
    return loaded.map((l) => (l.pipelineId ? l : { ...l, pipelineId: DEFAULT_PIPELINE_ID }));
  });

  useEffect(() => {
    localStorage.setItem('salessage_leads', JSON.stringify(leads));
  }, [leads]);

  // CRMs / áreas de trabalho (pipelines)
  const [pipelines, setPipelines] = useState<Pipeline[]>(() => {
    const saved = localStorage.getItem('salessage_pipelines');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        // ignore, fall back to default
      }
    }
    return [DEFAULT_PIPELINE];
  });

  useEffect(() => {
    localStorage.setItem('salessage_pipelines', JSON.stringify(pipelines));
  }, [pipelines]);

  const [activePipelineId, setActivePipelineId] = useState<string>(() => {
    return localStorage.getItem('salessage_active_pipeline') || DEFAULT_PIPELINE_ID;
  });

  useEffect(() => {
    localStorage.setItem('salessage_active_pipeline', activePipelineId);
  }, [activePipelineId]);

  // Reuniões agendadas (sincronizadas com o Google Agenda)
  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    const saved = localStorage.getItem('salessage_meetings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('salessage_meetings', JSON.stringify(meetings));
  }, [meetings]);

  // Feed de notificações (alimentado pelos mesmos eventos que disparam os toasts)
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('salessage_notifications');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('salessage_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Histórico de ligações simuladas
  const [callLogs, setCallLogs] = useState<CallLogEntry[]>(() => {
    const saved = localStorage.getItem('salessage_call_logs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('salessage_call_logs', JSON.stringify(callLogs));
  }, [callLogs]);

  // Colunas visíveis na tabela ("Personalizar tabela")
  const [visibleColumns, setVisibleColumns] = useState<VisibleColumns>(() => {
    const saved = localStorage.getItem('salessage_visible_columns');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_VISIBLE_COLUMNS;
      }
    }
    return DEFAULT_VISIBLE_COLUMNS;
  });

  useEffect(() => {
    localStorage.setItem('salessage_visible_columns', JSON.stringify(visibleColumns));
  }, [visibleColumns]);

  // Filtros avançados (botão "Filtro" da barra de ações) - não persistidos, resetam ao recarregar
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilters>(DEFAULT_ADVANCED_FILTERS);

  const [isProfileSettingsOpen, setIsProfileSettingsOpen] = useState(false);

  // --- Autenticação / workspace ---
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [workspaceInfo, setWorkspaceInfo] = useState<WorkspaceInfo | null>(null);
  const [memberRole, setMemberRole] = useState<MemberRole | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const isAcceptInviteRoute = window.location.pathname === '/accept-invite';
  const acceptInviteToken = isAcceptInviteRoute
    ? new URLSearchParams(window.location.search).get('token')
    : null;

  useEffect(() => {
    if (isAcceptInviteRoute) {
      setAuthLoading(false);
      return;
    }
    fetch('/api/auth/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setAuthUser(data.user);
          setWorkspaceInfo(data.workspace);
          setMemberRole(data.role);
        }
      })
      .finally(() => setAuthLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAuthenticated = (data: { user: AuthUser; workspace: WorkspaceInfo | null; role: MemberRole | null }) => {
    setAuthUser(data.user);
    setWorkspaceInfo(data.workspace);
    setMemberRole(data.role);
    if (isAcceptInviteRoute) {
      window.history.replaceState({}, '', '/');
    }
  };

  // Perfil exibido no cabeçalho e no rail lateral (nome/foto vêm da conta autenticada)
  const profile: UserProfile = {
    name: authUser?.name || 'Usuário',
    avatarUrl: authUser?.avatarUrl || undefined,
    status: 'online'
  };

  const handleUpdateProfile = async (updated: UserProfile) => {
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: updated.name, avatarUrl: updated.avatarUrl })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Não foi possível salvar o perfil.');
      setAuthUser(data.user);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao salvar perfil.');
    }
  };

  const handleRenameWorkspace = async (name: string) => {
    try {
      const res = await fetch('/api/workspace', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Não foi possível renomear o workspace.');
      setWorkspaceInfo(data.workspace);
      showToast(`Workspace renomeado para "${name}"`);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao renomear workspace.');
    }
  };

  // View principal: leads (kanban/tabela), calendário, relatórios, configurações ou chamadas
  const [activeView, setActiveView] = useState<AppView>('leads');

  // View Mode: 'kanban' | 'table'
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');

  // Filtro de categoria da sub-navegação ("Meus leads", "Novos leads", etc.)
  const [activeCategory, setActiveCategory] = useState<string>('Meus leads');

  // Search query filter
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Dialog & Modal States
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [detailInitialTab, setDetailInitialTab] = useState<'timeline' | 'notes'>('timeline');
  const [emailLead, setEmailLead] = useState<Lead | null>(null);
  const [callLead, setCallLead] = useState<Lead | null>(null);
  const [leadToEdit, setLeadToEdit] = useState<Lead | null>(null);
  const [schedulingLead, setSchedulingLead] = useState<Lead | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [initialCreateStatus, setInitialCreateStatus] = useState<LeadStatus>('new');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isIntegrationsOpen, setIsIntegrationsOpen] = useState(false);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Feedback ao voltar do fluxo de login com o Google (aba aberta pelo ScheduleMeetingModal)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const googleAuth = params.get('googleAuth');
    if (googleAuth === 'success') {
      showToast('Conta Google conectada com sucesso');
    } else if (googleAuth === 'error') {
      showToast('Não foi possível conectar sua conta Google');
    }
    if (googleAuth) {
      params.delete('googleAuth');
      const newSearch = params.toString();
      window.history.replaceState({}, '', window.location.pathname + (newSearch ? `?${newSearch}` : ''));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
    setNotifications((prev) => [
      { id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, message: msg, createdAt: new Date().toISOString(), read: false },
      ...prev
    ].slice(0, 30));
  };

  // Leads do CRM ativo, sempre excluindo a lixeira (exceto na própria categoria Lixeira)
  const pipelineLeads = leads.filter((lead) => lead.pipelineId === activePipelineId);

  const filteredLeads = (() => {
    let base: Lead[];
    if (activeCategory === 'Lixeira') {
      base = pipelineLeads.filter((lead) => !!lead.deletedAt);
    } else {
      base = filterLeadsByCategory(pipelineLeads.filter((lead) => !lead.deletedAt), activeCategory);

      if (advancedFilters.statuses.length > 0) {
        base = base.filter((lead) => advancedFilters.statuses.includes(lead.status));
      }
      if (advancedFilters.minScore > 0) {
        base = base.filter((lead) => (lead.score || 0) >= advancedFilters.minScore);
      }
      if (advancedFilters.onlyWithWhatsapp) {
        base = base.filter((lead) => !!lead.whatsapp);
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      base = base.filter((lead) => {
        const nameMatch = lead.name.toLowerCase().includes(q);
        const emailMatch = lead.email.toLowerCase().includes(q);
        const locationMatch = lead.location.toLowerCase().includes(q);
        const phoneMatch = lead.phone.includes(q);
        return nameMatch || emailMatch || locationMatch || phoneMatch;
      });
    }

    return base;
  })();

  // Handler de arrastar e soltar (drag & drop)
  const handleDropLead = (leadId: string, targetStatus: LeadStatus) => {
    const movedLead = leads.find((l) => l.id === leadId);
    const now = new Date().toISOString();
    setLeads((prevLeads) =>
      prevLeads.map((l) => (l.id === leadId ? { ...l, status: targetStatus, updatedAt: now } : l))
    );
    if (movedLead) {
      showToast(`"${movedLead.name}" movido para ${STATUS_LABELS[targetStatus].toUpperCase()}`);
      if (targetStatus === 'meeting_scheduled') {
        setSchedulingLead({ ...movedLead, status: targetStatus });
      }
    }
  };

  // Handler de criação / atualização de lead
  const handleSaveLead = (leadData: Partial<Lead>) => {
    const now = new Date().toISOString();
    if (leadData.id) {
      // Editar lead existente
      setLeads((prev) =>
        prev.map((l) => (l.id === leadData.id ? ({ ...l, ...leadData, updatedAt: now } as Lead) : l))
      );
      showToast(`Detalhes de contato atualizados para "${leadData.name}"`);
    } else {
      // Criar novo lead
      const newLead: Lead = {
        id: `lead-${Date.now()}`,
        name: leadData.name || 'Novo lead',
        location: leadData.location || 'Pembroke Pines',
        phone: leadData.phone || '(555) 000-0000',
        email: leadData.email || 'lead@example.com',
        avatar: leadData.avatar || `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80`,
        status: leadData.status || 'new',
        category: activeCategory === 'Lixeira' ? 'Meus leads' : activeCategory,
        pipelineId: activePipelineId,
        source: 'manual',
        notes: leadData.notes || '',
        website: leadData.website,
        whatsapp: leadData.whatsapp,
        googleMapsUrl: leadData.googleMapsUrl,
        placeId: leadData.placeId,
        score: Math.floor(Math.random() * 30) + 70,
        createdAt: now.split('T')[0],
        updatedAt: now
      };
      setLeads([newLead, ...leads]);
      showToast(`Novo lead criado: "${newLead.name}"`);
    }
  };

  // Cria vários leads de uma vez (busca automática de empresas ou importação de CSV)
  const handleAddLeadsBulk = (leadsData: Partial<Lead>[], source: LeadSource = 'auto-search') => {
    if (leadsData.length === 0) return;
    const now = new Date().toISOString();
    const nowMs = Date.now();
    const newLeads: Lead[] = leadsData.map((leadData, index) => ({
      id: `lead-${nowMs}-${index}`,
      name: leadData.name || 'Novo lead',
      location: leadData.location || 'Pembroke Pines',
      phone: leadData.phone || '(555) 000-0000',
      email: leadData.email || '',
      avatar: leadData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(leadData.name || 'Lead')}&background=0D8ABC&color=fff`,
      status: leadData.status || 'new',
      category: activeCategory === 'Lixeira' ? 'Meus leads' : activeCategory,
      pipelineId: activePipelineId,
      source,
      notes: leadData.notes || '',
      website: leadData.website,
      whatsapp: leadData.whatsapp,
      googleMapsUrl: leadData.googleMapsUrl,
      placeId: leadData.placeId,
      score: Math.floor(Math.random() * 30) + 70,
      createdAt: now.split('T')[0],
      updatedAt: now
    }));
    setLeads((prev) => [...newLeads, ...prev]);
    showToast(`${newLeads.length} lead(s) adicionados${source === 'auto-search' ? ' automaticamente' : ' via importação de CSV'} à coluna Novo`);
  };

  // Handler de exclusão de lead (soft delete -> vai para a Lixeira)
  const handleDeleteLead = (id: string) => {
    const target = leads.find((l) => l.id === id);
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, deletedAt: new Date().toISOString() } : l)));
    if (target) {
      showToast(`Lead "${target.name}" movido para a Lixeira`);
    }
  };

  const handleRestoreLead = (id: string) => {
    const target = leads.find((l) => l.id === id);
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, deletedAt: undefined } : l)));
    if (target) {
      showToast(`Lead "${target.name}" restaurado`);
    }
  };

  const handlePermanentDeleteLead = (id: string) => {
    const target = leads.find((l) => l.id === id);
    if (!target) return;
    if (!window.confirm(`Excluir definitivamente "${target.name}"? Essa ação não pode ser desfeita.`)) return;
    setLeads((prev) => prev.filter((l) => l.id !== id));
    showToast(`Lead "${target.name}" excluído definitivamente`);
  };

  // Ações em massa (barra que aparece na tabela quando há linhas selecionadas)
  const handleBulkUpdateStatus = (ids: string[], status: LeadStatus) => {
    const now = new Date().toISOString();
    setLeads((prev) => prev.map((l) => (ids.includes(l.id) ? { ...l, status, updatedAt: now } : l)));
    showToast(`${ids.length} lead(s) movidos para ${STATUS_LABELS[status].toUpperCase()}`);
  };

  const handleBulkDelete = (ids: string[]) => {
    if (!window.confirm(`Mover ${ids.length} lead(s) selecionados para a Lixeira?`)) return;
    const now = new Date().toISOString();
    setLeads((prev) => prev.map((l) => (ids.includes(l.id) ? { ...l, deletedAt: now } : l)));
    showToast(`${ids.length} lead(s) movidos para a Lixeira`);
  };

  // Handlers de CRM / pipeline (área de trabalho multi-CRM)
  const handleCreatePipeline = (name: string) => {
    const newPipeline: Pipeline = {
      id: `pipeline-${Date.now()}`,
      name,
      createdAt: new Date().toISOString()
    };
    setPipelines((prev) => [...prev, newPipeline]);
    setActivePipelineId(newPipeline.id);
    setActiveCategory('Meus leads');
    showToast(`CRM "${name}" criado`);
  };

  const handleSwitchPipeline = (id: string) => {
    setActivePipelineId(id);
    setActiveCategory('Meus leads');
    setActiveView('leads');
  };

  const handleDeletePipeline = (id: string) => {
    if (pipelines.length <= 1) return;
    const target = pipelines.find((p) => p.id === id);
    if (!target) return;
    if (!window.confirm(`Excluir o CRM "${target.name}"? Os leads dele serão movidos para "${DEFAULT_PIPELINE.name}".`)) return;

    setLeads((prev) => prev.map((l) => (l.pipelineId === id ? { ...l, pipelineId: DEFAULT_PIPELINE_ID } : l)));
    setPipelines((prev) => prev.filter((p) => p.id !== id));
    if (activePipelineId === id) {
      setActivePipelineId(DEFAULT_PIPELINE_ID);
    }
    showToast(`CRM "${target.name}" excluído`);
  };

  const handleRenamePipeline = (id: string, name: string) => {
    setPipelines((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
    showToast(`CRM renomeado para "${name}"`);
  };

  // Reunião agendada com sucesso no Google Agenda
  const handleMeetingScheduled = (meeting: Meeting) => {
    setMeetings((prev) => [meeting, ...prev]);
    const lead = leads.find((l) => l.id === meeting.leadId);
    setSchedulingLead(null);
    showToast(`Reunião agendada${lead ? ` com "${lead.name}"` : ''} e criada no Google Agenda`);
  };

  // Nota rápida adicionada no drawer de detalhes do lead
  const handleAddNote = (leadId: string, note: string) => {
    const now = new Date().toISOString();
    setLeads((prev) => prev.map((l) => (
      l.id === leadId ? { ...l, noteLog: [{ text: note, createdAt: now }, ...(l.noteLog || [])], updatedAt: now } : l
    )));
  };

  const handleQuickNote = (lead: Lead) => {
    setSelectedLead(lead);
    setDetailInitialTab('notes');
  };

  // Chamada simulada respondida -> registra no histórico de chamadas
  const handleCallLogged = (lead: Lead) => {
    setCallLogs((prev) => [
      { id: `call-${Date.now()}`, leadId: lead.id, leadName: lead.name, createdAt: new Date().toISOString() },
      ...prev
    ]);
  };

  const handleOpenNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleSignOut = async () => {
    if (!window.confirm('Sair da sua conta?')) return;
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (e) {
      // ignora falha de rede - limpamos a sessão local de qualquer forma
    }
    setAuthUser(null);
    setWorkspaceInfo(null);
    setMemberRole(null);
  };

  const handleResetAllData = () => {
    if (!window.confirm('Limpar todos os dados locais (leads, CRMs, reuniões, notificações) e recarregar os dados de exemplo?')) return;
    LOCAL_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    window.location.reload();
  };

  // Exportação para CSV (usada tanto pelo botão "Exportar" quanto pela exportação em massa)
  const exportLeadsToCsv = (leadsToExport: Lead[]) => {
    const headers = ['ID', 'Nome', 'Localização', 'Telefone', 'E-mail', 'Status', 'Criado em'];
    const rows = leadsToExport.map((l) => [
      l.id,
      `"${l.name}"`,
      `"${l.location}"`,
      `"${l.phone}"`,
      `"${l.email}"`,
      l.status,
      l.createdAt
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `salessage_leads_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`${leadsToExport.length} leads exportados para CSV`);
  };

  const handleExport = () => exportLeadsToCsv(filteredLeads);
  const handleBulkExport = (ids: string[]) => exportLeadsToCsv(leads.filter((l) => ids.includes(l.id)));

  const activePipeline = pipelines.find((p) => p.id === activePipelineId);

  // O drawer sempre lê o lead ao vivo da lista principal, para refletir notas/status
  // adicionados enquanto ele está aberto (selectedLead guarda só a referência inicial).
  const liveSelectedLead = selectedLead ? leads.find((l) => l.id === selectedLead.id) || null : null;

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-main)' }}>
        <Loader2 size={28} className="spin" style={{ color: '#6d1af2' }} />
      </div>
    );
  }

  if (acceptInviteToken) {
    return <AcceptInvitePage token={acceptInviteToken} onAuthenticated={handleAuthenticated} />;
  }

  if (!authUser) {
    return <LoginPage onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-main)', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navy Header */}
      <Header
        onOpenCreateLead={() => {
          setLeadToEdit(null);
          setInitialCreateStatus('new');
          setIsCreateModalOpen(true);
        }}
        onSearchChange={(q) => setSearchQuery(q)}
        notifications={notifications}
        onOpenNotifications={handleOpenNotifications}
        onSignOut={handleSignOut}
        profile={profile}
        onOpenProfileSettings={() => setIsProfileSettingsOpen(true)}
      />

      {/* Main Container below Header */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Navigation Sidebar */}
        <Sidebar
          activeCategory={activeCategory}
          onSelectCategory={(cat) => setActiveCategory(cat)}
          onTriggerCommandPalette={() => setIsCommandPaletteOpen(true)}
          activeView={activeView}
          onSwitchView={setActiveView}
          pipelines={pipelines}
          activePipelineId={activePipelineId}
          onSwitchPipeline={handleSwitchPipeline}
          onCreatePipeline={handleCreatePipeline}
          onDeletePipeline={handleDeletePipeline}
          profileAvatarUrl={profile.avatarUrl}
        />

        {/* Center Main Workstation */}
        <main style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {activeView === 'calendar' && (
            <CalendarView
              meetings={meetings}
              leads={leads}
              pipelines={pipelines}
              onSelectLead={(lead) => setSelectedLead(lead)}
              onScheduleMeeting={(lead) => setSchedulingLead(lead)}
            />
          )}

          {activeView === 'reports' && (
            <ReportsView leads={pipelineLeads.filter((l) => !l.deletedAt)} pipelineName={activePipeline?.name || ''} />
          )}

          {activeView === 'settings' && (
            <SettingsView
              activePipeline={activePipeline}
              onRenamePipeline={handleRenamePipeline}
              onResetAllData={handleResetAllData}
            />
          )}

          {activeView === 'calls' && (
            <CallLogView callLogs={callLogs} leads={leads} onSelectLead={(lead) => setSelectedLead(lead)} />
          )}

          {activeView === 'team' && (
            <WorkspaceMembersView
              workspace={workspaceInfo}
              currentRole={memberRole}
              currentUserId={authUser.id}
              onRenameWorkspace={handleRenameWorkspace}
            />
          )}

          {activeView === 'leads' && (
            <>
              {/* Top Control Bar */}
              <LeadControls
                totalLeads={filteredLeads.length}
                viewMode={viewMode}
                onToggleViewMode={(mode) => setViewMode(mode)}
                onOpenCreateLead={() => {
                  setLeadToEdit(null);
                  setInitialCreateStatus('new');
                  setIsCreateModalOpen(true);
                }}
                onExport={handleExport}
                onOpenIntegrations={() => setIsIntegrationsOpen(true)}
                advancedFilters={advancedFilters}
                onChangeAdvancedFilters={setAdvancedFilters}
                visibleColumns={visibleColumns}
                onChangeVisibleColumns={setVisibleColumns}
                onImportCsv={(leadsData) => handleAddLeadsBulk(leadsData, 'manual')}
              />

              {/* View Container: Trash, Kanban or Table */}
              {activeCategory === 'Lixeira' ? (
                <TrashView
                  leads={filteredLeads}
                  onRestore={handleRestoreLead}
                  onPermanentDelete={handlePermanentDeleteLead}
                />
              ) : viewMode === 'kanban' ? (
                <KanbanBoard
                  leads={filteredLeads}
                  meetings={meetings}
                  onDropLead={handleDropLead}
                  onOpenCreateForStatus={(status) => {
                    setLeadToEdit(null);
                    setInitialCreateStatus(status);
                    setIsCreateModalOpen(true);
                  }}
                  onSelectLead={(lead) => { setSelectedLead(lead); setDetailInitialTab('timeline'); }}
                  onQuickNote={handleQuickNote}
                  onEmailLead={(lead) => setEmailLead(lead)}
                  onCallLead={(lead) => setCallLead(lead)}
                  onDeleteLead={handleDeleteLead}
                  onEditLead={(lead) => {
                    setLeadToEdit(lead);
                    setIsCreateModalOpen(true);
                  }}
                  onScheduleMeeting={(lead) => setSchedulingLead(lead)}
                />
              ) : (
                <TableView
                  leads={filteredLeads}
                  visibleColumns={visibleColumns}
                  onSelectLead={(lead) => { setSelectedLead(lead); setDetailInitialTab('timeline'); }}
                  onEmailLead={(lead) => setEmailLead(lead)}
                  onCallLead={(lead) => setCallLead(lead)}
                  onDeleteLead={handleDeleteLead}
                  onEditLead={(lead) => {
                    setLeadToEdit(lead);
                    setIsCreateModalOpen(true);
                  }}
                  onBulkUpdateStatus={handleBulkUpdateStatus}
                  onBulkDelete={handleBulkDelete}
                  onBulkExport={handleBulkExport}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals & Slide-over Drawers */}
      <CreateLeadModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSaveLead={handleSaveLead}
        onAddLeads={(leadsData) => handleAddLeadsBulk(leadsData, 'auto-search')}
        initialStatus={initialCreateStatus}
        leadToEdit={leadToEdit}
      />

      <LeadDetailDrawer
        lead={liveSelectedLead}
        initialTab={detailInitialTab}
        onClose={() => setSelectedLead(null)}
        onUpdateStatus={handleDropLead}
        onEmailLead={(lead) => setEmailLead(lead)}
        onCallLead={(lead) => setCallLead(lead)}
        onAddNote={handleAddNote}
      />

      <ScheduleMeetingModal
        lead={schedulingLead}
        onClose={() => setSchedulingLead(null)}
        onScheduled={handleMeetingScheduled}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        leads={pipelineLeads.filter((l) => !l.deletedAt)}
        onSelectLead={(lead) => setSelectedLead(lead)}
        onOpenCreateLead={() => {
          setLeadToEdit(null);
          setIsCreateModalOpen(true);
        }}
        onExport={handleExport}
      />

      <EmailComposerModal
        lead={emailLead}
        onClose={() => setEmailLead(null)}
        onSend={() => showToast(`E-mail enviado para ${emailLead?.name}`)}
      />

      <CallModal
        lead={callLead}
        onClose={() => setCallLead(null)}
        onCallLogged={handleCallLogged}
      />

      <IntegrationsModal
        isOpen={isIntegrationsOpen}
        onClose={() => setIsIntegrationsOpen(false)}
      />

      <ProfileSettingsModal
        isOpen={isProfileSettingsOpen}
        profile={profile}
        onClose={() => setIsProfileSettingsOpen(false)}
        onSave={handleUpdateProfile}
      />

      <Toast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
};

export default App;
