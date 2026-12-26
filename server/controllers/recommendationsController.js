import { prisma } from '../db.js';
import { evaluateRecommendations } from '../services/recommendationEngine.js';
import {
  withDbFallback,
  getFallbackRecommendations,
} from '../services/fallbackStore.js';

export async function getRecommendations(req, res) {
  const rawProfile = req.body;
  const parsedAge = rawProfile ? Number(rawProfile.age) : NaN;

  if (
    !rawProfile ||
    !Number.isFinite(parsedAge) ||
    parsedAge < 15 ||
    parsedAge > 70 ||
    !rawProfile.education_level
  ) {
    return res.status(400).json({
      detail: 'Invalid profile data. Valid age (15-70) and education level are required.',
    });
  }

  const profile = { ...rawProfile, age: Math.floor(parsedAge) };

  try {
    const { data, usedFallback } = await withDbFallback(
      async () => {
        const opportunities = await prisma.opportunity.findMany({
          include: { eligibility: true },
        });
        return evaluateRecommendations(opportunities, profile);
      },
      () => getFallbackRecommendations(profile)
    );

    if (usedFallback) res.set('X-Data-Source', 'verified-archive');
    return res.json(data);
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return res.status(500).json({ detail: 'Failed to generate recommendations' });
  }
}
