import { Lead } from '../types';

const DAY_MS = 24 * 60 * 60 * 1000;

function daysSince(iso?: string): number {
  if (!iso) return Infinity;
  return (Date.now() - new Date(iso).getTime()) / DAY_MS;
}

// Aplica a lógica de cada item do menu lateral. Recebe leads já filtrados por
// pipeline ativo e sem os que estão na lixeira (exceto quando a própria
// categoria for "Lixeira", tratada à parte em App.tsx).
export function filterLeadsByCategory(leads: Lead[], category: string): Lead[] {
  switch (category) {
    case 'Novos leads':
      return leads.filter((l) => l.status === 'new');

    case 'Modificados recentemente':
      return leads.filter((l) => daysSince(l.updatedAt) <= 7);

    case 'Importados recentemente':
      return leads.filter((l) => l.source === 'auto-search' && daysSince(l.createdAt) <= 7);

    case 'Contatos 5 estrelas não abordados':
      return leads.filter((l) => (l.score || 0) >= 90 && !l.lastContactedAt);

    case 'Esfriando':
      // Leads que estão na coluna "Novo lead" e não foram movidos nem receberam ações há 7 dias ou mais
      return leads.filter((l) => l.status === 'new' && daysSince(l.updatedAt || l.createdAt) >= 7);

    case 'Leads qualificados de produto':
      return leads.filter((l) => l.status === 'qualified' && (l.score || 0) >= 85);

    case 'Meus leads':
    case 'Todos os leads':
    default:
      return leads;
  }
}
