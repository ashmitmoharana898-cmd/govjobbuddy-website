import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  ArrowRight,
  RefreshCw,
  User,
} from 'lucide-react';
import { getRecommendations } from '../services/api';

export default function PersonalizedHub({ profile, onOpenProfile, onSelectOpportunity, onStartPrep }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMatches = useCallback(async (currentProfile) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getRecommendations(currentProfile);
      setMatches(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'Failed to compute recommendations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (profile) {
      fetchMatches(profile);
    }
  }, [profile, fetchMatches]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }} className="reveal-on-scroll">
      {/* Profile Summary Card */}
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
              <Sparkles size={13} /> PERSONALIZED RECOMMENDATION ENGINE
            </div>
            <h2 style={{ 
              fontFamily: 'var(--font-heading)', 
              fontSize: '1.375rem', 
              fontWeight: 700, 
              color: 'var(--primary)',
              margin: '0 0 4px'
            }}>
              Opportunities Specifically Matched To Your Profile
            </h2>
            <p style={{ fontSize: '0.84375rem', color: 'var(--text)', opacity: 0.8, margin: 0 }}>
              Matched against your statutory age relaxations ({profile.category}), degree ({profile.degree}), and home state ({profile.home_state}).
            </p>
          </div>

          <button 
            type="button"
            onClick={onOpenProfile}
            className="btn btn-cta"
            style={{ minHeight: 44, padding: '0 16px', fontWeight: 600 }}
          >
            <User size={16} />
            <span>Update Candidate Profile</span>
          </button>
        </div>

        {/* Profile Attributes Strip */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          marginTop: 'var(--space-2)',
          paddingTop: 'var(--space-2)',
          borderTop: '1px solid var(--border-light)'
        }}>
          <span style={{ 
            backgroundColor: 'var(--surface-subtle)', 
            padding: '4px 10px', 
            borderRadius: 'var(--radius-sm)', 
            fontSize: '0.78125rem',
            border: '1px solid var(--border-light)',
            color: 'var(--text)'
          }}>
            Age: <strong>{profile.age} Years</strong>
          </span>
          <span style={{ 
            backgroundColor: 'var(--color-info-bg)', 
            color: 'var(--color-info-text)',
            padding: '4px 10px', 
            borderRadius: 'var(--radius-sm)', 
            fontSize: '0.78125rem',
            border: '1px solid var(--color-info-border)',
            fontWeight: 600
          }}>
            Category: {profile.category}
          </span>
          <span style={{ 
            backgroundColor: 'var(--surface-subtle)', 
            padding: '4px 10px', 
            borderRadius: 'var(--radius-sm)', 
            fontSize: '0.78125rem',
            border: '1px solid var(--border-light)',
            color: 'var(--text)'
          }}>
            Qualification: <strong>{profile.education_level} ({profile.degree})</strong>
          </span>
          <span style={{ 
            backgroundColor: 'var(--surface-subtle)', 
            padding: '4px 10px', 
            borderRadius: 'var(--radius-sm)', 
            fontSize: '0.78125rem',
            border: '1px solid var(--border-light)',
            color: 'var(--text)'
          }}>
            Home State: <strong>{profile.home_state}</strong>
          </span>
          <span style={{ 
            backgroundColor: 'var(--color-success-bg)', 
            color: 'var(--color-success-text)',
            padding: '4px 10px', 
            borderRadius: 'var(--radius-sm)', 
            fontSize: '0.78125rem',
            border: '1px solid var(--color-success-border)'
          }}>
            Relocation: <strong>{profile.willing_to_relocate ? 'Pan-India Posts Accepted' : 'Home State Only'}</strong>
          </span>
        </div>
      </div>

      {/* Recommendations Feed */}
      <div>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: 'var(--space-2)' 
        }}>
          <h3 style={{ 
            fontFamily: 'var(--font-heading)', 
            fontSize: '1.1875rem', 
            fontWeight: 700, 
            color: 'var(--primary)',
            margin: 0
          }}>
            Ranked Candidate Matches ({matches.length})
          </h3>

          <button 
            onClick={() => fetchMatches(profile)}
            className="btn btn-subtle"
            style={{ fontSize: '0.8125rem', gap: '6px', minHeight: 38, padding: '0 12px' }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Recalculate Matches</span>
          </button>
        </div>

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
              Applying statutory age relaxations and qualification eligibility checks...
            </p>
          </div>
        ) : error ? (
          <div style={{ 
            backgroundColor: 'var(--surface-main)', 
            border: '1px solid var(--color-error-border)', 
            borderRadius: 'var(--radius-lg)', 
            padding: 'var(--space-3)', 
            textAlign: 'center' 
          }}>
            <AlertCircle size={32} color="var(--color-error)" style={{ margin: '0 auto 8px' }} />
            <p style={{ color: 'var(--color-error)', margin: '0 0 12px', fontWeight: 600 }}>{error}</p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
              <button onClick={() => fetchMatches(profile)} className="btn btn-cta" style={{ minHeight: 38 }}>
                <RefreshCw size={14} /> Retry Matches
              </button>
              <button onClick={onOpenProfile} className="btn btn-subtle" style={{ minHeight: 38 }}>
                Edit Profile
              </button>
            </div>
          </div>
        ) : matches.length === 0 ? (
          <div style={{
            backgroundColor: 'var(--surface-main)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-4)',
            textAlign: 'center'
          }}>
            <p style={{ color: 'var(--text)', opacity: 0.8, marginBottom: '12px' }}>
              No candidate match records available yet. Update your profile or recalculate.
            </p>
            <button onClick={onOpenProfile} className="btn btn-cta" style={{ minHeight: 40 }}>
              Update Candidate Profile
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {matches.map((item) => {
              const opp = item.opportunity;
              const isHighMatch = item.match_score >= 80;

              return (
                <div 
                  key={opp.id} 
                  style={{
                    backgroundColor: 'var(--surface-main)',
                    border: '1px solid var(--border-light)',
                    borderLeft: `4px solid ${item.is_eligible ? (isHighMatch ? 'var(--color-success)' : 'var(--cta)') : 'var(--text-muted)'}`,
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-2)',
                    boxShadow: 'var(--shadow-xs)'
                  }}
                >
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-start', 
                    gap: '16px',
                    flexWrap: 'wrap'
                  }}>
                    <div style={{ flex: '1 1 320px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                        {item.is_eligible ? (
                          <span style={{
                            backgroundColor: isHighMatch ? 'var(--color-success-bg)' : 'var(--color-info-bg)',
                            color: isHighMatch ? 'var(--color-success-text)' : 'var(--color-info-text)',
                            border: `1px solid ${isHighMatch ? 'var(--color-success-border)' : 'var(--color-info-border)'}`,
                            borderRadius: 'var(--radius-full)',
                            padding: '2px 10px',
                            fontSize: '0.75rem',
                            fontWeight: 700
                          }}>
                            {item.match_score}% Match Score
                          </span>
                        ) : (
                          <span style={{
                            backgroundColor: 'var(--color-error-bg)',
                            color: 'var(--color-error)',
                            border: '1px solid var(--color-error-border)',
                            borderRadius: 'var(--radius-full)',
                            padding: '2px 10px',
                            fontSize: '0.75rem',
                            fontWeight: 600
                          }}>
                            Not Eligible
                          </span>
                        )}

                        {opp.is_hidden_gem && (
                          <span className="badge-gem">
                            <Sparkles size={11} /> 💎 Low-Visibility Gem
                          </span>
                        )}

                        <span className="badge-tier">{opp.category_tier}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text)', opacity: 0.7 }}>
                          {opp.government_level}
                        </span>
                      </div>

                      <h4 style={{ 
                        fontFamily: 'var(--font-heading)', 
                        fontSize: '1.0625rem', 
                        fontWeight: 700, 
                        color: 'var(--primary)',
                        margin: '0 0 4px'
                      }}>
                        {opp.title}
                      </h4>

                      <div style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.8 }}>
                        {opp.organization} • {(opp.vacancies_count ?? 0).toLocaleString()} Posts • Deadline: <strong>{opp.application_deadline}</strong> ({opp.days_remaining >= 0 ? `${opp.days_remaining}d left` : 'Closed'})
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                      <button 
                        onClick={() => onStartPrep(opp)}
                        className="btn btn-prep"
                        style={{ minHeight: 40, padding: '0 14px', fontSize: '0.8125rem' }}
                      >
                        <BookOpen size={14} />
                        <span>Prep Cockpit</span>
                      </button>
                      <button 
                        onClick={() => onSelectOpportunity(opp)}
                        className="btn btn-subtle"
                        style={{ minHeight: 40, padding: '0 14px', fontSize: '0.8125rem' }}
                      >
                        <span>Details</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Why Eligible / Match Breakdown Matrix */}
                  <div style={{
                    marginTop: '12px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                    gap: '12px',
                    backgroundColor: 'var(--surface-subtle)',
                    padding: '12px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.78125rem'
                  }}>
                    {/* Eligibility Analysis */}
                    <div>
                      <span style={{ 
                        fontWeight: 700, 
                        color: 'var(--color-success)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '6px', 
                        marginBottom: '4px' 
                      }}>
                        <CheckCircle2 size={13} /> Why you are eligible:
                      </span>
                      {item.eligibility_reasons.map((r, i) => (
                        <div key={i} style={{ color: 'var(--text)', opacity: 0.85, marginBottom: '2px' }}>• {r}</div>
                      ))}
                    </div>

                    {/* Preference Fit */}
                    <div>
                      <span style={{ 
                        fontWeight: 700, 
                        color: 'var(--cta)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '6px', 
                        marginBottom: '4px' 
                      }}>
                        <Sparkles size={13} /> Why this matches you:
                      </span>
                      {item.preference_reasons.map((r, i) => (
                        <div key={i} style={{ color: 'var(--text)', opacity: 0.85, marginBottom: '2px' }}>• {r}</div>
                      ))}
                    </div>

                    {/* Considerations */}
                    {item.concerns.length > 0 && (
                      <div>
                        <span style={{ 
                          fontWeight: 700, 
                          color: item.is_eligible ? '#D97706' : 'var(--color-error)', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '6px', 
                          marginBottom: '4px' 
                        }}>
                          <AlertCircle size={13} /> Things to consider:
                        </span>
                        {item.concerns.map((c, i) => (
                          <div key={i} style={{ color: 'var(--text)', opacity: 0.75, marginBottom: '2px' }}>• {c}</div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
