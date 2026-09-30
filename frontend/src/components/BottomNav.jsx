import React from 'react';
import { Compass, Bookmark, Sparkles, Calendar } from 'lucide-react';

export default function BottomNav({ activeTab, setActiveTab, savedCount = 0 }) {
  const navItems = [
    { id: 'explore', label: 'Discover', icon: Compass },
    { id: 'saved', label: 'Saved', icon: Bookmark, badge: savedCount },
    { id: 'personalized', label: 'Matches', icon: Sparkles },
    { id: 'exams', label: 'Exams', icon: Calendar }
  ];

  return (
    <nav className="bottom-nav mobile-flex" aria-label="Mobile Bottom Navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon 
                size={20} 
                strokeWidth={isActive ? 2.5 : 1.8} 
                fill={item.id === 'saved' && item.badge > 0 ? (isActive ? 'currentColor' : 'none') : 'none'} 
              />
              {Boolean(item.badge && item.badge > 0) && (
                <span style={{
                  position: 'absolute',
                  top: -4,
                  right: -8,
                  backgroundColor: 'var(--color-error)',
                  color: '#FFFFFF',
                  borderRadius: 'var(--radius-full)',
                  minWidth: 15,
                  height: 15,
                  padding: '0 3px',
                  fontSize: '0.625rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1
                }}>
                  {item.badge}
                </span>
              )}
            </div>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
