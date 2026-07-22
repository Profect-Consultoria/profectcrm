import { Lead } from '../types';

// Parser simples de CSV (suporta campos entre aspas, como os gerados pela própria exportação do app)
function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

const HEADER_ALIASES: Record<string, keyof Pick<Lead, 'name' | 'location' | 'phone' | 'email'>> = {
  nome: 'name',
  name: 'name',
  'nome completo': 'name',
  localização: 'location',
  localizacao: 'location',
  cidade: 'location',
  location: 'location',
  telefone: 'phone',
  phone: 'phone',
  email: 'email',
  'e-mail': 'email'
};

// Converte o texto de um CSV em leads parciais prontos para criação em massa.
// Colunas reconhecidas (case-insensitive): Nome, Localização/Cidade, Telefone, E-mail.
// Linhas sem "Nome" são ignoradas.
export function parseLeadsCsv(text: string): Partial<Lead>[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const headerCells = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  const fieldByColumn = headerCells.map((h) => HEADER_ALIASES[h]);

  const leads: Partial<Lead>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i]);
    const lead: Partial<Lead> = {};

    fieldByColumn.forEach((field, index) => {
      if (!field) return;
      const value = cells[index];
      if (value) lead[field] = value;
    });

    if (lead.name) leads.push(lead);
  }

  return leads;
}
