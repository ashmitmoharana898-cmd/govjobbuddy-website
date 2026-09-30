import React, { useMemo } from 'react';
import { 
  Bookmark, 
  Sparkles, 
  ArrowRight, 
  BookOpen, 
  Building2, 
  ShieldCheck, 
  TrendingUp, 
  HelpCircle,
  FolderHeart,
  Compass
} from 'lucide-react';
import OpportunityCard from './OpportunityCard';

export default function SavedJobsSection({ 
  opportunities = [], 
  bookmarkedIds = {}, 
  onToggleBookmark, 
  onSelect, 
  onStartPrep,
  viewMode = 'grid',
  onExploreMore = () => {}
}) {
  // All saved opportunities
  const savedOpportunities = useMemo(() => {
    return opportunities.filter(o => Boolean(bookmarkedIds[o.id]));
  }, [opportunities, bookmarkedIds]);

  // Compute similar recommended jobs based on saved jobs
  const { similarOpportunities, recommendationReason } = useMemo(() => {
    const unbookmarked = opportunities.filter(o => !bookmarkedIds[o.id]);

    if (savedOpportunities.length === 0) {
      // Default option when no jobs are saved yet:
      // Recommend high-value marquee and hidden gem opportunities
      const defaultRecommendations = unbookmarked
        .filter(o => o.is_hidden_gem || o.vacancies_count > 500)
        .slice(0, 4);

      return {
        similarOpportunities: defaultRecommendations,
        recommendationReason: "Top trending vacancies & low-visibility gems across India"
      };
    }

    // Extract attributes from the saved opportunities
    const savedTiers = new Set(savedOpportunities.map(o => o.category_tier));
    const savedLevels = new Set(savedOpportunities.map(o => o.government_level));
    const savedGems = savedOpportunities.some(o => o.is_hidden_gem);
    const savedStates = new Set(savedOpportunities.map(o => o.state).filter(Boolean));

    // Score all non-saved opportunities for similarity
    const scored = unbookmarked.map(opp => {
      let score = 0;
      const reasons = [];

      if (savedTiers.has(opp.category_tier)) {
        score += 35;
        reasons.push(opp.category_tier);
      }
      if (savedLevels.has(opp.government_level)) {
        score += 30;
        reasons.push(opp.government_level);
      }
      if (savedGems && opp.is_hidden_gem) {
        score += 25;
        reasons.push('Low-Visibility Gem');
      }
      if (savedStates.has(opp.state)) {
        score += 15;
        reasons.push(opp.state);
      }

      return { opp, score, reasons };
    });

    // Sort by highest similarity score
    scored.sort((a, b) => b.score - a.score);

    const topSimilar = scored.filter(item => item.score > 0).slice(0, 6).map(item => item.opp);

    return {
      similarOpportunities: topSimilar.length > 0 ? topSimilar : unbookmarked.slice(0, 4),
      recommendationReason: `Matched with your preferences in ${Array.from(savedTiers).join(', ')} & ${Array.from(savedLevels).join(', ')}`
    };
  }, [opportunities, bookmarkedIds, savedOpportunities]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }} className="reveal-on-scroll">
      
      {/* Saved Jobs Header Strip */}
      <div style={{
        backgroundColor: 'var(--surface-main)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-3)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '6px', 
              padding: '3px 10px', 
              borderRadius: 'var(--radius-full)', 
              backgroundColor: 'var(--color-info-bg)', 
              color: 'var(--cta)', 
              fontSize: '0.78125rem', 
              fontWeight: 600,
              marginBottom: '6px'
            }}>
              <FolderHeart size={14} /> SAVED OPPORTUNITIES & SIMILAR DISCOVERY
            </div>

            <h2 style={{ 
              fontFamily: 'var(--font-heading)', 
              fontSize: '1.375rem', 
              fontWeight: 700, 
              color: 'var(--primary)',
              margin: '0 0 4px'
            }}>
              My Bookmarked Jobs & Similar Vacancy Recommendations
            </h2>

            <p style={{ fontSize: '0.84375rem', color: 'var(--text)', opacity: 0.8, margin: 0 }}>
              Track positions you have bookmarked and automatically discover similar high-value exams matching your saved criteria.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              backgroundColor: 'var(--surface-subtle)',
              border: '1px solid var(--border-light)',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text)'
            }}>
              Saved: <strong style={{ color: 'var(--cta)' }}>{savedOpportunities.length}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 1: MY SAVED JOBS */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
          <h3 style={{ 
            fontFamily: 'var(--font-heading)', 
            fontSize: '1.1875rem', 
            fontWeight: 700, 
            color: 'var(--primary)',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Bookmark size={18} color="var(--cta)" fill="currentColor" />
            <span>Saved Jobs ({savedOpportunities.length})</span>
          </h3>

          {savedOpportunities.length > 0 && (
            <span style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.75 }}>
              Click bookmark ribbon again to remove from saved list
            </span>
          )}
        </div>

        {savedOpportunities.length === 0 ? (
          /* Zero-state when no saved jobs */
          <div style={{
            backgroundColor: 'var(--surface-main)',
            border: '1px dashed var(--border-light)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-4) var(--space-3)',
            textAlign: 'center',
            maxWidth: 580,
            margin: '0 auto'
          }}>
            <Bookmark size={40} color="var(--cta)" style={{ opacity: 0.5, margin: '0 auto var(--space-1)' }} />
            <h4 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--primary)', margin: '0 0 6px' }}>
              No jobs bookmarked yet
            </h4>
            <p style={{ fontSize: '0.84375rem', color: 'var(--text)', opacity: 0.8, margin: '0 auto var(--space-2)', maxWidth: 460 }}>
              Whenever you find an interesting recruitment drive or exam, tap the bookmark ribbon on the card to pin it here. We'll automatically curate similar positions for you.
            </p>
            <button 
              type="button" 
              onClick={onExploreMore}
              className="btn btn-cta"
              style={{ minHeight: 40, padding: '0 18px', fontSize: '0.8125rem' }}
            >
              <Compass size={15} />
              <span>Explore All Opportunities</span>
            </button>
          </div>
        ) : (
          /* Cards Grid or List */
          <div className={viewMode === 'list' ? 'list-cards' : 'grid-cards'}>
            {savedOpportunities.map((opp, idx) => (
              <OpportunityCard 
                key={opp.id}
                opportunity={opp}
                onSelect={onSelect}
                onStartPrep={onStartPrep}
                isBookmarked={true}
                onToggleBookmark={onToggleBookmark}
                animationIndex={idx}
                viewMode={viewMode}
              />
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: RECOMMENDED SIMILAR JOBS (KEY USER REQUIREMENT) */}
      <div style={{ marginTop: 'var(--space-2)' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: 'var(--space-2)',
          paddingBottom: '8px',
          borderBottom: '1px solid var(--border-light)'
        }}>
          <div>
            <h3 style={{ 
              fontFamily: 'var(--font-heading)', 
              fontSize: '1.1875rem', 
              fontWeight: 700, 
              color: 'var(--primary)',
              margin: '0 0 2px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Sparkles size={18} color="#D97706" />
              <span>Recommended Similar Jobs ({similarOpportunities.length})</span>
            </h3>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.75 }}>
              {recommendationReason}
            </span>
          </div>

          <span style={{ 
            fontSize: '0.75rem', 
            backgroundColor: 'var(--surface-subtle)', 
            border: '1px solid var(--border-light)',
            padding: '3px 10px', 
            borderRadius: 'var(--radius-full)',
            color: 'var(--text)',
            opacity: 0.85
          }}>
            Smart Similarity Engine
          </span>
        </div>

        <div className={viewMode === 'list' ? 'list-cards' : 'grid-cards'}>
          {similarOpportunities.map((opp, idx) => (
            <OpportunityCard 
              key={`sim-${opp.id}`}
              opportunity={opp}
              onSelect={onSelect}
              onStartPrep={onStartPrep}
              isBookmarked={Boolean(bookmarkedIds[opp.id])}
              onToggleBookmark={onToggleBookmark}
              animationIndex={idx}
              viewMode={viewMode}
            />
          ))}
        </div>
      </div>

    </div>
  );
}
