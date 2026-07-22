import React, { useRef, useState } from 'react';
import { BrandLogo } from './BrandLogo';
import {
  Plus,
  Bell,
  ChevronDown,
  Search,
  LogOut,
  UserCog
} from 'lucide-react';
import { AppNotification, UserProfile } from '../types';
import { useClickOutside } from '../hooks/useClickOutside';

interface HeaderProps {
  onOpenCreateLead: () => void;
  onSearchChange: (query: string) => void;
  notifications: AppNotification[];
  onOpenNotifications: () => void;
  onSignOut: () => void;
  profile: UserProfile;
  onOpenProfileSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenCreateLead, onSearchChange, notifications, onOpenNotifications, onSignOut, profile, onOpenProfileSettings }) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const unreadCount = notifications.filter((n) => !n.read).length;

  const quickAddRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useClickOutside(quickAddRef, () => setShowQuickAdd(false), showQuickAdd);
  useClickOutside(notificationRef, () => setShowNotificationMenu(false), showNotificationMenu);
  useClickOutside(profileRef, () => setShowProfileMenu(false), showProfileMenu);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
    onSearchChange(e.target.value);
  };

  return (
    <header style={{
      height: '56px',
      backgroundColor: 'var(--header-bg)',
      color: 'var(--header-text)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 20px',
      zIndex: 40,
      position: 'relative',
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
    }}>
      {/* Brand Logo & Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <BrandLogo size={28} />
        <span style={{
          fontSize: '18px',
          fontWeight: 700,
          letterSpacing: '-0.3px',
          color: '#ffffff'
        }}>
          Profect CRM
        </span>
      </div>

      {/* Global Search & Quick Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Search Bar Input */}
        <div style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center'
        }}>
          <Search size={15} style={{
            position: 'absolute',
            left: '12px',
            color: '#94a3b8'
          }} />
          <input
            type="text"
            placeholder="Buscar leads, e-mails, cidades..."
            value={searchValue}
            onChange={handleSearch}
            style={{
              height: '34px',
              width: '220px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '999px',
              paddingLeft: '34px',
              paddingRight: '12px',
              color: '#ffffff',
              fontSize: '13px',
              outline: 'none',
              transition: 'all 0.2s ease'
            }}
            onFocus={(e) => {
              e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
              e.target.style.width = '280px';
            }}
            onBlur={(e) => {
              if (!searchValue) {
                e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                e.target.style.width = '220px';
              }
            }}
          />
        </div>

        {/* Plus Button */}
        <div ref={quickAddRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setShowQuickAdd(!showQuickAdd)}
            title="Adição rápida"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: '#6d1af2',
              border: 'none',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'transform 0.15s ease, background-color 0.15s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <Plus size={18} strokeWidth={2.5} />
          </button>

          {showQuickAdd && (
            <div className="animate-fade-in" style={{
              position: 'absolute',
              top: '40px',
              right: 0,
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              width: '180px',
              padding: '6px 0',
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              zIndex: 50
            }}>
              <div 
                onClick={() => { setShowQuickAdd(false); onOpenCreateLead(); }}
                style={{ padding: '8px 14px', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#334155'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <Plus size={14} /> Novo lead
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div style={{ height: '20px', width: '1px', backgroundColor: 'rgba(255,255,255,0.2)' }} />

        {/* Bell Icon with Badge */}
        <div ref={notificationRef} style={{ position: 'relative' }}>
          <button
            title="Notificações"
            onClick={() => {
              const next = !showNotificationMenu;
              setShowNotificationMenu(next);
              if (next) onOpenNotifications();
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '2px',
                right: '2px',
                minWidth: '14px',
                height: '14px',
                borderRadius: '999px',
                backgroundColor: '#38bdf8',
                color: '#0b1a2d',
                fontSize: '9px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 3px'
              }}>
                {unreadCount}
              </span>
            )}
          </button>

          {showNotificationMenu && (
            <div className="animate-fade-in" style={{
              position: 'absolute',
              top: '40px',
              right: 0,
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              width: '280px',
              maxHeight: '320px',
              overflowY: 'auto',
              padding: '12px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              zIndex: 50
            }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#f8fafc', marginBottom: '8px' }}>Notificações</div>
              {notifications.length === 0 ? (
                <div style={{ fontSize: '12px', color: '#64748b', padding: '10px 0', textAlign: 'center' }}>
                  Nenhuma notificação ainda
                </div>
              ) : (
                notifications.slice(0, 12).map((n) => (
                  <div key={n.id} style={{ fontSize: '12px', color: '#94a3b8', padding: '8px 0', borderBottom: '1px solid #334155' }}>
                    {n.message}
                    <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                      {new Date(n.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Divider */}
        <div style={{ height: '20px', width: '1px', backgroundColor: 'rgba(255,255,255,0.2)' }} />

        {/* User Profile */}
        <div ref={profileRef} style={{ position: 'relative' }}>
          <div 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: '8px',
              transition: 'background-color 0.15s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.08)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <div style={{ position: 'relative', flexShrink: 0 }}>
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '1.5px solid #6d1af2'
                  }}
                />
              ) : (
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#6d1af2',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 700,
                  border: '1.5px solid #6d1af2'
                }}>
                  {profile.name.trim().slice(0, 2).toUpperCase() || 'U'}
                </div>
              )}
              <span style={{
                position: 'absolute',
                bottom: '-1px',
                right: '-1px',
                width: '9px',
                height: '9px',
                borderRadius: '50%',
                backgroundColor: profile.status === 'online' ? '#22c55e' : '#94a3b8',
                border: '1.5px solid var(--header-bg)'
              }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff', lineHeight: 1.2 }}>
                {profile.name}
              </span>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                {profile.status === 'online' ? 'On-line' : 'Off-line'}
              </span>
            </div>
            <ChevronDown size={14} style={{ color: '#94a3b8', marginLeft: '2px' }} />
          </div>

          {showProfileMenu && (
            <div className="animate-fade-in" style={{
              position: 'absolute',
              top: '44px',
              right: 0,
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              width: '190px',
              padding: '6px 0',
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              zIndex: 50
            }}>
              <div
                onClick={() => { setShowProfileMenu(false); onOpenProfileSettings(); }}
                style={{ padding: '8px 14px', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#334155'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <UserCog size={14} /> Configurações de perfil
              </div>
              <div style={{ height: '1px', backgroundColor: '#334155', margin: '4px 0' }} />
              <div
                onClick={() => { setShowProfileMenu(false); onSignOut(); }}
                style={{ padding: '8px 14px', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#334155'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <LogOut size={14} /> Sair e limpar dados locais
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
