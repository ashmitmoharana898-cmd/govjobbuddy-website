import { prisma } from '../db.js';
import {
  withDbFallback,
  listFallbackOpportunities,
  getFallbackOpportunityDetail,
  getFallbackOpportunityPrep,
} from '../services/fallbackStore.js';

export async function listOpportunities(req, res) {
  try {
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
    } = req.query;

    const where = {};

    if (education_level && education_level !== 'All') {
      where.eligibility = { education_level };
    }

    if (q && q.trim()) {
      const searchTerm = q.trim();
      where.OR = [
        { title: { contains: searchTerm, mode: 'insensitive' } },
        { organization: { contains: searchTerm, mode: 'insensitive' } },
        { department: { contains: searchTerm, mode: 'insensitive' } },
        { sector: { contains: searchTerm, mode: 'insensitive' } },
        { aliases: { contains: searchTerm, mode: 'insensitive' } },
        { location: { contains: searchTerm, mode: 'insensitive' } },
        { state: { contains: searchTerm, mode: 'insensitive' } },
        { slug: { contains: searchTerm, mode: 'insensitive' } },
        { recurrence_cycle: { contains: searchTerm, mode: 'insensitive' } },
        { cycle_frequency: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    if (sector && sector !== 'All') {
      where.sector = { contains: sector, mode: 'insensitive' };
    }
    if (government_level && government_level !== 'All') where.government_level = government_level;
    if (state && state !== 'All') where.state = state;
    if (category_tier && category_tier !== 'All') where.category_tier = category_tier;
    if (language && language !== 'All') where.language_accessibility = language;

    if (recurrence_cycle && recurrence_cycle !== 'All') {
      if (recurrence_cycle.includes('6') || recurrence_cycle.includes('Bi-Annual')) {
        where.recurrence_cycle = { contains: '6 Months', mode: 'insensitive' };
      } else if (recurrence_cycle.includes('3') || recurrence_cycle.includes('Quarterly')) {
        where.recurrence_cycle = { contains: '3 Months', mode: 'insensitive' };
      } else if (recurrence_cycle.includes('Year') || recurrence_cycle.includes('Annual')) {
        where.recurrence_cycle = { contains: 'Year', mode: 'insensitive' };
      } else {
        where.recurrence_cycle = recurrence_cycle;
      }
    }

    if (is_hidden_gem !== undefined && is_hidden_gem !== '') {
      where.is_hidden_gem = is_hidden_gem === 'true' || is_hidden_gem === true;
    }
    if (status && status !== 'All') where.status = status;

    if (deadline_within !== undefined && deadline_within !== '') {
      const days = parseInt(deadline_within, 10);
      if (!isNaN(days) && days >= 0) {
        where.days_remaining = { lte: days, gte: 0 };
      }
    }

    let orderBy = { days_remaining: 'asc' };
    if (sort_by === 'vacancies') orderBy = { vacancies_count: 'desc' };
    else if (sort_by === 'latest') orderBy = { application_start_date: 'desc' };
    else if (sort_by === 'exam_date') orderBy = { exam_date: 'asc' };

    const { data, usedFallback } = await withDbFallback(
      () => prisma.opportunity.findMany({ where, orderBy }),
      () => listFallbackOpportunities(req.query)
    );

    if (usedFallback) res.set('X-Data-Source', 'verified-archive');
    return res.json(data);
  } catch (error) {
    console.error('Error fetching opportunities:', error);
    return res.status(500).json({ detail: 'Failed to retrieve opportunities' });
  }
}

export async function getOpportunityDetail(req, res) {
  try {
    const { id } = req.params;
    const { data: opp, usedFallback } = await withDbFallback(
      () =>
        prisma.opportunity.findFirst({
          where: { OR: [{ id }, { slug: id }] },
          include: {
            eligibility: true,
            exam_structure: true,
            cutoffs: true,
            prep_dossier: true,
          },
        }),
      () => getFallbackOpportunityDetail(id)
    );

    if (!opp) {
      return res.status(404).json({ detail: 'Opportunity not found' });
    }
    if (usedFallback) res.set('X-Data-Source', 'verified-archive');
    return res.json(opp);
  } catch (error) {
    console.error('Error fetching opportunity detail:', error);
    return res.status(500).json({ detail: 'Failed to retrieve opportunity details' });
  }
}

export async function getOpportunityPrepDossier(req, res) {
  try {
    const { id } = req.params;
    const { data: result, usedFallback } = await withDbFallback(
      async () => {
        const opp = await prisma.opportunity.findFirst({
          where: { OR: [{ id }, { slug: id }] },
          include: { prep_dossier: true },
        });
        if (!opp) return { opportunityFound: false, dossier: null };
        if (!opp.prep_dossier) return { opportunityFound: true, dossier: null };
        return {
          opportunityFound: true,
          dossier: {
            syllabus_tree: opp.prep_dossier.syllabus_tree,
            pyq_collection: opp.prep_dossier.pyq_collection,
            ranked_resources: opp.prep_dossier.ranked_resources,
          },
        };
      },
      () => getFallbackOpportunityPrep(id)
    );

    if (!result.opportunityFound) {
      return res.status(404).json({ detail: 'Opportunity not found' });
    }
    if (!result.dossier) {
      return res.status(404).json({ detail: 'Preparation dossier not available for this opportunity' });
    }
    if (usedFallback) res.set('X-Data-Source', 'verified-archive');
    return res.json(result.dossier);
  } catch (error) {
    console.error('Error fetching preparation dossier:', error);
    return res.status(500).json({ detail: 'Failed to retrieve preparation dossier' });
  }
}
