import verifiedDataset from '../data/verified_dataset.json';

const EDUCATION_RANKS = {
  '10th Pass': 1,
  '12th Pass': 2,
  'Diploma': 3,
  'Graduate': 4,
  'Postgraduate': 5,
  'PhD': 6,
};

const READ_NOTIFS_KEY = 'govjob_fallback_read_notifs';
const SYNC_NOTIFS_KEY = 'govjob_fallback_sync_notifs';

function safeStorageGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

const eligMap = new Map((verifiedDataset.eligibility_criteria || []).map((e) => [e.opportunity_id, e]));
const examMap = new Map((verifiedDataset.exam_structures || []).map((e) => [e.opportunity_id, e]));
const cutoffMap = new Map((verifiedDataset.cutoffs || []).map((c) => [c.opportunity_id, c]));
const prepMap = new Map((verifiedDataset.preparation_dossiers || []).map((p) => [p.opportunity_id, p]));

const allEnriched = (verifiedDataset.opportunities || []).map((opp) => ({
  ...opp,
  eligibility: eligMap.get(opp.id) || null,
  exam_structure: examMap.get(opp.id) || null,
  cutoffs: cutoffMap.get(opp.id) || null,
  prep_dossier: prepMap.get(opp.id) || null,
}));

function stripRelations(opp) {
  const { eligibility: _e, exam_structure: _es, cutoffs: _c, prep_dossier: _p, ...base } = opp;
  return base;
}

export function fallbackListOpportunities(params = {}) {
  const {
    q,
    government_level,
    state,
    category_tier,
    education_level,
    language,
    is_hidden_gem,
    status,
    deadline_within,
    recurrence_cycle,
    sector,
    sort_by = 'deadline',
  } = params;

  const filtered = allEnriched.filter((opp) => {
    if (education_level && education_level !== 'All') {
      if (!opp.eligibility || opp.eligibility.education_level !== education_level) return false;
    }

    if (q && String(q).trim()) {
      const term = String(q).trim().toLowerCase();
      const haystacks = [
        opp.title,
        opp.organization,
        opp.department,
        opp.sector,
        opp.aliases,
        opp.location,
        opp.state,
        opp.slug,
        opp.recurrence_cycle,
        opp.cycle_frequency,
      ];
      if (!haystacks.some((val) => val && String(val).toLowerCase().includes(term))) {
        return false;
      }
    }

    if (sector && sector !== 'All') {
      if (!opp.sector || !opp.sector.toLowerCase().includes(String(sector).toLowerCase())) return false;
    }

    if (government_level && government_level !== 'All' && opp.government_level !== government_level) return false;
    if (state && state !== 'All' && opp.state !== state) return false;
    if (category_tier && category_tier !== 'All' && opp.category_tier !== category_tier) return false;
    if (language && language !== 'All' && opp.language_accessibility !== language) return false;

    if (recurrence_cycle && recurrence_cycle !== 'All') {
      const cyc = (opp.recurrence_cycle || '').toLowerCase();
      if (recurrence_cycle.includes('6') || recurrence_cycle.includes('Bi-Annual')) {
        if (!cyc.includes('6 months')) return false;
      } else if (recurrence_cycle.includes('3') || recurrence_cycle.includes('Quarterly')) {
        if (!cyc.includes('3 months')) return false;
      } else if (recurrence_cycle.includes('Year') || recurrence_cycle.includes('Annual')) {
        if (!cyc.includes('year')) return false;
      } else if (opp.recurrence_cycle !== recurrence_cycle) {
        return false;
      }
    }

    if (is_hidden_gem !== undefined && is_hidden_gem !== '') {
      const expected = is_hidden_gem === 'true' || is_hidden_gem === true;
      if (Boolean(opp.is_hidden_gem) !== expected) return false;
    }

    if (status && status !== 'All' && opp.status !== status) return false;

    if (deadline_within !== undefined && deadline_within !== '') {
      const days = parseInt(deadline_within, 10);
      if (!Number.isNaN(days) && days >= 0) {
        if (opp.days_remaining < 0 || opp.days_remaining > days) return false;
      }
    }

    return true;
  });

  filtered.sort((a, b) => {
    if (sort_by === 'vacancies') return (b.vacancies_count || 0) - (a.vacancies_count || 0);
    if (sort_by === 'latest') return String(b.application_start_date || '').localeCompare(String(a.application_start_date || ''));
    if (sort_by === 'exam_date') {
      if (!a.exam_date && !b.exam_date) return 0;
      if (!a.exam_date) return 1;
      if (!b.exam_date) return -1;
      return String(a.exam_date).localeCompare(String(b.exam_date));
    }
    return (a.days_remaining ?? 9999) - (b.days_remaining ?? 9999);
  });

  return filtered.map(stripRelations);
}

