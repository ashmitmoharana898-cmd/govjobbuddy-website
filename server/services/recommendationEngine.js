const EDUCATION_RANKS = {
  '10th Pass': 1,
  '12th Pass': 2,
  'Diploma': 3,
  'Graduate': 4,
  'Postgraduate': 5,
  'PhD': 6
};

export function evaluateRecommendations(opportunities, profile) {
  const results = [];
  const userEduRank = EDUCATION_RANKS[profile.education_level] || 4;

  for (const opp of opportunities) {
    const eligibility = opp.eligibility;
    if (!eligibility) continue;

    let score = 0;
    let isEligible = true;
    const eligReasons = [];
    const prefReasons = [];
    const concerns = [];

    // 1. Age Calculation with Category Relaxation
    const categoryRelaxations = eligibility.age_relaxation_rules || {};
    let relaxation = 0;
    const category = profile.category || 'General/UR';

    if (category.includes('OBC')) {
      relaxation = categoryRelaxations['OBC'] ?? 3;
    } else if (category.includes('SC') || category.includes('ST')) {
      relaxation = categoryRelaxations['SC_ST'] ?? 5;
    } else if (category.includes('PwD')) {
      relaxation = categoryRelaxations['PwD'] ?? 10;
    }

    const effectiveMaxAge = eligibility.max_age + relaxation;

    if (profile.age < eligibility.min_age) {
      isEligible = false;
      concerns.push(`Under minimum age requirement (Min: ${eligibility.min_age} years, Your age: ${profile.age})`);
    } else if (profile.age > effectiveMaxAge) {
      isEligible = false;
      concerns.push(`Exceeds age limit (Max eligible: ${effectiveMaxAge} years with ${category} relaxation, Your age: ${profile.age})`);
    } else {
      score += 35;
      if (relaxation > 0) {
        eligReasons.push(`Age ${profile.age} is eligible with ${category} relaxation (+${relaxation} yrs, max ${effectiveMaxAge})`);
      } else {
        eligReasons.push(`Age ${profile.age} satisfies standard age bracket (${eligibility.min_age}–${eligibility.max_age} yrs)`);
      }
    }

    // 2. Education Level Check
    const requiredEduRank = EDUCATION_RANKS[eligibility.education_level] || 4;
    if (userEduRank < requiredEduRank) {
      isEligible = false;
      concerns.push(`Requires ${eligibility.education_level} (You have: ${profile.education_level})`);
    } else {
      score += 30;
      eligReasons.push(`${profile.education_level} satisfies minimum ${eligibility.education_level} requirement`);
    }

    // 3. Degree Specifics Check
    const userDegLower = (profile.degree || '').toLowerCase();
    const acceptedDegrees = Array.isArray(eligibility.degrees_accepted) ? eligibility.degrees_accepted : [];
    const acceptedLower = acceptedDegrees.map(d => String(d).toLowerCase());

    const isUniversal = acceptedLower.some(d => d.includes('any') || d.includes('graduation') || d.includes('degree'));
    const degreeMatched = isUniversal || acceptedLower.some(deg => deg.includes(userDegLower) || userDegLower.includes(deg));

    if (degreeMatched) {
      score += 15;
      const preview = acceptedDegrees.slice(0, 3).join(', ');
      eligReasons.push(`Accepted degrees include '${preview}'`);
    } else {
      score += 5;
      const preview = acceptedDegrees.slice(0, 2).join(', ');
      concerns.push(`Check degree specialization requirements (${preview})`);
    }

    // 4. Location / State Preference Fit
    const willingToRelocate = profile.willing_to_relocate ?? true;
    const preferredStates = Array.isArray(profile.preferred_states) ? profile.preferred_states : [];

    if (opp.government_level === 'Central' || willingToRelocate) {
      score += 10;
      prefReasons.push(`${opp.government_level} opportunity with All-India posting/eligibility`);
    } else if (opp.state && profile.home_state && opp.state.toLowerCase() === profile.home_state.toLowerCase()) {
      score += 10;
      prefReasons.push(`Located in your home state (${opp.state})`);
    } else if (opp.state && preferredStates.includes(opp.state)) {
      score += 10;
      prefReasons.push(`Located in preferred state (${opp.state})`);
    } else {
      concerns.push(`Job location is ${opp.location} (State: ${opp.state || 'Not specified'})`);
    }

    // 5. Language Compatibility
    if (opp.language_accessibility === 'Regional Language Required') {
      if (opp.state && profile.home_state && opp.state.toLowerCase() !== profile.home_state.toLowerCase()) {
        score -= 15;
        concerns.push(`Regional language proficiency required for ${opp.state}`);
      } else {
        score += 5;
      }
    } else {
      score += 5;
      prefReasons.push('100% accessible in English and Hindi (No regional language barrier)');
    }

    // 6. Hidden Gem Bonus
    if (opp.is_hidden_gem) {
      score += 5;
      prefReasons.push('💎 High-potential low-visibility gem with lower public hype');
    }

    // Urgency check
    if (opp.days_remaining <= 7) {
      concerns.push(`⚠️ Application closes soon: only ${opp.days_remaining} days remaining!`);
    }

    const rawFloor = isEligible ? 10 : 0;
    const finalScore = Math.min(Math.max(score, rawFloor), 99);
    const matchScore = isEligible ? finalScore : Math.min(finalScore, 35);

    // Strip relations to match OpportunityBase
    const { eligibility: _e, exam_structure: _es, cutoffs: _c, prep_dossier: _p, ...oppBase } = opp;

    results.push({
      opportunity: oppBase,
      match_score: matchScore,
      is_eligible: isEligible,
      eligibility_reasons: eligReasons,
      preference_reasons: prefReasons,
      concerns: concerns
    });
  }

  // Sort primarily by is_eligible (true first), then by match_score descending
  results.sort((a, b) => {
    if (a.is_eligible !== b.is_eligible) {
      return a.is_eligible ? -1 : 1;
    }
    return b.match_score - a.match_score;
  });

  return results;
}
