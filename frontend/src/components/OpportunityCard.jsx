import React from 'react';
import { 
  Building2, 
  Users, 
  Clock, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  BookOpen, 
  Bookmark,
  IndianRupee,
  RotateCcw 
} from 'lucide-react';
import { getApproximatePayRange, formatDate } from '../utils/formatters';

export default function OpportunityCard({ 
  opportunity, 
  onSelect, 
  onStartPrep, 
  isBookmarked, 
  onToggleBookmark,
  animationIndex = 0,
  viewMode = 'grid' // 'grid' (default) or 'list'
}) {
  const isUrgent = opportunity.days_remaining <= 7 && opportunity.days_remaining >= 0;
  const staggerClass = `stagger-${(animationIndex % 5) + 1}`;
  const approxPay = getApproximatePayRange(opportunity);
  const formattedDeadline = formatDate(opportunity.application_deadline);

  // --- LIST VIEW LAYOUT ---
  if (viewMode === 'list') {
    return (
      <article 
        className={`clean-card reveal-on-scroll ${staggerClass}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          gap: '16px',
          flexWrap: 'wrap',
          borderLeft: opportunity.is_hidden_gem ? '4px solid #D97706' : '4px solid var(--border-light)',
          transition: 'all 0.2s ease',
          overflow: 'hidden'
        }}
      >
        {/* Left Information Block */}
        <div style={{ flex: '1 1 340px', minWidth: 260, overflow: 'hidden' }}>
          {/* Organization & Level */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            fontSize: '0.78125rem', 
            color: 'var(--text)', 
            opacity: 0.75, 
            fontWeight: 600, 
            marginBottom: '4px',
            overflow: 'hidden'
          }}>
            <Building2 size={14} color="var(--cta)" style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={opportunity.organization}>
              {opportunity.organization}
            </span>
            <span style={{ flexShrink: 0 }}>•</span>
            <span style={{ flexShrink: 0 }}>{opportunity.government_level}</span>
          </div>

          {/* Title */}
          <h3 style={{
            fontSize: '1.0625rem',
            fontWeight: 600,
            margin: '0 0 6px 0',
            lineHeight: 1.35,
            color: 'var(--primary)',
            wordBreak: 'break-word'
          }}>
            {opportunity.title}
          </h3>

          {/* Badges Strip */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {opportunity.recurrence_cycle && (
              <span className="badge" style={{ backgroundColor: 'rgba(3, 105, 161, 0.08)', color: 'var(--cta)', border: '1px solid rgba(3, 105, 161, 0.2)' }}>
                <RotateCcw size={10} /> {opportunity.recurrence_cycle.includes('6 Months') ? 'Every 6 Months' : opportunity.recurrence_cycle.includes('3 Months') ? 'Every 3 Months' : opportunity.recurrence_cycle.includes('Year') ? 'Every Year' : 'Periodic'}
              </span>
            )}
            {opportunity.is_hidden_gem && (
              <span className="badge badge-gem">
                <Sparkles size={11} /> 💎 Low-Visibility Gem
              </span>
            )}
            <span className="badge badge-neutral">
              {opportunity.category_tier}
            </span>
            <span className="badge badge-verified">
              <ShieldCheck size={11} /> Gazette Verified
            </span>
            {isUrgent && (
              <span className="badge badge-urgent">
                Closing in {opportunity.days_remaining}d
              </span>
            )}
          </div>
        </div>

        {/* Center: 3 Clean Metrics with strictly bounded columns so text never leaks */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '12px',
          backgroundColor: 'var(--surface-subtle)',
          padding: '10px 14px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-light)',
          fontSize: '0.8125rem',
          minWidth: 280,
          maxWidth: 380,
          flex: '1 1 280px',
          overflow: 'hidden'
        }}>
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              VACANCIES
            </div>
            <div style={{ fontWeight: 700, color: 'var(--text)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {opportunity.vacancies_count.toLocaleString()}
            </div>
          </div>

          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              DEADLINE
            </div>
            <div 
              style={{ 
                fontWeight: 700, 
                color: isUrgent ? 'var(--color-error)' : 'var(--text)', 
                marginTop: '2px',
                whiteSpace: 'nowrap', 
                overflow: 'hidden', 
                textOverflow: 'ellipsis' 
              }}
              title={formattedDeadline}
            >
              {formattedDeadline}
            </div>
          </div>

          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              APPROX. PAY
            </div>
            <div 
              style={{ 
                fontWeight: 700, 
                color: 'var(--cta)', 
                whiteSpace: 'nowrap', 
                overflow: 'hidden', 
                textOverflow: 'ellipsis',
                marginTop: '2px' 
              }} 
              title={approxPay}
            >
              {approxPay}
            </div>
          </div>
        </div>

        {/* Right: Actions & Bookmark */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button 
            type="button"
            onClick={() => onStartPrep(opportunity)}
            className="btn btn-cta"
            style={{ minHeight: 42, fontSize: '0.8125rem', padding: '0 16px' }}
            title="Open complete preparation cockpit"
          >
            <BookOpen size={15} />
            <span>Prep Cockpit</span>
          </button>

          <button 
            type="button"
            onClick={() => onSelect(opportunity)}
            className="btn btn-subtle"
            style={{ minHeight: 42, fontSize: '0.8125rem', padding: '0 14px' }}
            title="View full eligibility, cutoffs, and gazette links"
          >
            <span>Details</span>
            <ArrowRight size={14} />
          </button>

          <button 
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(opportunity.id);
            }}
            className="btn-icon"
            style={{ width: 42, height: 42, color: isBookmarked ? '#D97706' : 'var(--text)' }}
            aria-label={isBookmarked ? "Remove from bookmarks" : "Bookmark this opportunity"}
            title={isBookmarked ? "Bookmarked" : "Bookmark for later"}
          >
            <Bookmark size={18} fill={isBookmarked ? "currentColor" : "none"} />
          </button>
        </div>
      </article>
    );
  }

  // --- GRID VIEW LAYOUT (DEFAULT) ---
  return (
    <article 
      className={`clean-card reveal-on-scroll mobile-grid-card ${staggerClass}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        padding: 'var(--space-3)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Top Meta & Bookmark */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        gap: '8px', 
        marginBottom: '8px',
        overflow: 'hidden'
      }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '6px', 
          fontSize: '0.78125rem', 
          color: 'var(--text)', 
          opacity: 0.75, 
          fontWeight: 600,
          minWidth: 0,
          flex: 1,
          overflow: 'hidden'
        }}>
          <Building2 size={14} color="var(--cta)" style={{ flexShrink: 0 }} />
          <span style={{ 
            overflow: 'hidden', 
            textOverflow: 'ellipsis', 
            whiteSpace: 'nowrap' 
          }} title={opportunity.organization}>
            {opportunity.organization}
          </span>
          <span style={{ flexShrink: 0 }}>•</span>
          <span style={{ flexShrink: 0 }}>{opportunity.government_level}</span>
        </div>

        <button 
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(opportunity.id);
          }}
          className="btn-icon"
          style={{ width: 34, height: 34, border: 'none', color: isBookmarked ? '#D97706' : 'var(--text)', flexShrink: 0 }}
          aria-label={isBookmarked ? "Remove from bookmarks" : "Bookmark this opportunity"}
          title={isBookmarked ? "Bookmarked" : "Bookmark for later"}
        >
          <Bookmark size={17} fill={isBookmarked ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Title */}
      <h3 className="card-title" style={{
        fontSize: '1.125rem',
        fontWeight: 600,
        margin: '0 0 10px 0',
        lineHeight: 1.35,
        color: 'var(--primary)',
        wordBreak: 'break-word'
      }}>
        {opportunity.title}
      </h3>

      {/* Badges Strip */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '12px' }}>
        {opportunity.sector && (
          <span className="badge badge-info" style={{ fontWeight: 600 }}>
            {opportunity.sector}
          </span>
        )}
        {opportunity.recurrence_cycle && (
          <span className="badge" style={{ backgroundColor: 'rgba(3, 105, 161, 0.08)', color: 'var(--cta)', border: '1px solid rgba(3, 105, 161, 0.2)' }}>
            <RotateCcw size={10} /> {opportunity.recurrence_cycle.includes('6 Months') ? 'Every 6 Months' : opportunity.recurrence_cycle.includes('3 Months') ? 'Every 3 Months' : opportunity.recurrence_cycle.includes('Year') ? 'Annual' : 'Periodic'}
          </span>
        )}
        {opportunity.is_hidden_gem && (
          <span className="badge badge-gem">
            <Sparkles size={11} /> 💎 Gem
          </span>
        )}
        <span className="badge badge-neutral">
          {opportunity.category_tier}
        </span>
        <span className="badge badge-verified">
          <ShieldCheck size={11} /> Verified
        </span>
        {isUrgent && (
          <span className="badge badge-urgent">
            Closing in {opportunity.days_remaining}d
          </span>
        )}
      </div>

      {/* Metrics Row (Strictly bounded with minmax(0, 1fr) so text never leaks) */}
      <div className="metrics-box" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: '8px',
        backgroundColor: 'var(--surface-subtle)',
        padding: '10px 12px',
        borderRadius: 'var(--radius-sm)',
        marginBottom: '16px',
        fontSize: '0.8125rem',
        overflow: 'hidden'
      }}>
        <div style={{ minWidth: 0, overflow: 'hidden' }}>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            VACANCIES
          </div>
          <div style={{ fontWeight: 700, color: 'var(--text)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {opportunity.vacancies_count.toLocaleString()}
          </div>
        </div>

        <div style={{ minWidth: 0, overflow: 'hidden' }}>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            DEADLINE
          </div>
          <div 
            style={{ 
              fontWeight: 700, 
              color: isUrgent ? 'var(--color-error)' : 'var(--text)', 
              marginTop: '2px',
              whiteSpace: 'nowrap', 
              overflow: 'hidden', 
              textOverflow: 'ellipsis' 
            }}
            title={formattedDeadline}
          >
            {formattedDeadline}
          </div>
        </div>

        <div className="metric-third" style={{ minWidth: 0, overflow: 'hidden' }}>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            APPROX. PAY
          </div>
          <div 
            style={{ 
              fontWeight: 600, 
              color: 'var(--cta)', 
              whiteSpace: 'nowrap', 
              overflow: 'hidden', 
              textOverflow: 'ellipsis',
              marginTop: '2px'
            }} 
            title={approxPay}
          >
            {approxPay}
          </div>
        </div>
      </div>

      {/* Cadence note if available */}
      {opportunity.next_expected_cycle && (
        <div className="cadence-pill" style={{
          marginBottom: '12px',
          fontSize: '0.75rem',
          color: 'var(--cta)',
          backgroundColor: 'rgba(3, 105, 161, 0.05)',
          border: '1px solid rgba(3, 105, 161, 0.15)',
          padding: '6px 10px',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }} title={opportunity.next_expected_cycle}>
          <RotateCcw size={12} style={{ flexShrink: 0 }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {opportunity.next_expected_cycle}
          </span>
        </div>
      )}

      {/* Action Buttons Row */}
      <div className="card-actions" style={{
        marginTop: 'auto',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        paddingTop: '12px',
        borderTop: '1px solid var(--border-light)'
      }}>
        <button 
          type="button"
          onClick={() => onStartPrep(opportunity)}
          className="btn btn-cta"
          style={{ flex: 1, minHeight: 44, fontSize: '0.8125rem' }}
          title="Open complete syllabus checklist, PYQs, and ranked resources"
        >
          <BookOpen size={16} />
          START PREP
        </button>

        <button 
          type="button"
          onClick={() => onSelect(opportunity)}
          className="btn btn-subtle"
          style={{ minHeight: 44, fontSize: '0.8125rem', padding: '0 14px' }}
          title="View full eligibility, cutoffs, and official PDF links"
        >
          Details
          <ArrowRight size={14} />
        </button>
      </div>
    </article>
  );
}
