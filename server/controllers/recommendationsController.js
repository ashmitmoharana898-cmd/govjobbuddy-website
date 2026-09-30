import { prisma } from '../db.js';
import { evaluateRecommendations } from '../services/recommendationEngine.js';

export async function getRecommendations(req, res) {
  try {
    const profile = req.body;

    if (!profile || typeof profile.age !== 'number' || !profile.education_level) {
      return res.status(400).json({ detail: 'Invalid profile data. Age and education level are required.' });
    }

    const opportunities = await prisma.opportunity.findMany({
      include: {
        eligibility: true
      }
    });

    const results = evaluateRecommendations(opportunities, profile);
    return res.json(results);
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return res.status(500).json({ detail: 'Failed to generate recommendations' });
  }
}
