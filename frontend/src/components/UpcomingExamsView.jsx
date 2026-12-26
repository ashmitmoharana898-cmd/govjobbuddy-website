import React, { useState } from 'react';
import {
  Calendar,
  BookOpen,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

export default function UpcomingExamsView({ opportunities = [], onSelect, onStartPrep }) {
  const [levelFilter, setLevelFilter] = useState('All');
  const [cycleFilter, setCycleFilter] = useState('All');

  // Filter opportunities with an announced exam date or scheduled upcoming exam
  const examOpportunities = opportunities.filter(o => o.exam_date || (o.status && o.status.includes('Exam')) || o.days_remaining >= 0);

  const filtered = examOpportunities.filter(o => {
    const matchesLevel = levelFilter === 'All' || o.government_level === levelFilter;
    const matchesCycle = cycleFilter === 'All'
      ? true
      : cycleFilter === 'Every 6 Months'
        ? (o.recurrence_cycle && o.recurrence_cycle.includes('6 Months'))
        : cycleFilter === 'Every 3 Months'
          ? (o.recurrence_cycle && o.recurrence_cycle.includes('3 Months'))
          : cycleFilter === 'Every Year'
            ? (o.recurrence_cycle && o.recurrence_cycle.includes('Year'))
            : true;
    return matchesLevel && matchesCycle;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }} className="reveal-on-scroll">
      {/* Header Banner */}
      <div style={{
        backgroundColor: 'var(--surface-main)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-3)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap', 
          gap: '12px' 
        }}>
          <div>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '6px', 
              padding: '3px 10px', 
              borderRadius: 'var(--radius-full)', 
              background: 'var(--color-info-bg)', 
              color: 'var(--cta)', 
              fontSize: '0.78125rem', 
              fontWeight: 600,
              marginBottom: '6px'
            }}>
              <Calendar size={13} /> 12-MONTH EXAMINATION TIMELINE
            </div>
            <h2 style={{ 
              fontFamily: 'var(--font-heading)', 
              fontSize: '1.375rem', 
              fontWeight: 700, 
              color: 'var(--primary)',
              margin: '0 0 4px'
            }}>
              Upcoming Competitive Examinations & Recruitment Tests
            </h2>
            <p style={{ fontSize: '0.84375rem', color: 'var(--text)', opacity: 0.8, margin: 0 }}>
              Prioritized by exam proximity and urgency. Launch research-backed preparation with one click.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.75, fontWeight: 600 }}>Level:</span>
              {['All', 'Central', 'Autonomous Body', 'PSU', 'State'].map(lvl => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`btn ${levelFilter === lvl ? 'btn-cta' : 'btn-subtle'}`}
                  style={{ fontSize: '0.75rem', minHeight: 32, padding: '0 10px', borderRadius: 'var(--radius-full)' }}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.75, fontWeight: 600 }}>Recurrence:</span>
              {['All', 'Every 6 Months', 'Every 3 Months', 'Every Year'].map(cyc => (
                <button
                  key={cyc}
                  type="button"
                  onClick={() => setCycleFilter(cyc)}
                  className={`btn ${cycleFilter === cyc ? 'btn-cta' : 'btn-subtle'}`}
                  style={{ fontSize: '0.75rem', minHeight: 32, padding: '0 10px', borderRadius: 'var(--radius-full)' }}
                >
                  {cyc === 'All' ? 'All Cycles' : `🔄 ${cyc}`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        {filtered.length === 0 ? (
          <div style={{
            backgroundColor: 'var(--surface-main)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-4)',
            textAlign: 'center'
          }}>
            <Calendar size={34} color="var(--cta)" style={{ margin: '0 auto 8px', opacity: 0.6 }} />
            <h3 style={{ fontSize: '1.05rem', margin: '0 0 6px' }}>No exams match these filters</h3>
            <p style={{ fontSize: '0.84375rem', color: 'var(--text)', opacity: 0.75, margin: '0 0 14px' }}>
              Try clearing the level or recurrence cycle filters to view all scheduled exams.
            </p>
            <button
              type="button"
              onClick={() => { setLevelFilter('All'); setCycleFilter('All'); }}
              className="btn btn-cta"
              style={{ minHeight: 38, fontSize: '0.8125rem' }}
            >
              Reset Exam Filters
            </button>
          </div>
        ) : filtered.map((opp) => (
          <div 
            key={opp.id}
            style={{
              backgroundColor: 'var(--surface-main)',
              border: '1px solid var(--border-light)',
              borderLeft: opp.is_hidden_gem ? '4px solid #D97706' : '4px solid var(--cta)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2)',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              flexWrap: 'wrap',
              boxShadow: 'var(--shadow-xs)'
            }}
          >
            {/* Exam Date Box */}
            <div style={{
              backgroundColor: 'var(--surface-subtle)',
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              textAlign: 'center',
              minWidth: 124,
              border: '1px solid var(--border-light)'
            }}>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text)', opacity: 0.7, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                TARGET EXAM
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--primary)', marginTop: '2px' }}>
                {opp.exam_date || 'Scheduled'}
              </div>
              <div style={{ fontSize: '0.71875rem', color: 'var(--color-success)', fontWeight: 600, marginTop: '2px' }}>
                {opp.status}
              </div>
            </div>

            {/* Exam Details */}
            <div style={{ flex: '1 1 260px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                {opp.recurrence_cycle && (
                  <span className="badge" style={{ backgroundColor: 'rgba(3, 105, 161, 0.08)', color: 'var(--cta)', border: '1px solid rgba(3, 105, 161, 0.2)' }}>
                    <RotateCcw size={10} /> {opp.recurrence_cycle}
                  </span>
                )}
                <span className="badge-tier">{opp.category_tier}</span>
                {opp.is_hidden_gem && (
                  <span className="badge-gem">
                    <Sparkles size={11} /> 💎 Low-Visibility Gem
                  </span>
                )}
                <span className="badge-verified">
                  <ShieldCheck size={11} /> Gazette Verified
                </span>
              </div>

              <h4 style={{ 
                fontFamily: 'var(--font-heading)', 
                fontSize: '1.0625rem', 
                fontWeight: 700, 
                color: 'var(--primary)',
                margin: '0 0 2px'
              }}>
                {opp.title}
              </h4>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.8 }}>
                {opp.organization} • {(opp.vacancies_count ?? 0).toLocaleString()} Vacancies • {opp.location}
              </div>
            </div>

            {/* Action CTAs */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
              <button 
                type="button"
                onClick={() => onStartPrep(opp)}
                className="btn btn-prep"
                style={{ minHeight: 40, padding: '0 14px', fontSize: '0.8125rem' }}
              >
                <BookOpen size={14} />
                <span>Start Preparation</span>
              </button>

              <button 
                type="button"
                onClick={() => onSelect(opp)}
                className="btn btn-subtle"
                style={{ minHeight: 40, padding: '0 14px', fontSize: '0.8125rem' }}
              >
                <span>Syllabus & Cutoffs</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
