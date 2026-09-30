import React, { useState, useEffect } from 'react';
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
  triggerVerificationSync 
} from './services/api';
import { 
  Sparkles, 
  ShieldCheck, 
  Compass,
  AlertCircle,
  ArrowRight,
  UserCheck
} from 'lucide-react';

const DEFAULT_PROFILE = {
  age: 26,
  category: 'OBC',
  education_level: 'Graduate',
  degree: 'B.Tech / B.E.',
  home_state: 'Delhi',
  willing_to_relocate: true
};

export default function App() {
  const [activeTab, setActiveTab] = useState('explore'); // explore, saved, personalized, exams
  const [viewMode, setViewMode] = useState('grid'); // 'grid' (default) or 'list'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('govjob_theme') || 'light';
  });
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Authentication State (Phone Number OTP / Gmail)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('govjob_auth_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // User Profile state (stored in localStorage)
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('govjob_user_profile');
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Comprehensive Search & Criteria Filters
  const [filters, setFilters] = useState({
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
    sort_by: 'deadline'
  });

  // Modals & Drawers
  const [selectedOpportunityId, setSelectedOpportunityId] = useState(null);
  const [prepOpportunity, setPrepOpportunity] = useState(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Bookmarks saved in LocalStorage
  const [bookmarkedIds, setBookmarkedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('govjob_bookmarks');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Theme synchronization with document element
  useEffect(() => {
    document.body.className = `theme-${theme}`;
    localStorage.setItem('govjob_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Load Opportunities from backend API
  const loadOpportunities = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOpportunities(filters);
      setOpportunities(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load Notifications
  const loadNotifications = async () => {
    try {
      const data = await fetchNotifications();
      setNotifications(data);
    } catch (err) {
      console.warn('Failed to load notifications:', err);
    }
  };

  useEffect(() => {
    loadOpportunities();
  }, [filters]);

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleToggleBookmark = (id) => {
    const next = { ...bookmarkedIds, [id]: !bookmarkedIds[id] };
    setBookmarkedIds(next);
    localStorage.setItem('govjob_bookmarks', JSON.stringify(next));
  };

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await triggerVerificationSync();
      await loadOpportunities();
      await loadNotifications();
    } catch (err) {
      alert(`Sync failed: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('govjob_auth_session', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('govjob_auth_session');
  };

  const handleSaveProfile = (newProfile) => {
    setProfile(newProfile);
    localStorage.setItem('govjob_user_profile', JSON.stringify(newProfile));
  };

  const handleNavigateToPersonalized = (newProfile) => {
    if (newProfile) {
      handleSaveProfile(newProfile);
    }
    setActiveTab('personalized');
  };

  const handleResetFilters = () => {
    setFilters({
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
      sort_by: 'deadline'
    });
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;
  const savedCount = Object.values(bookmarkedIds).filter(Boolean).length;
  const totalVacancies = opportunities.reduce((acc, curr) => acc + (curr.vacancies_count || 0), 0);
  const hiddenGemsCount = opportunities.filter(o => o.is_hidden_gem).length;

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
        
        {/* TAB 1: EXPLORE & SEARCH DASHBOARD (Decluttered & Clean) */}
        {activeTab === 'explore' && (
          <div>
            {/* Clean Hero Header - Strictly Center Aligned */}
            <div style={{ 
              textAlign: 'center', 
              maxWidth: 780, 
              margin: '0 auto var(--space-3)',
              padding: 'var(--space-1) var(--space-1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}>
              {/* Trust Badge */}
              <div style={{ 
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
                marginBottom: '12px' 
              }}>
                <ShieldCheck size={15} />
                <span>Verified against official gazettes & boards</span>
              </div>

              {/* Clean Headline */}
              <h1 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(1.35rem, 4vw, 2.25rem)',
                fontWeight: 700,
                lineHeight: 1.25,
                color: 'var(--primary)',
                letterSpacing: '-0.02em',
                margin: '0 0 10px',
                textAlign: 'center',
                padding: '0 8px'
              }}>
                Discover Government Jobs & Competitive Exams
              </h1>

              {/* Subheadline with highlight */}
              <p style={{ 
                fontSize: 'clamp(0.85rem, 2.5vw, 0.9375rem)', 
                color: 'var(--text)', 
                opacity: 0.9, 
                maxWidth: 680, 
                margin: '0 auto 16px',
                lineHeight: 1.6,
                textAlign: 'center',
                padding: '0 8px'
              }}>
                Your best buddy for government jobs and exams. One place for every verified Central and State notification, and the hidden lesser-known vacancies <span style={{ 
                  color: 'var(--cta)', 
                  fontWeight: 700, 
                  backgroundColor: 'rgba(3, 105, 161, 0.08)', 
                  padding: '2px 6px', 
                  borderRadius: 'var(--radius-sm)' 
                }}>most aspirants never hear about</span>.
              </p>

              {/* Responsive Center-Aligned Stats Chips */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
                justifyContent: 'center',
                margin: '0 auto',
                maxWidth: 640
              }}>
                <div style={{
                  padding: '6px 14px',
                  backgroundColor: 'var(--surface-main)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-full)',
                  boxShadow: 'var(--shadow-xs)',
                  fontSize: '0.78125rem',
                  color: 'var(--text)',
                  whiteSpace: 'nowrap'
                }}>
                  <strong style={{ color: 'var(--primary)', fontWeight: 700 }}>{totalVacancies.toLocaleString()}+</strong> Available Posts
                </div>

                <div style={{
                  padding: '6px 14px',
                  backgroundColor: 'var(--surface-main)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-full)',
                  boxShadow: 'var(--shadow-xs)',
                  fontSize: '0.78125rem',
                  color: 'var(--text)',
                  whiteSpace: 'nowrap'
                }}>
                  <strong style={{ color: '#D97706', fontWeight: 700 }}>{hiddenGemsCount}</strong> Hidden Jobs 💎
                </div>

                <div style={{
                  padding: '6px 14px',
                  backgroundColor: 'var(--surface-main)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-full)',
                  boxShadow: 'var(--shadow-xs)',
                  fontSize: '0.78125rem',
                  color: 'var(--text)',
                  whiteSpace: 'nowrap'
                }}>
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
                <div style={{ 
                  display: 'inline-block', 
                  width: 36, 
                  height: 36, 
                  border: '3px solid var(--cta)', 
                  borderTopColor: 'transparent', 
                  borderRadius: '50%', 
                  animation: 'spin 0.8s linear infinite' 
                }} />
                <p style={{ marginTop: 'var(--space-2)', color: 'var(--text)', opacity: 0.75, fontSize: '0.875rem' }}>
                  Querying verified government recruitment archives...
                </p>
              </div>
            ) : error ? (
              <div style={{ 
                backgroundColor: 'var(--surface-main)', 
                border: '1px solid var(--color-error-border)', 
                borderRadius: 'var(--radius-lg)', 
                padding: 'var(--space-4)', 
                textAlign: 'center',
                maxWidth: 480,
                margin: '0 auto'
              }}>
                <AlertCircle size={36} color="var(--color-error)" style={{ margin: '0 auto var(--space-1)' }} />
                <h3 style={{ fontSize: '1.125rem', color: 'var(--primary)', margin: 0 }}>Unable to load opportunities</h3>
                <p style={{ color: 'var(--text)', opacity: 0.75, fontSize: '0.875rem', marginTop: '6px' }}>{error}</p>
                <button 
                  onClick={loadOpportunities} 
                  className="btn btn-cta" 
                  style={{ marginTop: 'var(--space-2)' }}
                >
                  Retry Search
                </button>
              </div>
            ) : opportunities.length === 0 ? (
              <div style={{ 
                backgroundColor: 'var(--surface-main)', 
                border: '1px solid var(--border-light)', 
                borderRadius: 'var(--radius-lg)', 
                padding: 'var(--space-5) var(--space-3)', 
                textAlign: 'center',
                maxWidth: 540,
                margin: '0 auto'
              }}>
                <Compass size={40} color="var(--cta)" style={{ margin: '0 auto var(--space-1)', opacity: 0.7 }} />
                <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', margin: '0 0 6px' }}>
                  No matching opportunities found
                </h3>
                <p style={{ color: 'var(--text)', opacity: 0.75, fontSize: '0.875rem', margin: '0 auto var(--space-3)', maxWidth: 400 }}>
                  We couldn't find any opportunities matching your active search and filter criteria.
                </p>
                <button 
                  onClick={handleResetFilters}
                  className="btn btn-cta"
                >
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

        {/* TAB 2: SAVED JOBS & SIMILAR RECOMMENDATIONS (NEW SECTION) */}
        {activeTab === 'saved' && (
          <SavedJobsSection 
            opportunities={opportunities}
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
            opportunities={opportunities}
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

      {/* Candidate Profile Modal (Accessed via Top Right) */}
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
          onClose={() => setPrepOpportunity(null)}
        />
      )}

      {/* Notifications Drawer */}
      <NotificationDrawer 
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifications}
        onMarkRead={handleMarkRead}
        onSync={handleSync}
        isSyncing={isSyncing}
        onSelectOpportunity={(opp) => setSelectedOpportunityId(opp.id)}
      />

      {/* Clean Professional Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-light)',
        padding: 'var(--space-3) var(--space-2)',
        backgroundColor: 'var(--surface-main)',
        marginTop: 'var(--space-5)',
        fontSize: '0.8125rem',
        color: 'var(--text)'
      }}>
        <div className="container" style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap', 
          gap: 'var(--space-2)' 
        }}>
          <div>
            <strong style={{ color: 'var(--primary)' }}>GovJobBuddy Research Platform</strong> — Grounded strictly in primary gazettes & recruitment notifications.
            <div style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '2px' }}>
              Official cutoffs marked OFFICIAL. Predicted cutoffs labeled ESTIMATED — NOT OFFICIAL.
            </div>
          </div>
          <div style={{ display: 'flex', gap: '16px', opacity: 0.8, fontSize: '0.78125rem' }}>
            <span>Zero-Tracking Privacy</span>
            <span>•</span>
            <span>English & Hindi Priority</span>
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
