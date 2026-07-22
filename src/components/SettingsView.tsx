import React, { useEffect, useState } from 'react';
import { Settings, Save, AlertTriangle } from 'lucide-react';
import { Pipeline } from '../types';

interface SettingsViewProps {
  activePipeline: Pipeline | undefined;
  onRenamePipeline: (id: string, name: string) => void;
  onResetAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ activePipeline, onRenamePipeline, onResetAllData }) => {
  const [name, setName] = useState(activePipeline?.name || '');

  useEffect(() => {
    setName(activePipeline?.name || '');
  }, [activePipeline]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePipeline || !name.trim()) return;
    onRenamePipeline(activePipeline.id, name.trim());
  };

  return (
    <div style={{ padding: '20px 24px 24px 24px', width: '100%', maxWidth: '640px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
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
          <Settings size={18} />
        </div>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>Configurações do CRM</h1>
      </div>

      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #eaecf0',
        boxShadow: 'var(--shadow-sm)',
        padding: '20px',
        marginBottom: '16px'
      }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>Nome do CRM ativo</div>
        <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '14px' }}>
          Renomeia a área de trabalho selecionada no menu lateral.
        </p>
        <form onSubmit={handleSave} style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ flex: 1, padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
          />
          <button
            type="submit"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#6d1af2', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
          >
            <Save size={14} /> Salvar
          </button>
        </form>
      </div>

      <div style={{
        backgroundColor: '#fef2f2',
        borderRadius: '12px',
        border: '1px solid #fecaca',
        padding: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, color: '#b91c1c', marginBottom: '4px' }}>
          <AlertTriangle size={15} /> Zona de risco
        </div>
        <p style={{ fontSize: '12px', color: '#7f1d1d', marginBottom: '14px' }}>
          Apaga todos os leads, CRMs, reuniões e notificações salvos localmente neste navegador e recarrega os dados de exemplo. Essa ação não pode ser desfeita.
        </p>
        <button
          onClick={onResetAllData}
          style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #fca5a5', backgroundColor: '#ffffff', color: '#dc2626', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
        >
          Limpar todos os dados
        </button>
      </div>
    </div>
  );
};
