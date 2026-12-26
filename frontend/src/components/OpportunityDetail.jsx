import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  ShieldCheck,
  BookOpen,
  ExternalLink,
  Sparkles,
  FileText,
  TrendingUp,
  RotateCcw,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { fetchOpportunityDetail } from '../services/api';
import { getApproximatePayRange, formatDate } from '../utils/formatters';

export default function OpportunityDetail({ opportunityId, onClose, onStartPrep }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // overview, eligibility, exam_cutoffs, sources

  const loadDetail = useCallback((signal) => {
    setLoading(true);
    setError(null);
    fetchOpportunityDetail(opportunityId, { signal })
      .then((data) => {
        if (!signal?.aborted) {
          setDetail(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError' && !err.isNetworkError) return;
        if (!signal?.aborted) {
          setError(err?.message || 'Opportunity data unavailable');
          setLoading(false);
        }
      });
  }, [opportunityId]);

  useEffect(() => {
    const controller = new AbortController();
    loadDetail(controller.signal);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      controller.abort();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [loadDetail, onClose]);

  if (loading) {
    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ padding: '48px', textAlign: 'center' }}>
          <div style={{ display: 'inline-block', width: 36, height: 36, border: '3px solid var(--cta)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          <p style={{ marginTop: '16px', color: 'var(--text)', opacity: 0.75 }}>Retrieving verified opportunity intelligence...</p>
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
        <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: 480, padding: '32px', textAlign: 'center' }}>
          <AlertCircle size={36} color="var(--color-error)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ margin: '0 0 8px' }}>Failed to load intelligence dossier</h3>
          <p style={{ color: 'var(--color-error)', margin: '0 0 20px', fontSize: '0.875rem' }}>{error || 'Opportunity data unavailable'}</p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button onClick={() => loadDetail()} className="btn btn-cta" style={{ minHeight: 40 }}>
              <RefreshCw size={14} /> Retry
            </button>
            <button onClick={onClose} className="btn btn-subtle" style={{ minHeight: 40 }}>Close</button>
          </div>
        </div>
      </div>
    );
  }

  const { eligibility, exam_structure, cutoffs, sources } = detail;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: 840 }}>
        {/* Modal Header */}
        <div style={{
          padding: 'var(--space-3)',
          borderBottom: '1px solid var(--border-light)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          background: 'var(--surface-subtle)'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge badge-neutral">{detail.category_tier}</span>
              <span className="badge badge-verified">
                <ShieldCheck size={12} /> {detail.verification_status}
              </span>
              {detail.is_hidden_gem && (
                <span className="badge badge-gem">
                  <Sparkles size={11} /> 💎 Low-Visibility Gem
                </span>
              )}
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 600, margin: 0, lineHeight: 1.3 }}>
              {detail.title}
            </h2>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.75, marginTop: '4px' }}>
              {detail.organization} {detail.department ? `• ${detail.department}` : ''}
            </div>
          </div>

          <button onClick={onClose} className="btn-icon" aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {/* Modal Tabs Navigation */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-light)',
          padding: '0 var(--space-3)',
          background: 'var(--surface-main)',
          gap: '16px',
          overflowX: 'auto'
        }}>
          {[
            { id: 'overview', label: 'Overview & Vacancies' },
            { id: 'eligibility', label: 'Eligibility & Age Rules' },
            { id: 'exam_cutoffs', label: 'Exam Pattern & Cutoffs' },
            { id: 'sources', label: 'Official Verification Audit' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === tab.id ? '2px solid var(--cta)' : '2px solid transparent',
                padding: '12px 4px',
                color: activeTab === tab.id ? 'var(--cta)' : 'var(--text)',
                fontWeight: activeTab === tab.id ? 700 : 500,
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal Body Content */}
        <div style={{ padding: 'var(--space-3)', maxHeight: '60vh', overflowY: 'auto' }}>
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {detail.hidden_gem_rationale && (
                <div style={{
                  background: 'var(--color-warning-bg)',
                  border: '1px solid var(--color-warning-border)',
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text)',
                  fontSize: '0.85rem'
                }}>
                  <div style={{ fontWeight: 700, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px', color: '#B45309' }}>
                    <Sparkles size={16} /> Discovery Intelligence Note:
                  </div>
                  {detail.hidden_gem_rationale}
                </div>
              )}

              {/* Vacancy Breakdown */}
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px' }}>
                  Vacancy Distribution (Total: {(detail.vacancies_count ?? 0).toLocaleString()} Posts)
                </h4>
                {detail.vacancies_breakdown ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: '8px' }}>
                    {Object.entries(detail.vacancies_breakdown).map(([cat, count]) => (
                      <div key={cat} style={{ background: 'var(--surface-subtle)', padding: '10px', borderRadius: 'var(--radius-sm)', textAlign: 'center', border: '1px solid var(--border-light)' }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.7, fontWeight: 700 }}>{cat}</div>
                        <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--primary)', marginTop: '2px' }}>{count}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text)', fontSize: '0.85rem' }}>Total announced vacancies: {(detail.vacancies_count ?? 0).toLocaleString()}</p>
                )}
              </div>

              {/* Key Timeline & Compensation Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div className="clean-card" style={{ padding: '12px 14px', minWidth: 0, overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600 }}>APPLICATION WINDOW</div>
                  <div style={{ fontWeight: 700, marginTop: '4px', fontSize: '0.875rem', wordBreak: 'break-word' }}>
                    {formatDate(detail.application_start_date)} → {formatDate(detail.application_deadline)}
                  </div>
                  <div style={{ fontSize: '0.78125rem', color: detail.days_remaining <= 7 ? 'var(--color-error)' : 'var(--cta)', marginTop: '2px', fontWeight: 600 }}>
                    {detail.days_remaining >= 0 ? `${detail.days_remaining} days remaining` : 'Application Closed'}
                  </div>
                </div>

                <div className="clean-card" style={{ padding: '12px 14px', minWidth: 0, overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600 }}>APPROXIMATE PAY RANGE</div>
                  <div style={{ fontWeight: 700, marginTop: '4px', fontSize: '0.875rem', color: 'var(--primary)', wordBreak: 'break-word' }}>
                    {getApproximatePayRange(detail)}
                  </div>
                  <div style={{ fontSize: '0.78125rem', color: 'var(--cta)', opacity: 0.9, marginTop: '2px', fontWeight: 600 }}>
                    Official Cadre ({detail.category_tier})
                  </div>
                </div>

                <div className="clean-card" style={{ padding: '12px 14px', minWidth: 0, overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600 }}>POSTING LOCATION</div>
                  <div style={{ fontWeight: 700, marginTop: '4px', fontSize: '0.875rem', wordBreak: 'break-word' }}>
                    {detail.location}
                  </div>
                  <div style={{ fontSize: '0.78125rem', color: 'var(--text)', opacity: 0.75, marginTop: '2px' }}>
                    Scope: {detail.state || 'Pan-India'}
                  </div>
                </div>

                <div className="clean-card" style={{ padding: '12px 14px', minWidth: 0, overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600 }}>TARGET EXAM DATE</div>
                  <div style={{ fontWeight: 700, marginTop: '4px', fontSize: '0.875rem', wordBreak: 'break-word' }}>
                    {formatDate(detail.exam_date) || 'To Be Announced'}
                  </div>
                  <div style={{ fontSize: '0.78125rem', color: 'var(--color-success)', marginTop: '2px', fontWeight: 600 }}>
                    {detail.language_accessibility}
                  </div>
                </div>
              </div>

              {/* Recruitment Cadence & Recurring Exam Cycle Roadmap */}
              <div style={{
                background: 'rgba(3, 105, 161, 0.04)',
                border: '1px solid rgba(3, 105, 161, 0.15)',
                borderRadius: 'var(--radius-md)',
                padding: '14px 16px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--cta)', fontWeight: 700, fontSize: '0.9rem' }}>
                  <RotateCcw size={16} /> Recruitment Cadence & Recurring Exam Cycle
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600 }}>FREQUENCY</div>
                    <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--primary)', marginTop: '2px' }}>
                      {detail.recurrence_cycle || 'Every Year (Annual)'}
                    </div>
                    <div style={{ fontSize: '0.78125rem', color: 'var(--text)', opacity: 0.8, marginTop: '2px' }}>
                      {detail.cycle_frequency || 'Fixed periodic recruitment calendar'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.7, fontWeight: 600 }}>NEXT EXPECTED CYCLE / BATCH</div>
                    <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--cta)', marginTop: '2px' }}>
                      {detail.next_expected_cycle || 'Official announcement pending'}
                    </div>
                    <div style={{ fontSize: '0.78125rem', color: 'var(--text)', opacity: 0.8, marginTop: '2px' }}>
                      Plan preparation runway early so you never miss recurring batches.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ELIGIBILITY & AGE */}
          {activeTab === 'eligibility' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {eligibility ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div className="clean-card" style={{ padding: '16px' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.7, fontWeight: 700 }}>STANDARD AGE LIMIT</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)', marginTop: '4px' }}>
                        {eligibility.min_age} to {eligibility.max_age} Years
                      </div>
                      <div style={{ fontSize: '0.78125rem', color: 'var(--text)', opacity: 0.75, marginTop: '4px' }}>
                        Base requirement for General / UR
                      </div>
                    </div>

                    <div className="clean-card" style={{ padding: '16px' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.7, fontWeight: 700 }}>MINIMUM EDUCATION REQUIRED</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--cta)', marginTop: '4px' }}>
                        {eligibility.education_level}
                      </div>
                      <div style={{ fontSize: '0.78125rem', color: 'var(--text)', opacity: 0.75, marginTop: '4px' }}>
                        {eligibility.min_percentage_required ? `Requires minimum ${eligibility.min_percentage_required}%` : 'Passing marks in qualifying degree'}
                      </div>
                    </div>
                  </div>

                  {/* Category Relaxation Matrix */}
                  <div className="clean-card" style={{ padding: '16px' }}>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '12px' }}>
                      Statutory Age Relaxation Standards
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px' }}>
                      {eligibility.age_relaxation_rules && Object.entries(eligibility.age_relaxation_rules).map(([cat, years]) => (
                        <div key={cat} style={{ background: 'var(--surface-subtle)', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.75, display: 'block' }}>{cat}</span>
                          <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--cta)' }}>
                            +{years} Yrs (Max {eligibility.max_age + years})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Accepted Degrees */}
                  <div className="clean-card" style={{ padding: '16px' }}>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '10px' }}>
                      Accepted Degrees & Qualifications
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {eligibility.degrees_accepted?.map(deg => (
                        <span key={deg} className="badge badge-neutral" style={{ padding: '6px 12px', fontSize: '0.8125rem' }}>
                          ✓ {deg}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <p style={{ color: 'var(--text)', opacity: 0.75 }}>Eligibility details pending notification.</p>
              )}
            </div>
          )}

          {/* TAB 3: EXAM PATTERN & CUTOFFS */}
          {activeTab === 'exam_cutoffs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {/* Exam Stages */}
              {exam_structure && (
                <div className="clean-card" style={{ padding: '16px' }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '12px' }}>
                    Exam Stages & Selection Architecture
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {exam_structure.stages?.map((stage, idx) => (
                      <div key={idx} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'var(--surface-subtle)',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-light)'
                      }}>
                        <div>
                          <strong style={{ fontSize: '0.875rem' }}>{stage.stage || stage.name}</strong>
                          <div style={{ fontSize: '0.78125rem', color: 'var(--text)', opacity: 0.75 }}>
                            {stage.name} ({stage.duration})
                          </div>
                        </div>
                        <span className="badge badge-info">{stage.marks} Marks</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: '12px', display: 'flex', gap: '20px', fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.8 }}>
                    <span><strong>Negative Marking:</strong> {exam_structure.negative_marking}</span>
                    <span>•</span>
                    <span><strong>Mode:</strong> {exam_structure.mode}</span>
                  </div>
                </div>
              )}

              {/* STRICT CUTOFF RESEARCH */}
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <TrendingUp size={18} color="var(--cta)" /> Cutoff Research (Official vs. Estimated)
                </h4>

                {/* Expected Cutoff Box (Labeled ESTIMATED — NOT OFFICIAL) */}
                {cutoffs?.expected_cutoff && (
                  <div style={{
                    background: 'var(--color-warning-bg)',
                    border: '1px solid var(--color-warning-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px',
                    marginBottom: '16px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span className="badge badge-gem" style={{ fontWeight: 800 }}>
                        {cutoffs.expected_cutoff.label}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text)', opacity: 0.75 }}>
                        Defensible statistical model
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: '8px', margin: '10px 0' }}>
                      {Object.entries(cutoffs.expected_cutoff.estimated_range || {}).map(([cat, range]) => (
                        <div key={cat} style={{ background: 'var(--surface-main)', padding: '8px', borderRadius: 'var(--radius-sm)', textAlign: 'center', border: '1px solid var(--border-light)' }}>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text)', opacity: 0.7, display: 'block' }}>{cat}</span>
                          <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#B45309' }}>{range}</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ fontSize: '0.8125rem', color: 'var(--text)', marginTop: '8px', lineHeight: 1.4 }}>
                      <strong>Evidence & Methodology:</strong> {cutoffs.expected_cutoff.rationale}
                    </div>
                  </div>
                )}

                {/* Official Previous Year Cutoffs Table */}
                {cutoffs?.historical_cutoffs && cutoffs.historical_cutoffs.length > 0 && (
                  <div className="clean-card" style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-success)' }}>
                        ✓ OFFICIAL PREVIOUS-YEAR CUTOFF MARKS
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text)', opacity: 0.7 }}>
                        Archived from official gazettes
                      </span>
                    </div>

                    {cutoffs.historical_cutoffs.map((item, idx) => (
                      <div key={idx} style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: idx < cutoffs.historical_cutoffs.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '6px' }}>
                          <span>Year {item.year} — {item.stage}</span>
                          {item.official_source_url && (
                            <a href={item.official_source_url} target="_blank" rel="noreferrer" style={{ color: 'var(--cta)', display: 'flex', alignItems: 'center', gap: '3px', textDecoration: 'none' }}>
                              Official Notice <ExternalLink size={12} />
                            </a>
                          )}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', gap: '8px' }}>
                          {Object.entries(item.category_scores || {}).map(([cat, score]) => (
                            <div key={cat} style={{ background: 'var(--surface-subtle)', padding: '6px 8px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                              <span style={{ fontSize: '0.68rem', color: 'var(--text)', opacity: 0.7, display: 'block' }}>{cat}</span>
                              <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text)' }}>{score}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {/* Empty cutoff fallback */}
                {!cutoffs?.expected_cutoff && (!cutoffs?.historical_cutoffs || cutoffs.historical_cutoffs.length === 0) && (
                  <div className="clean-card" style={{ padding: '16px', fontSize: '0.85rem', color: 'var(--text)', opacity: 0.8 }}>
                    Official cutoff marks and statistical estimates are pending official notification for this cycle.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: OFFICIAL SOURCES */}
          {activeTab === 'sources' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <div className="clean-card" style={{ padding: '16px' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '12px' }}>
                  Verified Primary Sources
                </h4>
                {sources && sources.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {sources.map((src, i) => (
                      <a
                        key={i}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 14px',
                          background: 'var(--surface-subtle)',
                          borderRadius: 'var(--radius-sm)',
                          color: 'var(--text)',
                          textDecoration: 'none',
                          border: '1px solid var(--border-light)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <FileText size={18} color="var(--cta)" />
                          <div>
                            <strong style={{ fontSize: '0.875rem' }}>{src.source_name}</strong>
                            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text)', opacity: 0.7 }}>
                              {src.source_type}
                            </span>
                          </div>
                        </div>
                        <ExternalLink size={15} color="var(--cta)" />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text)', opacity: 0.75 }}>No official source links attached yet.</p>
                )}
              </div>

              <div style={{ background: 'var(--surface-subtle)', padding: '14px', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.85 }}>
                <div><strong>Verification Status:</strong> <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>{detail.verification_status || 'Verified'}</span></div>
                <div><strong>Audit Timestamp:</strong> {detail.last_verified_at && !Number.isNaN(Date.parse(detail.last_verified_at)) ? new Date(detail.last_verified_at).toLocaleString() : 'Pending Check'}</div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div style={{
          padding: 'var(--space-2) var(--space-3)',
          borderTop: '1px solid var(--border-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--surface-subtle)'
        }}>
          <button onClick={onClose} className="btn btn-subtle" style={{ minHeight: 44 }}>
            Close
          </button>

          <button 
            onClick={() => {
              onClose();
              onStartPrep(detail);
            }}
            className="btn btn-cta"
            style={{ minHeight: 44, fontWeight: 700 }}
          >
            <BookOpen size={16} />
            START PREPARATION
          </button>
        </div>
      </div>
    </div>
  );
}
