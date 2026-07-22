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

    case 'Leads de território':
      return leads.filter((l) => l.category === 'Leads de território');

    case 'Modificados recentemente':
      return leads.filter((l) => daysSince(l.updatedAt) <= 7);

    case 'Importados recentemente':
      return leads.filter((l) => l.source === 'auto-search' && daysSince(l.createdAt) <= 7);

    case 'Nunca contatados':
      return leads.filter((l) => !l.lastContactedAt);

    case 'Precisam de retorno':
      return leads.filter((l) => l.status !== 'rejected' && daysSince(l.lastContactedAt) >= 5);

    case 'Ativos':
      return leads.filter((l) => l.status !== 'rejected');

    case 'Inativos':
      return leads.filter((l) => l.status === 'rejected');

    case 'Contatos 5 estrelas não abordados':
      return leads.filter((l) => (l.score || 0) >= 90 && !l.lastContactedAt);

    case 'Esfriando':
      return leads.filter((l) => l.status !== 'rejected' && daysSince(l.lastContactedAt) >= 7 && daysSince(l.lastContactedAt) <= 30);

    case 'Leads qualificados de produto':
      return leads.filter((l) => l.status === 'qualified' && (l.score || 0) >= 85);

    case 'Meus leads':
    case 'Todos os leads':
    default:
      return leads;
  }
}
