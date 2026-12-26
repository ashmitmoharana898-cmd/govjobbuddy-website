import React from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Bell, 
  Sun, 
  Moon, 
  Compass, 
  User, 
  Calendar, 
  RefreshCw,
  Bookmark,
  LogIn,
  LogOut,
  Smartphone,
  Mail
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  theme, 
  toggleTheme, 
  unreadCount, 
  savedCount = 0,
  verifiedCount = 22,
  currentUser = null,
  onOpenAuth = () => {},
  onLogout = () => {},
  onOpenNotifications, 
  onOpenProfile,
  onSync, 
  isSyncing,
  profile
}) {
  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backgroundColor: 'var(--surface-main)',
      borderBottom: '1px solid var(--border-light)',
      boxShadow: 'var(--shadow-sm)',
      width: '100%'
    }}>
      {/* Sub-Header Verification Strip */}
      <div style={{
        backgroundColor: 'var(--surface-subtle)',
        borderBottom: '1px solid var(--border-light)',
        padding: '5px 0',
        fontSize: '0.78125rem'
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
            <span style={{
              display: 'inline-block',
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: 'var(--color-success)',
              flexShrink: 0
            }} />
            
            {/* Desktop verbose text */}
            <span className="desktop-only" style={{ fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap' }}>
              Live Research Engine:
            </span>
            <span className="desktop-only" style={{ color: 'var(--text)', opacity: 0.8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {verifiedCount} recruitment drives verified across Central & State portals
            </span>

            {/* Mobile concise text */}
            <span className="mobile-only" style={{ fontWeight: 600, color: 'var(--text)', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
              {verifiedCount} Verified Drives Live
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <button 
              onClick={onSync}
              disabled={isSyncing}
              className="btn-subtle"
              style={{
                fontSize: '0.72rem',
                minHeight: '26px',
                padding: '2px 8px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
              title="Refresh feeds and check official connectivity"
            >
              <RefreshCw size={11} className={isSyncing ? 'animate-spin' : ''} />
              <span>{isSyncing ? 'Syncing...' : 'Refresh'}</span>
            </button>
            <span className="desktop-only" style={{ color: 'var(--text)', opacity: 0.75, fontSize: '0.75rem' }}>
              English & Hindi Priority
            </span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        gap: '12px'
      }}>
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('explore')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', flexShrink: 0 }}
          role="button"
          tabIndex={0}
          aria-label="Go to homepage"
          onKeyDown={(e) => { if (e.key === 'Enter') setActiveTab('explore'); }}
        >
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--cta)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <ShieldCheck size={20} strokeWidth={2.2} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span className="font-heading" style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                GovJob<span style={{ color: 'var(--cta)' }}>Buddy</span>
              </span>
              <span className="badge badge-info desktop-only" style={{ fontSize: '0.625rem', padding: '1px 5px' }}>Research</span>
            </div>
            <p className="desktop-only" style={{ fontSize: '0.6875rem', color: 'var(--text)', opacity: 0.75, margin: 0, fontWeight: 500 }}>
              Your best buddy for government exams
            </p>
          </div>
        </div>

        {/* Primary Navigation Tabs (DESKTOP ONLY - On Mobile, BottomNav provides native touch tabs) */}
        <nav className="desktop-only" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} aria-label="Main Navigation">
          <button 
            type="button"
            onClick={() => setActiveTab('explore')}
            className={`btn ${activeTab === 'explore' ? 'btn-cta' : 'btn-subtle'}`}
            style={{ fontSize: '0.8125rem', minHeight: 38, padding: '0 14px' }}
          >
            <Compass size={16} />
            <span>Discover Jobs</span>
          </button>

          {/* SAVED JOBS TAB (WITH SAVED COUNT BADGE) */}
          <button 
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`btn ${activeTab === 'saved' ? 'btn-cta' : 'btn-subtle'}`}
            style={{ fontSize: '0.8125rem', minHeight: 38, padding: '0 14px', position: 'relative' }}
          >
            <Bookmark size={16} fill={savedCount > 0 ? 'currentColor' : 'none'} />
            <span>Saved Jobs</span>
            {savedCount > 0 && (
              <span style={{
                backgroundColor: activeTab === 'saved' ? '#FFFFFF' : 'var(--cta)',
                color: activeTab === 'saved' ? 'var(--cta)' : '#FFFFFF',
                borderRadius: 'var(--radius-full)',
                padding: '1px 6px',
                fontSize: '0.6875rem',
                fontWeight: 700,
                marginLeft: '3px'
              }}>
                {savedCount}
              </span>
            )}
          </button>

          <button 
            type="button"
            onClick={() => setActiveTab('personalized')}
            className={`btn ${activeTab === 'personalized' ? 'btn-cta' : 'btn-subtle'}`}
            style={{ fontSize: '0.8125rem', minHeight: 38, padding: '0 14px' }}
          >
            <Sparkles size={16} />
            <span>Personalized</span>
          </button>

          <button 
            type="button"
            onClick={() => setActiveTab('exams')}
            className={`btn ${activeTab === 'exams' ? 'btn-cta' : 'btn-subtle'}`}
            style={{ fontSize: '0.8125rem', minHeight: 38, padding: '0 14px' }}
          >
            <Calendar size={16} />
            <span>Exams</span>
          </button>
        </nav>

        {/* Action Controls (Auth, User Profile, Notifications, Theme) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          
          {/* USER AUTHENTICATION / LOGIN */}
          {currentUser && currentUser.isLoggedIn ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <div 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  backgroundColor: 'var(--surface-subtle)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: '4px 8px',
                  fontSize: '0.78125rem',
                  fontWeight: 600,
                  color: 'var(--text)'
                }}
                title={`Logged in as ${currentUser.name}`}
              >
                {currentUser.authMethod === 'phone' ? (
                  <Smartphone size={13} color="var(--cta)" />
                ) : (
                  <Mail size={13} color="var(--cta)" />
                )}
                <span className="desktop-only">{currentUser.name}</span>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="btn-icon"
                style={{ width: 34, height: 34, color: 'var(--color-error)' }}
                aria-label="Sign Out"
                title="Sign Out"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="btn btn-cta"
              style={{
                minHeight: 36,
                padding: '0 10px',
                fontSize: '0.78125rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
              title="Sign in with Mobile or Gmail"
            >
              <LogIn size={14} />
              <span>Login</span>
            </button>
          )}

          {/* USER PROFILE BUTTON */}
          <button
            onClick={onOpenProfile}
            className="btn btn-outline"
            style={{
              minHeight: 36,
              padding: '0 10px',
              fontSize: '0.78125rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}
            aria-label="Open User Profile"
            title="Set profile details & discover matching opportunities"
          >
            <User size={15} />
            <span className="desktop-only">Profile</span>
            {profile?.category && (
              <span className="badge badge-neutral" style={{ fontSize: '0.625rem', padding: '1px 5px' }}>
                {profile.category}
              </span>
            )}
          </button>

          {/* Notification Radar Bell */}
          <button 
            onClick={onOpenNotifications}
            className="btn-icon"
            style={{ width: 36, height: 36, position: 'relative' }}
            aria-label={`View Notifications (${unreadCount} unread)`}
            title="View Deadlines & Verified Alerts"
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute',
                top: 2,
                right: 2,
                backgroundColor: 'var(--color-error)',
                color: '#FFFFFF',
                fontSize: '0.625rem',
                fontWeight: 700,
                minWidth: 15,
                height: 15,
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 2px'
              }}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme}
            className="btn-icon"
            style={{ width: 36, height: 36 }}
            aria-label="Toggle Color Theme"
            title="Toggle Light / Dark Mode"
          >
            {theme === 'dark' ? <Sun size={17} color="#F59E0B" /> : <Moon size={17} color="#0369A1" />}
          </button>
        </div>
      </div>
    </header>
  );
}
