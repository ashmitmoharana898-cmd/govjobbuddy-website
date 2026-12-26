import React, { useState, useEffect } from 'react';
import {
  X,
  Bell,
  Check,
  RefreshCw,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';

export default function NotificationDrawer({
  isOpen,
  onClose,
  notifications = [],
  error = null,
  onRetry = () => {},
  onMarkRead,
  onSync,
  isSyncing,
  onSelectOpportunity,
}) {
  const [filterType, setFilterType] = useState('All');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = filterType === 'All' 
    ? notifications 
    : notifications.filter(n => n.alert_type === filterType);

  return (
    <>
      {/* Backdrop */}
      <div 
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 115
        }}
      />

      {/* Drawer */}
      <div className="drawer" role="dialog" aria-modal="true" aria-label="Notifications Drawer">
        {/* Drawer Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--surface-main)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-info-bg)',
              color: 'var(--cta)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Bell size={18} />
            </div>
            <div>
              <h3 className="font-heading" style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>
                Alerts & Deadline Radar
              </h3>
              <p style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.7, margin: 0 }}>
                Verified recruitment changes
              </p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="btn-icon" 
            style={{ width: 34, height: 34 }}
            aria-label="Close notifications drawer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Sync Action & Info */}
        <div style={{
          padding: '10px 16px',
          background: 'var(--surface-subtle)',
          borderBottom: '1px solid var(--border-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px'
        }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text)', opacity: 0.8 }}>
            Continuous monitoring across 14+ portals
          </div>

          <button 
            onClick={onSync}
            disabled={isSyncing}
            className="btn btn-cta"
            style={{ fontSize: '0.75rem', minHeight: '30px', padding: '0 10px', gap: '5px' }}
          >
            <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
            <span>{isSyncing ? 'Auditing...' : 'Run Sync'}</span>
          </button>
        </div>

        {/* Filter Pills */}
        <div style={{
          display: 'flex',
          gap: '6px',
          padding: '10px 16px',
          borderBottom: '1px solid var(--border-light)',
          background: 'var(--surface-main)',
          overflowX: 'auto'
        }}>
          {['All', 'Deadline', 'Hidden Gem', 'Verification'].map(t => {
            const isSelected = filterType === t;
            return (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                style={{
                  background: isSelected ? 'var(--cta)' : 'var(--surface-subtle)',
                  color: isSelected ? '#FFFFFF' : 'var(--text)',
                  border: `1px solid ${isSelected ? 'var(--cta)' : 'var(--border-light)'}`,
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap'
                }}
              >
                {t}
              </button>
            );
          })}
        </div>

        {/* Notifications List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {error ? (
            <div style={{ textAlign: 'center', padding: '32px 16px' }}>
              <AlertCircle size={32} color="var(--color-error)" style={{ margin: '0 auto 8px' }} />
              <p style={{ color: 'var(--color-error)', fontSize: '0.84375rem', marginBottom: '12px' }}>{error}</p>
              <button onClick={onRetry} className="btn btn-cta" style={{ minHeight: 36, fontSize: '0.8125rem' }}>
                <RefreshCw size={13} /> Retry
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text)', opacity: 0.7, fontSize: '0.875rem' }}>
              No notifications in this category.
            </div>
          ) : (
            filtered.map(notif => (
              <div 
                key={notif.id}
                className="clean-card"
                style={{
                  padding: '12px 14px',
                  borderLeft: notif.priority === 'Urgent' 
                    ? '4px solid var(--color-error)' 
                    : notif.alert_type === 'Hidden Gem' 
                    ? '4px solid #D97706' 
                    : '4px solid var(--color-success)',
                  opacity: notif.is_read ? 0.75 : 1
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--primary)', lineHeight: 1.35 }}>
                    {notif.title}
                  </div>
                  {!notif.is_read && (
                    <button 
                      onClick={() => onMarkRead(notif.id)}
                      className="btn-icon"
                      style={{ width: 28, height: 28, color: 'var(--color-success)', border: 'none' }}
                      title="Mark as read"
                    >
                      <Check size={16} />
                    </button>
                  )}
                </div>

                <p style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.85, marginTop: '6px', lineHeight: 1.45 }}>
                  {notif.message}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '0.72rem', color: 'var(--text)', opacity: 0.65 }}>
                  <span>{new Date(notif.created_at).toLocaleDateString()}</span>
                  {notif.opportunity_id && (
                    <button 
                      onClick={() => {
                        onClose();
                        onSelectOpportunity({ id: notif.opportunity_id });
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--cta)',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px',
                        fontSize: '0.75rem'
                      }}
                    >
                      View Opportunity <ExternalLink size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
