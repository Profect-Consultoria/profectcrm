import React from 'react';
import { PieChart, Star, Users, TrendingUp } from 'lucide-react';
import { Lead, LeadStatus, STATUS_LABELS } from '../types';

interface ReportsViewProps {
  leads: Lead[];
  pipelineName: string;
}

const STATUS_ORDER: LeadStatus[] = ['new', 'qualified', 'meeting_scheduled', 'pending', 'rejected'];
const STATUS_COLORS: Record<LeadStatus, string> = {
  new: '#6d1af2',
  qualified: '#16a34a',
  meeting_scheduled: '#8b5cf6',
  pending: '#64748b',
  rejected: '#ef4444'
};

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div style={{
    flex: 1,
    minWidth: '160px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #eaecf0',
    boxShadow: 'var(--shadow-sm)',
    padding: '16px'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '12px', fontWeight: 600, marginBottom: '10px' }}>
      {icon} {label}
    </div>
    <div style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a' }}>{value}</div>
  </div>
);

export const ReportsView: React.FC<ReportsViewProps> = ({ leads, pipelineName }) => {
  const total = leads.length;
  const avgScore = total > 0 ? Math.round(leads.reduce((sum, l) => sum + (l.score || 0), 0) / total) : 0;
  const qualifiedOrBeyond = leads.filter((l) => l.status === 'qualified' || l.status === 'meeting_scheduled').length;
  const conversionRate = total > 0 ? Math.round((qualifiedOrBeyond / total) * 100) : 0;

  const counts = STATUS_ORDER.map((status) => ({
    status,
    count: leads.filter((l) => l.status === status).length
  }));

  return (
    <div style={{ padding: '20px 24px 24px 24px', width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          backgroundColor: '#f5f0ff',
          color: '#6d1af2',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <PieChart size={18} />
        </div>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>Relatórios e análises</h1>
      </div>
      <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '20px', marginLeft: '42px' }}>CRM: {pipelineName}</p>

      <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <StatCard icon={<Users size={14} />} label="Total de leads" value={String(total)} />
        <StatCard icon={<TrendingUp size={14} />} label="Taxa de conversão" value={`${conversionRate}%`} />
        <StatCard icon={<Star size={14} />} label="Pontuação média" value={`${avgScore} / 100`} />
      </div>

      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #eaecf0',
        boxShadow: 'var(--shadow-sm)',
        padding: '20px'
      }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', marginBottom: '16px' }}>Leads por status</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {counts.map(({ status, count }) => {
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={status}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                  <span>{STATUS_LABELS[status]}</span>
                  <span>{count} ({pct}%)</span>
                </div>
                <div style={{ height: '8px', borderRadius: '999px', backgroundColor: '#f1f5f9', overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', backgroundColor: STATUS_COLORS[status], borderRadius: '999px' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