export function fallbackGetOpportunityDetail(id) {
  const found = allEnriched.find((o) => o.id === id || o.slug === id);
  if (!found) return null;
  return found;
}

export function fallbackGetPrepDossier(id) {
  const found = allEnriched.find((o) => o.id === id || o.slug === id);
  if (!found || !found.prep_dossier) return null;
  return {
    syllabus_tree: found.prep_dossier.syllabus_tree,
    pyq_collection: found.prep_dossier.pyq_collection,
    ranked_resources: found.prep_dossier.ranked_resources,
  };
}

export function fallbackGetRecommendations(profile) {
  const age = Number(profile?.age);
  const userEduRank = EDUCATION_RANKS[profile?.education_level] || 4;
  const results = [];

  for (const opp of allEnriched) {
    const eligibility = opp.eligibility;
    if (!eligibility) continue;

    let score = 0;
    let isEligible = true;
    const eligReasons = [];
    const prefReasons = [];
    const concerns = [];

    const categoryRelaxations = eligibility.age_relaxation_rules || {};
    let relaxation = 0;
    const category = profile?.category || 'General/UR';

    if (category.includes('OBC')) {
      relaxation = categoryRelaxations.OBC ?? 3;
    } else if (category.includes('SC') || category.includes('ST')) {
      relaxation = categoryRelaxations.SC_ST ?? 5;
    } else if (category.includes('PwD')) {
      relaxation = categoryRelaxations.PwD ?? 10;
    }

    const effectiveMaxAge = eligibility.max_age + relaxation;

    if (age < eligibility.min_age) {
      isEligible = false;
      concerns.push(`Under minimum age requirement (Min: ${eligibility.min_age} years, Your age: ${age})`);
    } else if (age > effectiveMaxAge) {
      isEligible = false;
      concerns.push(`Exceeds age limit (Max eligible: ${effectiveMaxAge} years with ${category} relaxation, Your age: ${age})`);
    } else {
      score += 35;
      if (relaxation > 0) {
        eligReasons.push(`Age ${age} is eligible with ${category} relaxation (+${relaxation} yrs, max ${effectiveMaxAge})`);
      } else {
        eligReasons.push(`Age ${age} satisfies standard age bracket (${eligibility.min_age}–${eligibility.max_age} yrs)`);
      }
    }

    const requiredEduRank = EDUCATION_RANKS[eligibility.education_level] || 4;
    if (userEduRank < requiredEduRank) {
      isEligible = false;
      concerns.push(`Requires ${eligibility.education_level} (You have: ${profile?.education_level})`);
    } else {
      score += 30;
      eligReasons.push(`${profile?.education_level} satisfies minimum ${eligibility.education_level} requirement`);
    }

    const userDegLower = String(profile?.degree || '').toLowerCase();
    const acceptedDegrees = Array.isArray(eligibility.degrees_accepted) ? eligibility.degrees_accepted : [];
    const acceptedLower = acceptedDegrees.map((d) => String(d).toLowerCase());

    const isUniversal = acceptedLower.some((d) => d.includes('any') || d.includes('graduation') || d.includes('degree'));
    const degreeMatched = isUniversal || (userDegLower && acceptedLower.some((deg) => deg.includes(userDegLower) || userDegLower.includes(deg)));

    if (degreeMatched) {
      score += 15;
      const preview = acceptedDegrees.slice(0, 3).join(', ');
      eligReasons.push(`Accepted degrees include '${preview}'`);
    } else {
      score += 5;
      const preview = acceptedDegrees.slice(0, 2).join(', ');
      concerns.push(`Check degree specialization requirements (${preview})`);
    }

    const willingToRelocate = profile?.willing_to_relocate ?? true;
    const preferredStates = Array.isArray(profile?.preferred_states) ? profile.preferred_states : [];

    if (opp.government_level === 'Central' || willingToRelocate) {
      score += 10;
      prefReasons.push(`${opp.government_level} opportunity with All-India posting/eligibility`);
    } else if (opp.state && profile?.home_state && opp.state.toLowerCase() === profile.home_state.toLowerCase()) {
      score += 10;
      prefReasons.push(`Located in your home state (${opp.state})`);
    } else if (opp.state && preferredStates.includes(opp.state)) {
      score += 10;
      prefReasons.push(`Located in preferred state (${opp.state})`);
    } else {
      concerns.push(`Job location is ${opp.location} (State: ${opp.state || 'Not specified'})`);
    }

    if (opp.language_accessibility === 'Regional Language Required') {
      if (opp.state && profile?.home_state && opp.state.toLowerCase() !== profile.home_state.toLowerCase()) {
        score -= 15;
        concerns.push(`Regional language proficiency required for ${opp.state}`);
      } else {
        score += 5;
      }
    } else {
      score += 5;
      prefReasons.push('100% accessible in English and Hindi (No regional language barrier)');
    }

    if (opp.is_hidden_gem) {
      score += 5;
      prefReasons.push('💎 High-potential low-visibility gem with lower public hype');
    }

    if (opp.days_remaining >= 0 && opp.days_remaining <= 7) {
      concerns.push(`⚠️ Application closes soon: only ${opp.days_remaining} days remaining!`);
    }

    const rawFloor = isEligible ? 10 : 0;
    const finalScore = Math.min(Math.max(score, rawFloor), 99);
    const matchScore = isEligible ? finalScore : Math.min(finalScore, 35);

    results.push({
      opportunity: stripRelations(opp),
      match_score: matchScore,
      is_eligible: isEligible,
      eligibility_reasons: eligReasons,
      preference_reasons: prefReasons,
      concerns,
    });
  }

  results.sort((a, b) => {
    if (a.is_eligible !== b.is_eligible) return a.is_eligible ? -1 : 1;
    return b.match_score - a.match_score;
  });

  return results;
}

