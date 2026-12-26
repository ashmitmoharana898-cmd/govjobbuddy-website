import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  BookOpen,
  Download,
  CheckSquare,
  Square,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Layers,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { fetchPreparationDossier, saveUserPrepProgress } from '../services/api';

function loadSavedTopics(storageKey) {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

export default function PreparationCockpit({ opportunity, currentUser = null, onClose }) {
  const [dossier, setDossier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('syllabus'); // syllabus, pyq, resources, planner
  const [expandedSubjects, setExpandedSubjects] = useState({});
  const [studyDays, setStudyDays] = useState(90);
  const [hoursPerDay, setHoursPerDay] = useState(4);

  const storageKey = `prep_progress_${opportunity.id}`;
  const [completedTopics, setCompletedTopics] = useState(() => loadSavedTopics(storageKey));

  useEffect(() => {
    setCompletedTopics(loadSavedTopics(storageKey));
  }, [storageKey]);

  const loadDossier = useCallback((signal) => {
    setLoading(true);
    setError(null);
    fetchPreparationDossier(opportunity.id, { signal })
      .then((data) => {
        if (!signal?.aborted) {
          setDossier(data);
          if (data.syllabus_tree && data.syllabus_tree[0]?.subjects) {
            const initialExpanded = {};
            data.syllabus_tree[0].subjects.forEach((_, idx) => {
              initialExpanded[`0_${idx}`] = true;
            });
            setExpandedSubjects(initialExpanded);
          }
          setLoading(false);
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError' && !err.isNetworkError) return;
        if (!signal?.aborted) {
          setError(err?.message || 'Failed to load preparation dossier');
          setLoading(false);
        }
      });
  }, [opportunity.id]);

  useEffect(() => {
    const controller = new AbortController();
    loadDossier(controller.signal);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      controller.abort();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [loadDossier, onClose]);

  const toggleTopicCheck = (topicKey) => {
    const nextState = { ...completedTopics, [topicKey]: !completedTopics[topicKey] };
    setCompletedTopics(nextState);
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota errors
    }

    if (currentUser?.isLoggedIn) {
      const doneList = Object.entries(nextState)
        .filter(([, checked]) => Boolean(checked))
        .map(([k]) => k);
      saveUserPrepProgress(opportunity.id, doneList).catch((err) => {
        console.warn('Background prep progress sync failed:', err?.message);
      });
    }

    if (!completedTopics[topicKey]) {
      confetti({
        particleCount: 25,
        spread: 45,
        origin: { y: 0.8 },
        colors: ['#0369A1', '#3B82F6', '#16A34A'],
      });
    }
  };

  const toggleSubjectExpand = (subKey) => {
    setExpandedSubjects(prev => ({ ...prev, [subKey]: !prev[subKey] }));
  };

  let totalTopicsCount = 0;
  let completedCount = 0;
  if (dossier?.syllabus_tree) {
    dossier.syllabus_tree.forEach((stage, sIdx) => {
      stage.subjects?.forEach((subj, subIdx) => {
        subj.topics?.forEach((top, topIdx) => {
          totalTopicsCount += 1;
          const k = `${sIdx}_${subIdx}_${topIdx}`;
          if (completedTopics[k]) completedCount += 1;
        });
      });
    });
  }
  const progressPercent = totalTopicsCount > 0 ? Math.round((completedCount / totalTopicsCount) * 100) : 0;

  if (loading) {
    return (
      <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
        <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: 540, padding: '48px', textAlign: 'center' }}>
          <div style={{ display: 'inline-block', width: 36, height: 36, border: '3px solid var(--cta)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          <p style={{ marginTop: '16px', color: 'var(--text)', opacity: 0.75, fontSize: '0.9375rem' }}>
            Compiling structured syllabus and study intelligence...
          </p>
        </div>
      </div>
    );
  }

  if (error || !dossier) {
    return (
      <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
        <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: 500, padding: '36px', textAlign: 'center' }}>
          <AlertCircle size={40} color="var(--color-error)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ margin: '0 0 8px', color: 'var(--primary)', fontSize: '1.25rem' }}>Unable to Load Preparation Dossier</h3>
          <p style={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.875rem', marginBottom: '24px', lineHeight: 1.5 }}>
            {error || 'Syllabus and study materials are being structured or verified for this notification.'}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button onClick={() => loadDossier()} className="btn btn-cta" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <RefreshCw size={14} /> Retry
            </button>
            <button onClick={onClose} className="btn btn-subtle">
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: 940, maxHeight: '92vh' }}>
        {/* Cockpit Top Bar */}
        <div style={{
          padding: 'var(--space-3)',
          borderBottom: '1px solid var(--border-light)',
          background: 'var(--surface-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span className="badge badge-info" style={{ fontWeight: 700 }}>
                <BookOpen size={12} /> PREPARATION INTELLIGENCE COCKPIT
              </span>
              <span className="badge badge-neutral">{opportunity.category_tier}</span>
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 600, margin: 0 }}>
              {opportunity.title}
            </h2>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.75, marginTop: '2px' }}>
              {opportunity.organization} • Target Exam: {opportunity.exam_date || 'Upcoming 2026 Cycle'}
            </div>
          </div>

          <button onClick={onClose} className="btn-icon" aria-label="Close preparation cockpit">
            <X size={20} />
          </button>
        </div>

        {/* Progress Tracker Bar */}
        <div style={{
          padding: '10px var(--space-3)',
          background: 'var(--surface-main)',
          borderBottom: '1px solid var(--border-light)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text)', minWidth: 160 }}>
            Syllabus Mastered: {completedCount}/{totalTopicsCount} ({progressPercent}%)
          </div>
          <div style={{ flex: 1, height: 8, background: 'var(--surface-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
            <div style={{
              width: `${progressPercent}%`,
              height: '100%',
              backgroundColor: 'var(--color-success)',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-light)',
          padding: '0 var(--space-3)',
          background: 'var(--surface-main)',
          gap: '16px',
          overflowX: 'auto'
        }}>
          {[
            { id: 'syllabus', label: '1. Syllabus Hierarchy Checklist' },
            { id: 'pyq', label: '2. Curated PYQs & Trends' },
            { id: 'resources', label: '3. Ranked Study Materials' },
            { id: 'planner', label: '4. Adaptive Timetable' }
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

        {/* Body Content */}
        <div style={{ padding: 'var(--space-3)', maxHeight: '60vh', overflowY: 'auto' }}>
          {loading && (
            <div style={{ textAlign: 'center', padding: '48px' }}>
              <div style={{ display: 'inline-block', width: 36, height: 36, border: '3px solid var(--cta)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              <p style={{ marginTop: '16px', color: 'var(--text)', opacity: 0.75 }}>Compiling syllabus and study resources...</p>
            </div>
          )}

          {!loading && dossier && (
            <>
              {/* TAB 1: SYLLABUS CHECKLIST */}
              {activeTab === 'syllabus' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.75, marginBottom: '8px' }}>
                    Check off topics as you complete them. Progress is automatically saved locally.
                  </div>

                  {dossier.syllabus_tree?.map((stage, stageIdx) => (
                    <div key={stageIdx} className="clean-card" style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>
                        <Layers size={18} color="var(--cta)" />
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, margin: 0 }}>
                          {stage.stage_name}
                        </h3>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {stage.subjects?.map((subj, subjIdx) => {
                          const subKey = `${stageIdx}_${subjIdx}`;
                          const isExpanded = expandedSubjects[subKey];

                          return (
                            <div key={subjIdx} style={{
                              background: 'var(--surface-subtle)',
                              borderRadius: 'var(--radius-md)',
                              overflow: 'hidden',
                              border: '1px solid var(--border-light)'
                            }}>
                              {/* Subject Header */}
                              <div 
                                onClick={() => toggleSubjectExpand(subKey)}
                                style={{
                                  padding: '10px 14px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  cursor: 'pointer'
                                }}
                              >
                                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                                  {subj.subject_name}
                                </span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text)', opacity: 0.7 }}>
                                    {subj.topics?.length} Topics
                                  </span>
                                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                </div>
                              </div>

                              {/* Topics List */}
                              {isExpanded && (
                                <div style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: '8px', background: 'var(--surface-main)' }}>
                                  {subj.topics?.map((topic, topicIdx) => {
                                    const topicKey = `${stageIdx}_${subjIdx}_${topicIdx}`;
                                    const isDone = completedTopics[topicKey];

                                    return (
                                      <div 
                                        key={topicIdx}
                                        style={{
                                          padding: '10px',
                                          borderRadius: 'var(--radius-sm)',
                                          background: isDone ? 'var(--color-success-bg)' : 'var(--surface-subtle)',
                                          border: isDone ? '1px solid var(--color-success-border)' : '1px solid var(--border-light)',
                                          display: 'flex',
                                          alignItems: 'flex-start',
                                          gap: '10px'
                                        }}
                                      >
                                        <button 
                                          onClick={() => toggleTopicCheck(topicKey)}
                                          style={{
                                            background: 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            color: isDone ? 'var(--color-success)' : 'var(--text)',
                                            marginTop: '2px',
                                            padding: 0
                                          }}
                                          aria-label={`Mark ${topic.topic_name} as ${isDone ? 'incomplete' : 'completed'}`}
                                        >
                                          {isDone ? <CheckSquare size={18} /> : <Square size={18} />}
                                        </button>

                                        <div style={{ flex: 1 }}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                            <span style={{
                                              fontSize: '0.875rem',
                                              fontWeight: 600,
                                              textDecoration: isDone ? 'line-through' : 'none'
                                            }}>
                                              {topic.topic_name}
                                            </span>
                                            {topic.weightage === 'High' && (
                                              <span className="badge badge-urgent">
                                                High Weightage
                                              </span>
                                            )}
                                            {topic.frequency === 'Frequently Tested' && (
                                              <span className="badge badge-gem">
                                                Frequently Tested
                                              </span>
                                            )}
                                          </div>

                                          {topic.subtopics && (
                                            <div style={{
                                              fontSize: '0.75rem',
                                              color: 'var(--text)',
                                              opacity: 0.75,
                                              marginTop: '4px',
                                              display: 'flex',
                                              flexWrap: 'wrap',
                                              gap: '4px'
                                            }}>
                                              {topic.subtopics.map((sub, sidx) => (
                                                <span key={sidx} style={{ background: 'var(--surface-main)', padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border-light)' }}>
                                                  {sub}
                                                </span>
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
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 2: PYQS */}
              {activeTab === 'pyq' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(!dossier.pyq_collection || dossier.pyq_collection.length === 0) ? (
                    <div className="clean-card" style={{ padding: '24px', textAlign: 'center', color: 'var(--text)', opacity: 0.75 }}>
                      Previous-year official question papers are pending verification for this notification.
                    </div>
                  ) : dossier.pyq_collection.map((pyq, idx) => (
                    <div key={idx} className="clean-card" style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <span className="badge badge-neutral">Year {pyq.year}</span>
                            <span className="badge badge-verified">{pyq.source}</span>
                            <span className="badge badge-gem">
                              Difficulty: {pyq.difficulty_rating}
                            </span>
                          </div>
                          <h4 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                            {pyq.paper_name}
                          </h4>
                        </div>

                        {pyq.download_url && (
                          <a 
                            href={pyq.download_url} 
                            target="_blank" 
                            rel="noreferrer"
                            className="btn btn-subtle"
                            style={{ minHeight: 40, fontSize: '0.8125rem' }}
                          >
                            <Download size={15} />
                            Download Paper
                          </a>
                        )}
                      </div>

                      {pyq.repeated_concepts && (
                        <div style={{ marginTop: '12px', background: 'var(--surface-subtle)', padding: '10px 12px', borderRadius: 'var(--radius-sm)' }}>
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--cta)', display: 'block', marginBottom: '4px' }}>
                            REPEATED CONCEPTS IDENTIFIED:
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                            {pyq.repeated_concepts.map((concept, cidx) => (
                              <span key={cidx} style={{ fontSize: '0.75rem', background: 'var(--surface-main)', padding: '2px 8px', borderRadius: 4, border: '1px solid var(--border-light)' }}>
                                • {concept}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 3: RANKED STUDY MATERIALS */}
              {activeTab === 'resources' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                  {(!dossier.ranked_resources || Object.keys(dossier.ranked_resources).length === 0) ? (
                    <div className="clean-card" style={{ padding: '24px', textAlign: 'center', color: 'var(--text)', opacity: 0.75 }}>
                      Curated study resources are being compiled for this exam.
                    </div>
                  ) : Object.entries(dossier.ranked_resources).map(([tierKey, item]) => {
                    if (!item) return null;
                    const displayTitle = item.title || item.channel || item.platform || tierKey.replace(/_/g, ' ');
                    const displayMeta = item.author_publisher || item.type || '';
                    const resourceUrl = item.link || item.playlist_url;
                    return (
                      <div key={tierKey} className="clean-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column' }}>
                        <span className="badge badge-info" style={{ alignSelf: 'flex-start', textTransform: 'uppercase', marginBottom: '8px' }}>
                          {tierKey.replace(/_/g, ' ')}
                        </span>
                        <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, margin: '0 0 4px 0' }}>
                          {displayTitle}
                        </h4>
                        {displayMeta && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--cta)', fontWeight: 600, marginBottom: '6px' }}>
                            {displayMeta}
                          </div>
                        )}
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text)', opacity: 0.8, margin: '0 0 12px 0', flex: 1 }}>
                          {item.why_recommended}
                        </p>
                        {resourceUrl && (
                          <a
                            href={resourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-outline"
                            style={{ minHeight: 38, fontSize: '0.78125rem', alignSelf: 'flex-start' }}
                          >
                            Access Resource <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 4: ADAPTIVE TIMETABLE */}
              {activeTab === 'planner' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div className="clean-card" style={{ padding: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                      <div className="form-group">
                        <label htmlFor="planner-days" className="form-label">Preparation Horizon</label>
                        <select 
                          id="planner-days"
                          value={studyDays}
                          onChange={e => setStudyDays(Number(e.target.value))}
                          className="form-select"
                        >
                          <option value={30}>30 Days (Fast Revision)</option>
                          <option value={60}>60 Days (Fast-Track Prep)</option>
                          <option value={90}>90 Days (Recommended Comprehensive)</option>
                          <option value={180}>180 Days (Deep Foundation Mastery)</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label htmlFor="planner-hours" className="form-label">Daily Available Study Hours</label>
                        <select 
                          id="planner-hours"
                          value={hoursPerDay}
                          onChange={e => setHoursPerDay(Number(e.target.value))}
                          className="form-select"
                        >
                          <option value={2}>2 Hours/Day (Working Professional)</option>
                          <option value={4}>4 Hours/Day (Standard Routine)</option>
                          <option value={6}>6 Hours/Day (Full-Time Aspirant)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="clean-card" style={{ padding: '14px', borderLeft: '4px solid var(--cta)' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--cta)' }}>
                        PHASE 1: CORE FOUNDATION & HIGH WEIGHTAGE (Days 1 to {Math.round(studyDays * 0.45)})
                      </div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, marginTop: '4px' }}>
                        Master high-weightage topics and core concepts ({hoursPerDay * Math.round(studyDays * 0.45)} total hours)
                      </div>
                    </div>

                    <div className="clean-card" style={{ padding: '14px', borderLeft: '4px solid var(--color-warning)' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#B45309' }}>
                        PHASE 2: PYQ DRILLS & MOCK TESTS (Days {Math.round(studyDays * 0.45) + 1} to {Math.round(studyDays * 0.75)})
                      </div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, marginTop: '4px' }}>
                        Solve 5 years of official question papers and timed sectional tests
                      </div>
                    </div>

                    <div className="clean-card" style={{ padding: '14px', borderLeft: '4px solid var(--color-success)' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-success)' }}>
                        PHASE 3: FULL MOCK SIMULATION & WEAK SPOT REVIEW (Days {Math.round(studyDays * 0.75) + 1} to {studyDays})
                      </div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, marginTop: '4px' }}>
                        Bi-weekly full CBT mocks matching exam timings and rapid formula revision
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Cockpit Footer */}
        <div style={{
          padding: 'var(--space-2) var(--space-3)',
          borderTop: '1px solid var(--border-light)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'var(--surface-subtle)'
        }}>
          <button onClick={onClose} className="btn btn-subtle" style={{ minHeight: 44 }}>
            Close Cockpit
          </button>
        </div>
      </div>
    </div>
  );
}
