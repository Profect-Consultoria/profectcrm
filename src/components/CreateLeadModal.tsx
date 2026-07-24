import React, { useState, useEffect } from 'react';
import {
  X,
  UserPlus,
  Save,
  Search,
  Loader2,
  MapPin,
  Phone,
  Globe,
  MessageCircle,
  ExternalLink,
  Star,
  AlertCircle
} from 'lucide-react';
import { BusinessSearchResult, ContactFilters, DEFAULT_CONTACT_FILTERS, Lead, LeadStatus, STATUS_LABELS } from '../types';

interface CreateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveLead: (leadData: Partial<Lead>) => void;
  onAddLeads: (leadsData: Partial<Lead>[]) => void;
  initialStatus?: LeadStatus;
  leadToEdit?: Lead | null;
}

const SEGMENT_SUGGESTIONS = [
  'Restaurantes',
  'Academias',
  'Salões de beleza',
  'Clínicas odontológicas',
  'Escritórios de advocacia',
  'Petshops',
  'Barbearias',
  'Imobiliárias',
  'Contabilidades',
  'Oficinas mecânicas',
  'Clínicas de estética',
  'Pizzarias'
];

export const CreateLeadModal: React.FC<CreateLeadModalProps> = ({
  isOpen,
  onClose,
  onSaveLead,
  onAddLeads,
  initialStatus = 'new',
  leadToEdit
}) => {
  const [activeTab, setActiveTab] = useState<'manual' | 'auto'>('manual');

  // Aba manual
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<LeadStatus>(initialStatus);
  const [notes, setNotes] = useState('');

  // Aba de busca automática
  const [segment, setSegment] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [cities, setCities] = useState<string[]>([]);
  const [contactFilters, setContactFilters] = useState<ContactFilters>(DEFAULT_CONTACT_FILTERS);
  const [results, setResults] = useState<BusinessSearchResult[]>([]);
  const [selectedPlaceIds, setSelectedPlaceIds] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (leadToEdit) {
      setActiveTab('manual');
      setName(leadToEdit.name);
      setLocation(leadToEdit.location);
      setPhone(leadToEdit.phone);
      setEmail(leadToEdit.email);
      setStatus(leadToEdit.status);
      setNotes(leadToEdit.notes || '');
    } else {
      setName('');
      setLocation('Pembroke Pines');
      setPhone('');
      setEmail('');
      setStatus(initialStatus);
      setNotes('');
    }

    if (isOpen) {
      setActiveTab('manual');
      setSegment('');
      setCityInput('');
      setCities([]);
      setContactFilters(DEFAULT_CONTACT_FILTERS);
      setResults([]);
      setSelectedPlaceIds([]);
      setSearchError(null);
      setHasSearched(false);
      setIsSearching(false);
    }
  }, [leadToEdit, initialStatus, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    onSaveLead({
      id: leadToEdit?.id,
      name,
      location: location || 'Pembroke Pines',
      phone: phone || '(555) 000-0000',
      email,
      status,
      notes,
      avatar: leadToEdit?.avatar || `https://images.unsplash.com/photo-${1500648767791 + Math.floor(Math.random() * 1000)}?w=150&auto=format&fit=crop&q=80`
    });

    onClose();
  };

  const addCity = () => {
    const trimmed = cityInput.trim();
    if (!trimmed) return;
    if (!cities.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setCities([...cities, trimmed]);
    }
    setCityInput('');
  };

  const removeCity = (city: string) => {
    setCities(cities.filter((c) => c !== city));
  };

  const handleCityKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addCity();
    }
  };

  const toggleSelectResult = (placeId: string) => {
    setSelectedPlaceIds((prev) =>
      prev.includes(placeId) ? prev.filter((id) => id !== placeId) : [...prev, placeId]
    );
  };

  const toggleSelectAllResults = () => {
    if (selectedPlaceIds.length === results.length) {
      setSelectedPlaceIds([]);
    } else {
      setSelectedPlaceIds(results.map((r) => r.placeId));
    }
  };

  const handleSearch = async () => {
    if (!segment.trim() || cities.length === 0) return;
    setIsSearching(true);
    setSearchError(null);
    try {
      const res = await fetch('/api/leads/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ segment, cities, contactFilters })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Não foi possível concluir a busca.');
      }
      setResults(data.results || []);
      setSelectedPlaceIds((data.results || []).map((r: BusinessSearchResult) => r.placeId));
      setHasSearched(true);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Erro inesperado ao buscar empresas.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddSelected = () => {
    const selectedResults = results.filter((r) => selectedPlaceIds.includes(r.placeId));
    if (selectedResults.length === 0) return;

    const leadsData: Partial<Lead>[] = selectedResults.map((r) => ({
      name: r.name,
      location: r.city,
      phone: r.phone || '',
      email: '',
      status,
      notes: `Importado via busca automática (Google Places) — segmento: ${r.segment}`,
      website: r.website || undefined,
      whatsapp: r.whatsapp || undefined,
      googleMapsUrl: r.googleMapsUrl || undefined,
      placeId: r.placeId
    }));

    onAddLeads(leadsData);
    onClose();
  };

  return (
    <div className="backdrop-glass" onClick={onClose} style={{
      position: 'fixed',
      inset: 0,
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="animate-modal" onClick={(e) => e.stopPropagation()} style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        width: '100%',
        maxWidth: activeTab === 'auto' ? '620px' : '520px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
        overflow: 'hidden',
        border: '1px solid #e2e8f0',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Modal Header */}
        <div style={{
          backgroundColor: '#f8fafc',
          padding: '16px 20px',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: '#e0f2fe',
              color: '#0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {activeTab === 'auto' ? <Search size={18} /> : <UserPlus size={18} />}
            </div>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
              {leadToEdit ? 'Editar detalhes do lead' : activeTab === 'auto' ? 'Busca automática de empresas' : 'Criar novo lead'}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Switcher (somente ao criar, não ao editar) */}
        {!leadToEdit && (
          <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', backgroundColor: '#ffffff', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => setActiveTab('manual')}
              style={{
                flex: 1,
                padding: '12px',
                fontSize: '13px',
                fontWeight: activeTab === 'manual' ? 700 : 500,
                color: activeTab === 'manual' ? '#6d1af2' : '#64748b',
                borderBottom: activeTab === 'manual' ? '2px solid #6d1af2' : 'none',
                background: 'none',
                borderTop: 'none',
                borderLeft: 'none',
                borderRight: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <UserPlus size={14} /> Manual
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('auto')}
              style={{
                flex: 1,
                padding: '12px',
                fontSize: '13px',
                fontWeight: activeTab === 'auto' ? 700 : 500,
                color: activeTab === 'auto' ? '#6d1af2' : '#64748b',
                borderBottom: activeTab === 'auto' ? '2px solid #6d1af2' : 'none',
                background: 'none',
                borderTop: 'none',
                borderLeft: 'none',
                borderRight: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <Search size={14} /> Busca automática
            </button>
          </div>
        )}

        {activeTab === 'manual' ? (
          <form onSubmit={handleSubmit} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                Nome completo *
              </label>
              <input
                type="text"
                required
                placeholder="ex: Albert Flores"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  Endereço de e-mail *
                </label>
                <input
                  type="email"
                  required
                  placeholder="email@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  Telefone
                </label>
                <input
                  type="text"
                  placeholder="(217) 555-0113"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  Localização / Cidade
                </label>
                <input
                  type="text"
                  placeholder="Pembroke Pines"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  Status do funil
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as LeadStatus)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    outline: 'none',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <option value="new">{STATUS_LABELS.new}</option>
                  <option value="qualified">{STATUS_LABELS.qualified}</option>
                  <option value="meeting_scheduled">{STATUS_LABELS.meeting_scheduled}</option>
                  <option value="pending">{STATUS_LABELS.pending}</option>
                  <option value="rejected">{STATUS_LABELS.rejected}</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                Notas do lead
              </label>
              <textarea
                rows={3}
                placeholder="Adicione informações importantes sobre interesses ou histórico do lead..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                  outline: 'none',
                  resize: 'none'
                }}
              />
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: '1px solid #d0d5dd',
                  backgroundColor: '#ffffff',
                  color: '#344054',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{
                  padding: '8px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#6d1af2',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Save size={15} /> Salvar lead
              </button>
            </div>
          </form>
        ) : (
          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto' }}>
            <p style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.5 }}>
              Escolha um segmento de empresa e uma ou mais cidades. A plataforma busca no Google
              empresas públicas e traz os dados disponíveis: telefone, site, link do WhatsApp e do
              Google Meu Negócio. Depois é só selecionar quais adicionar como leads.
            </p>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                Segmento de empresa *
              </label>
              <input
                type="text"
                list="segment-suggestions"
                placeholder="ex: Restaurantes, Academias, Salões de beleza..."
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
              <datalist id="segment-suggestions">
                {SEGMENT_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                Cidades *
              </label>
              <input
                type="text"
                placeholder="Digite uma cidade e pressione Enter"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                onKeyDown={handleCityKeyDown}
                onBlur={addCity}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
              {cities.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                  {cities.map((city) => (
                    <span
                      key={city}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        backgroundColor: '#f0f9ff',
                        border: '1px solid #bae6fd',
                        color: '#0284c7',
                        borderRadius: '999px',
                        padding: '4px 10px',
                        fontSize: '12px',
                        fontWeight: 600
                      }}
                    >
                      {city}
                      <button
                        type="button"
                        onClick={() => removeCity(city)}
                        style={{ background: 'none', border: 'none', color: '#0284c7', cursor: 'pointer', padding: 0, display: 'flex' }}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                Filtrar por informações de contato
              </label>
              <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px', lineHeight: 1.4 }}>
                Marcado = a empresa <strong>deve ter</strong> essa informação. Desmarcado = a empresa <strong>não deve ter</strong>.
                Ex: marque Telefone e deixe Site desmarcado para achar quem tem telefone mas não tem site.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={contactFilters.phone}
                    onChange={(e) => setContactFilters({ ...contactFilters, phone: e.target.checked })}
                    style={{ cursor: 'pointer', accentColor: '#6d1af2' }}
                  />
                  Telefone
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={contactFilters.whatsapp}
                    onChange={(e) => setContactFilters({ ...contactFilters, whatsapp: e.target.checked })}
                    style={{ cursor: 'pointer', accentColor: '#6d1af2' }}
                  />
                  WhatsApp
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={contactFilters.website}
                    onChange={(e) => setContactFilters({ ...contactFilters, website: e.target.checked })}
                    style={{ cursor: 'pointer', accentColor: '#6d1af2' }}
                  />
                  Site
                </label>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSearch}
              disabled={!segment.trim() || cities.length === 0 || isSearching}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '10px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: !segment.trim() || cities.length === 0 || isSearching ? '#c4b5fd' : '#6d1af2',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 600,
                cursor: !segment.trim() || cities.length === 0 || isSearching ? 'not-allowed' : 'pointer'
              }}
            >
              {isSearching ? (
                <>
                  <Loader2 size={15} className="spin" /> Buscando empresas...
                </>
              ) : (
                <>
                  <Search size={15} /> Buscar empresas
                </>
              )}
            </button>

            {searchError && (
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                borderRadius: '8px',
                padding: '10px 12px',
                fontSize: '12px',
                lineHeight: 1.5
              }}>
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{searchError}</span>
              </div>
            )}

            {hasSearched && !isSearching && !searchError && (
              results.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px', color: '#94a3b8', fontSize: '13px' }}>
                  Nenhuma empresa encontrada para esse segmento e cidade(s).
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 600, color: '#475569', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={selectedPlaceIds.length === results.length && results.length > 0}
                        onChange={toggleSelectAllResults}
                        style={{ cursor: 'pointer', accentColor: '#6d1af2' }}
                      />
                      Selecionar todos
                    </label>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>
                      {selectedPlaceIds.length} de {results.length} selecionados
                    </span>
                  </div>

                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    maxHeight: '280px',
                    overflowY: 'auto',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '8px'
                  }}>
                    {results.map((r) => {
                      const isSelected = selectedPlaceIds.includes(r.placeId);
                      return (
                        <label
                          key={r.placeId}
                          style={{
                            display: 'flex',
                            gap: '10px',
                            padding: '10px',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            backgroundColor: isSelected ? '#f5f0ff' : '#ffffff',
                            cursor: 'pointer'
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectResult(r.placeId)}
                            style={{ cursor: 'pointer', accentColor: '#6d1af2', marginTop: '2px' }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{r.name}</span>
                              {r.rating != null && (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: '#b45309', flexShrink: 0 }}>
                                  <Star size={11} fill="#f59e0b" style={{ color: '#f59e0b' }} /> {r.rating} ({r.userRatingsTotal || 0})
                                </span>
                              )}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                              <MapPin size={12} /> {r.address}
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '6px', fontSize: '12px' }}>
                              {r.phone && (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#475569' }}>
                                  <Phone size={12} /> {r.phone}
                                </span>
                              )}
                              {r.whatsapp && (
                                <a
                                  href={r.whatsapp}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#16a34a', textDecoration: 'none' }}
                                >
                                  <MessageCircle size={12} /> WhatsApp
                                </a>
                              )}
                              {r.website && (
                                <a
                                  href={r.website}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#0284c7', textDecoration: 'none' }}
                                >
                                  <Globe size={12} /> Site
                                </a>
                              )}
                              {r.googleMapsUrl && (
                                <a
                                  href={r.googleMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748b', textDecoration: 'none' }}
                                >
                                  <ExternalLink size={12} /> Google Maps
                                </a>
                              )}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  <p style={{ fontSize: '11px', color: '#94a3b8', lineHeight: 1.4 }}>
                    Dados obtidos publicamente via Google Places API. O link de WhatsApp é apenas uma
                    inferência a partir do telefone comercial informado no Google e pode não corresponder
                    a um número real de WhatsApp. O e-mail não é fornecido pelo Google — você pode
                    preenchê-lo depois em cada lead.
                  </p>
                </>
              )
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: '1px solid #d0d5dd',
                  backgroundColor: '#ffffff',
                  color: '#344054',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleAddSelected}
                disabled={selectedPlaceIds.length === 0}
                style={{
                  padding: '8px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: selectedPlaceIds.length === 0 ? '#c4b5fd' : '#6d1af2',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: selectedPlaceIds.length === 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Save size={15} /> Adicionar {selectedPlaceIds.length > 0 ? `${selectedPlaceIds.length} ` : ''}leads selecionados
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
