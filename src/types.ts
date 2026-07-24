export type LeadStatus = 'new' | 'qualified' | 'meeting_scheduled' | 'pending' | 'rejected';

export const STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'Novo',
  qualified: 'Qualificado',
  meeting_scheduled: 'Reunião agendada',
  pending: 'Pendente',
  rejected: 'Rejeitado'
};

export type LeadSource = 'manual' | 'auto-search';

export interface Lead {
  id: string;
  name: string;
  location: string;
  phone: string;
  email: string;
  avatar: string;
  status: LeadStatus;
  category?: string;
  notes?: string;
  score?: number;
  lastContacted?: string;
  // Data ISO do último contato, usada pelos filtros do menu lateral (nunca contatados, precisam de retorno, esfriando)
  lastContactedAt?: string;
  createdAt: string;
  // Última vez que o lead foi criado/editado/movido de coluna (ISO)
  updatedAt?: string;
  // Origem do lead: cadastro manual ou importação via busca automática
  source?: LeadSource;
  // Data de exclusão (soft delete) - quando definida, o lead está na Lixeira
  deletedAt?: string;
  // CRM / pipeline ao qual o lead pertence
  pipelineId?: string;
  // Dados opcionais trazidos pela busca automática (Google Places)
  website?: string;
  whatsapp?: string;
  googleMapsUrl?: string;
  placeId?: string;
  // Histórico de notas rápidas adicionadas no drawer de detalhes
  noteLog?: NoteEntry[];
}

export interface NoteEntry {
  text: string;
  createdAt: string;
}

// Item do feed de notificações (alimentado pelos mesmos eventos que disparam os toasts)
export interface AppNotification {
  id: string;
  message: string;
  createdAt: string;
  read: boolean;
}

// Perfil do usuário logado (nome e foto exibidos no cabeçalho e no rail lateral)
export interface UserProfile {
  name: string;
  avatarUrl?: string;
  status: 'online' | 'offline';
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Jane Cooper',
  status: 'online'
};

// --- Autenticação / workspace multiusuário ---

export type MemberRole = 'admin' | 'member';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
}

export interface WorkspaceInfo {
  id: string;
  name: string;
}

export interface WorkspaceMemberInfo {
  id: string;
  role: MemberRole;
  createdAt: string;
  user: AuthUser;
}

export interface PendingInvite {
  id: string;
  email: string;
  role: MemberRole;
  createdAt: string;
  expiresAt: string;
}

export interface InviteDetails {
  valid: boolean;
  email: string;
  role: MemberRole;
  workspaceName: string;
  inviterName: string;
  userExists: boolean;
}

export type ViewMode = 'kanban' | 'table';

// Filtros avançados aplicados pelo botão "Filtro" da barra de ações
export interface AdvancedFilters {
  statuses: LeadStatus[];
  minScore: number;
  onlyWithWhatsapp: boolean;
}

export const DEFAULT_ADVANCED_FILTERS: AdvancedFilters = {
  statuses: [],
  minScore: 0,
  onlyWithWhatsapp: false
};

// Colunas opcionais exibidas na visualização em tabela ("Personalizar tabela")
export interface VisibleColumns {
  location: boolean;
  phone: boolean;
  email: boolean;
}

export const DEFAULT_VISIBLE_COLUMNS: VisibleColumns = {
  location: true,
  phone: true,
  email: true
};

export interface ColumnConfig {
  id: LeadStatus;
  title: string;
  count: number;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
}

export interface FilterState {
  search: string;
  category: string;
  status?: LeadStatus;
  location?: string;
}

// Um CRM / área de trabalho: cada um tem seu próprio pipeline Kanban e seus próprios leads
export interface Pipeline {
  id: string;
  name: string;
  createdAt: string;
}

// Reunião agendada a partir da coluna "Reunião agendada" do Kanban, sincronizada com o Google Agenda
export interface Meeting {
  id: string;
  leadId: string;
  pipelineId: string;
  title: string;
  startTime: string; // ISO
  endTime: string; // ISO
  attendeeEmail?: string;
  notes?: string;
  googleEventId?: string;
  googleEventLink?: string;
  meetLink?: string;
  createdAt: string;
}

// Filtro de presença/ausência de contato na busca automática de empresas.
// true = a empresa DEVE ter essa informação; false = a empresa NÃO DEVE ter (usado
// para achar leads que faltam esse dado, ex: têm telefone mas não têm site).
export interface ContactFilters {
  phone: boolean;
  whatsapp: boolean;
  website: boolean;
}

export const DEFAULT_CONTACT_FILTERS: ContactFilters = {
  phone: false,
  whatsapp: false,
  website: false
};

// Resultado retornado pela busca automática de empresas (backend / Google Places API)
export interface BusinessSearchResult {
  placeId: string;
  name: string;
  address: string;
  city: string;
  segment: string;
  phone: string | null;
  whatsapp: string | null;
  website: string | null;
  googleMapsUrl: string | null;
  rating: number | null;
  userRatingsTotal: number | null;
}
