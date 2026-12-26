import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import SearchAndFilter from './components/SearchAndFilter';
import OpportunityCard from './components/OpportunityCard';
import OpportunityDetail from './components/OpportunityDetail';
import PreparationCockpit from './components/PreparationCockpit';
import PersonalizedHub from './components/PersonalizedHub';
import UpcomingExamsView from './components/UpcomingExamsView';
import NotificationDrawer from './components/NotificationDrawer';
import UserProfileModal from './components/UserProfileModal';
import SavedJobsSection from './components/SavedJobsSection';
import AuthModal from './components/AuthModal';
import BottomNav from './components/BottomNav';
import {
  fetchOpportunities,
  fetchNotifications,
  markNotificationRead,
  triggerVerificationSync,
  fetchMe,
  saveUserProfile,
  toggleUserBookmark,
  getApiConnectionState,
  subscribeApiConnection,
  resetCircuitAndRetry,
} from './services/api';
import {
  ShieldCheck,
  Compass,
  AlertCircle,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  X,
} from 'lucide-react';

const DEFAULT_PROFILE = {
  age: 26,
  category: 'OBC',
  education_level: 'Graduate',
  degree: 'B.Tech / B.E.',
  home_state: 'Delhi',
  willing_to_relocate: true,
};

const DEFAULT_FILTERS = {
  q: '',
  government_level: undefined,
  category_tier: undefined,
  education_level: undefined,
  state: undefined,
  is_hidden_gem: undefined,
  language: undefined,
  status: undefined,
  deadline_within: undefined,
  sector: undefined,
  recurrence_cycle: undefined,
  sort_by: 'deadline',
};

function safeStorageGet(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing restrictions
  }
}

function safeStorageRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage restrictions
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('explore'); // explore, saved, personalized, exams
  const [viewMode, setViewMode] = useState('grid'); // 'grid' (default) or 'list'
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('govjob_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const [opportunities, setOpportunities] = useState([]);
  const [allOpportunities, setAllOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connectionState, setConnectionState] = useState(() => getApiConnectionState());
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null);

  // Authentication State (Phone Number OTP / Gmail)
  const [currentUser, setCurrentUser] = useState(() => safeStorageGet('govjob_auth_session', null));
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // User Profile state
  const [profile, setProfile] = useState(() => safeStorageGet('govjob_user_profile', DEFAULT_PROFILE));
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Comprehensive Search & Criteria Filters
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Modals & Drawers
  const [selectedOpportunityId, setSelectedOpportunityId] = useState(null);
  const [prepOpportunity, setPrepOpportunity] = useState(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsError, setNotificationsError] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Bookmarks saved in LocalStorage
  const [bookmarkedIds, setBookmarkedIds] = useState(() => safeStorageGet('govjob_bookmarks', {}));

  // Subscribe to API connection mode (live vs fallback archive)
  useEffect(() => {
    return subscribeApiConnection((nextState) => {
      setConnectionState(nextState);
      if (nextState.mode === 'live') {
        setBannerDismissed(false);
      }
    });
  }, []);

  // Theme synchronization with document element
  useEffect(() => {
    document.body.className = `theme-${theme}`;
    try {
      localStorage.setItem('govjob_theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Load unfiltered catalog once for Saved Jobs, Upcoming Exams, and Hero counters
  const loadAllOpportunities = useCallback(async () => {
    try {
      const data = await fetchOpportunities({ sort_by: 'deadline' });
      if (Array.isArray(data)) {
        setAllOpportunities(data);
      }
    } catch (err) {
      console.warn('Failed to load full opportunity catalog:', err);
    }
  }, []);

  // Load filtered opportunities with AbortController to prevent stale race conditions
  const loadOpportunities = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOpportunities(filters, { signal });
      if (!signal?.aborted) {
        const list = Array.isArray(data) ? data : [];
        setOpportunities(list);
        const isDefault = Object.entries(filters).every(([k, v]) =>
          k === 'sort_by' ? v === 'deadline' : !v
        );
        if (isDefault) {
          setAllOpportunities(list);
        }
      }
    } catch (err) {
      if (err?.name === 'AbortError' && !err.isNetworkError) return;
      if (!signal?.aborted) {
        setError(err?.message || 'Unable to load opportunities');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [filters]);

  const loadNotifications = useCallback(async () => {
    setNotificationsError(null);
    try {
      const data = await fetchNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      setNotificationsError(err?.message || 'Failed to load alerts');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadOpportunities(controller.signal);
    return () => controller.abort();
  }, [loadOpportunities]);

  useEffect(() => {
    loadAllOpportunities();
    loadNotifications();
  }, [loadAllOpportunities, loadNotifications]);

  // Hydrate authenticated user state if token exists
  useEffect(() => {
    let active = true;
    fetchMe()
      .then((me) => {
        if (!active || !me) return;
        setCurrentUser(me);
        safeStorageSet('govjob_auth_session', me);
        if (me.profile) {
          setProfile((prev) => ({ ...prev, ...me.profile }));
          safeStorageSet('govjob_user_profile', { ...DEFAULT_PROFILE, ...me.profile });
        }
        if (Array.isArray(me.bookmarks) && me.bookmarks.length > 0) {
          setBookmarkedIds((prev) => {
            const merged = { ...prev };
            me.bookmarks.forEach((id) => {
              merged[id] = true;
            });
            safeStorageSet('govjob_bookmarks', merged);
            return merged;
          });
        }
      })
      .catch((err) => {
        if (err?.status === 401) {
          safeStorageRemove('govjob_auth_token');
          safeStorageRemove('govjob_auth_session');
          if (active) setCurrentUser(null);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleBookmark = (id) => {
    setBookmarkedIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      safeStorageSet('govjob_bookmarks', next);
      return next;
    });

    if (currentUser?.isLoggedIn) {
      toggleUserBookmark(id).catch((err) => {
        console.warn('Background bookmark sync failed:', err?.message);
      });
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch (err) {
      setStatusNotice({ type: 'error', message: `Could not mark notification as read: ${err.message}` });
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    setStatusNotice(null);
    try {
      const res = await triggerVerificationSync();
      await Promise.all([loadOpportunities(), loadAllOpportunities(), loadNotifications()]);
      setStatusNotice({
        type: 'success',
        message: `Verification audit completed (${res?.synced_records || allOpportunities.length} drives checked).`,
      });
    } catch (err) {
      setStatusNotice({ type: 'error', message: `Verification sync failed: ${err.message}` });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleReconnectLive = async () => {
    resetCircuitAndRetry();
    setBannerDismissed(false);
    await Promise.all([loadOpportunities(), loadAllOpportunities(), loadNotifications()]);
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    safeStorageSet('govjob_auth_session', user);
    if (user?.profile) {
      const mergedProfile = { ...DEFAULT_PROFILE, ...user.profile };
      setProfile(mergedProfile);
      safeStorageSet('govjob_user_profile', mergedProfile);
    }
    if (Array.isArray(user?.bookmarks) && user.bookmarks.length > 0) {
      setBookmarkedIds((prev) => {
        const merged = { ...prev };
        user.bookmarks.forEach((id) => {
          merged[id] = true;
        });
        safeStorageSet('govjob_bookmarks', merged);
        return merged;
      });
    }
    setStatusNotice({
      type: 'success',
      message: `Signed in as ${user.name}${user.isOfflineSession ? ' (Local Session)' : ''}.`,
    });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    safeStorageRemove('govjob_auth_session');
    safeStorageRemove('govjob_auth_token');
    setStatusNotice({ type: 'success', message: 'Signed out successfully.' });
  };

  const handleSaveProfile = (newProfile) => {
    setProfile(newProfile);
    safeStorageSet('govjob_user_profile', newProfile);
    if (currentUser?.isLoggedIn) {
      saveUserProfile(newProfile).catch((err) => {
        console.warn('Background profile sync failed:', err?.message);
      });
    }
  };

  const handleNavigateToPersonalized = (newProfile) => {
    if (newProfile) {
      handleSaveProfile(newProfile);
    }
    setActiveTab('personalized');
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const catalog = allOpportunities.length > 0 ? allOpportunities : opportunities;
  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const savedCount = Object.values(bookmarkedIds).filter(Boolean).length;
  const totalVacancies = catalog.reduce((acc, curr) => acc + (curr.vacancies_count || 0), 0);
  const hiddenGemsCount = catalog.filter((o) => o.is_hidden_gem).length;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-app)' }}>
      {/* Navigation Bar with User Profile and Phone/Gmail Login on the Top Right */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        toggleTheme={toggleTheme}
        unreadCount={unreadCount}
        savedCount={savedCount}
        verifiedCount={catalog.length || 22}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        profile={profile}
        onSync={handleSync}
        isSyncing={isSyncing}
      />

      {/* Main Container */}
      <main className="container app-main-content" style={{ flex: 1, padding: 'var(--space-2) 0', width: '100%' }}>
        {/* Fallback / Archive Resilience Status Banner */}
        {connectionState.mode === 'fallback' && !bannerDismissed && (
          <div
            role="status"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              backgroundColor: 'var(--color-info-bg)',
              color: 'var(--color-info-text)',
              border: '1px solid var(--color-info-border)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              marginBottom: 'var(--space-2)',
              fontSize: '0.8125rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 260px' }}>
              <WifiOff size={16} style={{ flexShrink: 0 }} />
              <span>
                <strong>Verified Archive Mode Active:</strong> Live backend is temporarily unreachable; all {catalog.length} gazette-verified opportunities, cutoffs, syllabi &amp; eligibility matching remain fully available.
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                onClick={handleReconnectLive}
                className="btn btn-subtle"
                style={{ minHeight: 32, padding: '4px 10px', fontSize: '0.75rem' }}
              >
                <RefreshCw size={13} />
                <span>Retry Live API</span>
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                className="btn-icon"
                style={{ width: 30, height: 30, minWidth: 30, minHeight: 30, border: 'none' }}
                aria-label="Dismiss status notice"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        )}

        {/* Inline Action Feedback Banner (replaces blocking window.alert) */}
        {statusNotice && (
          <div
            role="status"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              backgroundColor: statusNotice.type === 'error' ? 'var(--color-error-bg)' : 'var(--color-success-bg)',
              color: statusNotice.type === 'error' ? 'var(--color-error)' : 'var(--color-success-text)',
              border: `1px solid ${statusNotice.type === 'error' ? 'var(--color-error-border)' : 'var(--color-success-border)'}`,
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              marginBottom: 'var(--space-2)',
              fontSize: '0.8125rem',
              fontWeight: 600,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {statusNotice.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              <span>{statusNotice.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="btn-icon"
              style={{ width: 28, height: 28, minWidth: 28, minHeight: 28, border: 'none' }}
              aria-label="Dismiss message"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* TAB 1: EXPLORE & SEARCH DASHBOARD (Decluttered & Clean) */}
        {activeTab === 'explore' && (
          <div>
            {/* Clean Hero Header - Strictly Center Aligned */}
            <div
              style={{
                textAlign: 'center',
                maxWidth: 780,
                margin: '0 auto var(--space-3)',
                padding: 'var(--space-1) var(--space-1)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              {/* Trust Badge */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 14px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--color-info-bg)',
                  border: '1px solid var(--color-info-border)',
                  color: 'var(--cta)',
                  fontSize: '0.78125rem',
                  fontWeight: 600,
                  marginBottom: '12px',
                }}
              >
                <ShieldCheck size={15} />
                <span>Verified against official gazettes &amp; boards</span>
              </div>

              {/* Clean Headline */}
              <h1
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(1.35rem, 4vw, 2.25rem)',
                  fontWeight: 700,
                  lineHeight: 1.25,
                  color: 'var(--primary)',
                  letterSpacing: '-0.02em',
                  margin: '0 0 10px',
                  textAlign: 'center',
                  padding: '0 8px',
                }}
              >
                Discover Government Jobs &amp; Competitive Exams
              </h1>

              {/* Subheadline with highlight */}
              <p
                style={{
                  fontSize: 'clamp(0.85rem, 2.5vw, 0.9375rem)',
                  color: 'var(--text)',
                  opacity: 0.9,
                  maxWidth: 680,
                  margin: '0 auto 16px',
                  lineHeight: 1.6,
                  textAlign: 'center',
                  padding: '0 8px',
                }}
              >
                Your best buddy for government jobs and exams. One place for every verified Central and State notification, and the hidden lesser-known vacancies{' '}
                <span
                  style={{
                    color: 'var(--cta)',
                    fontWeight: 700,
                    backgroundColor: 'rgba(3, 105, 161, 0.08)',
                    padding: '2px 6px',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  most aspirants never hear about
                </span>
                .
              </p>

              {/* Responsive Center-Aligned Stats Chips */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  margin: '0 auto',
                  maxWidth: 640,
                }}
              >
                <div
                  style={{
                    padding: '6px 14px',
                    backgroundColor: 'var(--surface-main)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-full)',
                    boxShadow: 'var(--shadow-xs)',
                    fontSize: '0.78125rem',
                    color: 'var(--text)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <strong style={{ color: 'var(--primary)', fontWeight: 700 }}>{totalVacancies.toLocaleString()}+</strong> Available Posts
                </div>

                <div
                  style={{
                    padding: '6px 14px',
                    backgroundColor: 'var(--surface-main)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-full)',
                    boxShadow: 'var(--shadow-xs)',
                    fontSize: '0.78125rem',
                    color: 'var(--text)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <strong style={{ color: '#D97706', fontWeight: 700 }}>{hiddenGemsCount}</strong> Hidden Jobs 💎
                </div>

                <div
                  style={{
                    padding: '6px 14px',
                    backgroundColor: 'var(--surface-main)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-full)',
                    boxShadow: 'var(--shadow-xs)',
                    fontSize: '0.78125rem',
                    color: 'var(--text)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <strong style={{ color: 'var(--cta)', fontWeight: 700 }}>100%</strong> Official Verified Data
                </div>
              </div>
            </div>

            {/* Comprehensive Search & Multi-Criteria Filter Matrix with View Switcher */}
            <SearchAndFilter
              filters={filters}
              setFilters={setFilters}
              onReset={handleResetFilters}
              totalResults={opportunities.length}
              viewMode={viewMode}
              setViewMode={setViewMode}
            />

            {/* Opportunities List / Cards View */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-5) var(--space-2)' }}>
                <div
                  style={{
                    display: 'inline-block',
                    width: 36,
                    height: 36,
                    border: '3px solid var(--cta)',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
                <p style={{ marginTop: 'var(--space-2)', color: 'var(--text)', opacity: 0.75, fontSize: '0.875rem' }}>
                  Querying verified government recruitment archives...
                </p>
              </div>
            ) : error ? (
              <div
                style={{
                  backgroundColor: 'var(--surface-main)',
                  border: '1px solid var(--color-error-border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-4)',
                  textAlign: 'center',
                  maxWidth: 480,
                  margin: '0 auto',
                }}
              >
                <AlertCircle size={36} color="var(--color-error)" style={{ margin: '0 auto var(--space-1)' }} />
                <h3 style={{ fontSize: '1.125rem', color: 'var(--primary)', margin: 0 }}>Unable to load opportunities</h3>
                <p style={{ color: 'var(--text)', opacity: 0.75, fontSize: '0.875rem', marginTop: '6px' }}>{error}</p>
                <button
                  onClick={() => loadOpportunities()}
                  className="btn btn-cta"
                  style={{ marginTop: 'var(--space-2)' }}
                >
                  Retry Search
                </button>
              </div>
            ) : opportunities.length === 0 ? (
              <div
                style={{
                  backgroundColor: 'var(--surface-main)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-5) var(--space-3)',
                  textAlign: 'center',
                  maxWidth: 540,
                  margin: '0 auto',
                }}
              >
                <Compass size={40} color="var(--cta)" style={{ margin: '0 auto var(--space-1)', opacity: 0.7 }} />
                <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', margin: '0 0 6px' }}>
                  No matching opportunities found
                </h3>
                <p style={{ color: 'var(--text)', opacity: 0.75, fontSize: '0.875rem', margin: '0 auto var(--space-3)', maxWidth: 400 }}>
                  We couldn&apos;t find any opportunities matching your active search and filter criteria.
                </p>
                <button onClick={handleResetFilters} className="btn btn-cta">
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className={viewMode === 'list' ? 'list-cards' : 'grid-cards'}>
                {opportunities.map((opp, idx) => (
                  <OpportunityCard
                    key={opp.id}
                    opportunity={opp}
                    onSelect={(selected) => setSelectedOpportunityId(selected.id)}
                    onStartPrep={(selected) => setPrepOpportunity(selected)}
                    isBookmarked={Boolean(bookmarkedIds[opp.id])}
                    onToggleBookmark={handleToggleBookmark}
                    animationIndex={idx}
                    viewMode={viewMode}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SAVED JOBS & SIMILAR RECOMMENDATIONS */}
        {activeTab === 'saved' && (
          <SavedJobsSection
            opportunities={catalog}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={handleToggleBookmark}
            onSelect={(selected) => setSelectedOpportunityId(selected.id)}
            onStartPrep={(selected) => setPrepOpportunity(selected)}
            viewMode={viewMode}
            onExploreMore={() => setActiveTab('explore')}
          />
        )}

        {/* TAB 3: PERSONALIZED MATCH HUB */}
        {activeTab === 'personalized' && (
          <PersonalizedHub
            profile={profile}
            onOpenProfile={() => setIsProfileOpen(true)}
            onSelectOpportunity={(opp) => setSelectedOpportunityId(opp.id)}
            onStartPrep={(opp) => setPrepOpportunity(opp)}
          />
        )}

        {/* TAB 4: UPCOMING EXAMS CALENDAR */}
        {activeTab === 'exams' && (
          <UpcomingExamsView
            opportunities={catalog}
            onSelect={(opp) => setSelectedOpportunityId(opp.id)}
            onStartPrep={(opp) => setPrepOpportunity(opp)}
          />
        )}
      </main>

      {/* User Authentication Modal (Phone Number OTP / Gmail) */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Candidate Profile Modal */}
      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        profile={profile}
        onSaveProfile={handleSaveProfile}
        onNavigateToPersonalized={handleNavigateToPersonalized}
      />

      {/* Opportunity Deep Detail Modal */}
      {selectedOpportunityId && (
        <OpportunityDetail
          opportunityId={selectedOpportunityId}
          onClose={() => setSelectedOpportunityId(null)}
          onStartPrep={(opp) => {
            setSelectedOpportunityId(null);
            setPrepOpportunity(opp);
          }}
        />
      )}

      {/* Preparation Cockpit Modal */}
      {prepOpportunity && (
        <PreparationCockpit
          opportunity={prepOpportunity}
          currentUser={currentUser}
          onClose={() => setPrepOpportunity(null)}
        />
      )}

      {/* Notifications Drawer */}
      <NotificationDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifications}
        error={notificationsError}
        onRetry={loadNotifications}
        onMarkRead={handleMarkRead}
        onSync={handleSync}
        isSyncing={isSyncing}
        onSelectOpportunity={(opp) => setSelectedOpportunityId(opp.id)}
      />

      {/* Clean Professional Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--border-light)',
          padding: 'var(--space-3) var(--space-2)',
          backgroundColor: 'var(--surface-main)',
          marginTop: 'var(--space-5)',
          fontSize: '0.8125rem',
          color: 'var(--text)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 'var(--space-2)',
          }}
        >
          <div>
            <strong style={{ color: 'var(--primary)' }}>GovJobBuddy Research Platform</strong> — Grounded strictly in primary gazettes &amp; recruitment notifications.
            <div style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '2px' }}>
              Official cutoffs marked OFFICIAL. Predicted cutoffs labeled ESTIMATED — NOT OFFICIAL.
            </div>
          </div>
          <div style={{ display: 'flex', gap: '16px', opacity: 0.8, fontSize: '0.78125rem' }}>
            <span>Zero-Tracking Privacy</span>
            <span>•</span>
            <span>English &amp; Hindi Priority</span>
            <span>•</span>
            <span>Continuous Verification</span>
          </div>
        </div>
      </footer>

      {/* Mobile PWA Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedCount}
      />
    </div>
  );
}