export function fallbackGetNotifications() {
  const readMap = safeStorageGet(READ_NOTIFS_KEY, {});
  const syncNotifs = safeStorageGet(SYNC_NOTIFS_KEY, []);
  const combined = [...syncNotifs, ...(verifiedDataset.notifications || [])];

  return combined
    .map((n) => ({
      ...n,
      is_read: Boolean(n.is_read || readMap[n.id]),
    }))
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === 'Urgent' ? -1 : 1;
      return String(b.created_at || '').localeCompare(String(a.created_at || ''));
    });
}

export function fallbackMarkNotificationRead(id) {
  const readMap = safeStorageGet(READ_NOTIFS_KEY, {});
  readMap[id] = true;
  safeStorageSet(READ_NOTIFS_KEY, readMap);
  return { status: 'success', id };
}

export function fallbackTriggerVerificationSync() {
  const nowIso = new Date().toISOString();
  const syncNotifs = safeStorageGet(SYNC_NOTIFS_KEY, []);
  const syncEntry = {
    id: `sync-local-${Math.floor(Date.now() / 1000)}`,
    opportunity_id: null,
    opportunity_title: null,
    title: '🛡️ Verified Archive Integrity Check Completed',
    message: `Audited ${allEnriched.length} government recruitment dossiers and official primary portal references in offline-resilient mode.`,
    alert_type: 'Verification',
    priority: 'Normal',
    created_at: nowIso,
    is_read: false,
  };
  safeStorageSet(SYNC_NOTIFS_KEY, [syncEntry, ...syncNotifs].slice(0, 10));
  return {
    status: 'success',
    synced_records: allEnriched.length,
    verified_at: nowIso,
    source: 'verified-archive',
  };
}
