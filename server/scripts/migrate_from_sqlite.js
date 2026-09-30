import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const prisma = new PrismaClient();
const EXPORT_FILE = path.join(__dirname, '..', '..', '.tmp', 'sqlite_export.json');

async function migrateData() {
  console.log('=' .repeat(60));
  console.log('STEP 6: IMPORTING SQLITE DATA INTO SUPABASE POSTGRESQL');
  console.log('=' .repeat(60));

  if (!fs.existsSync(EXPORT_FILE)) {
    console.error(`❌ Export file not found at ${EXPORT_FILE}`);
    process.exit(1);
  }

  const rawData = fs.readFileSync(EXPORT_FILE, 'utf-8');
  const data = JSON.parse(rawData);

  console.log(`Loaded ${data.opportunities.length} opportunities from export.`);

  // 1. Opportunities
  console.log('\nImporting Opportunities...');
  for (const opp of data.opportunities) {
    await prisma.opportunity.upsert({
      where: { id: opp.id },
      update: {
        slug: opp.slug,
        title: opp.title,
        organization: opp.organization,
        department: opp.department,
        government_level: opp.government_level,
        state: opp.state,
        location: opp.location,
        category_tier: opp.category_tier,
        vacancies_count: opp.vacancies_count,
        vacancies_breakdown: opp.vacancies_breakdown,
        pay_level: opp.pay_level,
        salary_range: opp.salary_range,
        application_start_date: opp.application_start_date,
        application_deadline: opp.application_deadline,
        exam_date: opp.exam_date,
        days_remaining: opp.days_remaining,
        status: opp.status,
        visibility: opp.visibility,
        is_hidden_gem: opp.is_hidden_gem,
        hidden_gem_rationale: opp.hidden_gem_rationale,
        language_accessibility: opp.language_accessibility,
        sources: opp.sources,
        last_verified_at: opp.last_verified_at,
        verification_status: opp.verification_status,
        recurrence_cycle: opp.recurrence_cycle,
        next_expected_cycle: opp.next_expected_cycle,
        cycle_frequency: opp.cycle_frequency,
        sector: opp.sector,
        aliases: opp.aliases
      },
      create: {
        id: opp.id,
        slug: opp.slug,
        title: opp.title,
        organization: opp.organization,
        department: opp.department,
        government_level: opp.government_level,
        state: opp.state,
        location: opp.location,
        category_tier: opp.category_tier,
        vacancies_count: opp.vacancies_count,
        vacancies_breakdown: opp.vacancies_breakdown,
        pay_level: opp.pay_level,
        salary_range: opp.salary_range,
        application_start_date: opp.application_start_date,
        application_deadline: opp.application_deadline,
        exam_date: opp.exam_date,
        days_remaining: opp.days_remaining,
        status: opp.status,
        visibility: opp.visibility,
        is_hidden_gem: opp.is_hidden_gem,
        hidden_gem_rationale: opp.hidden_gem_rationale,
        language_accessibility: opp.language_accessibility,
        sources: opp.sources,
        last_verified_at: opp.last_verified_at,
        verification_status: opp.verification_status,
        recurrence_cycle: opp.recurrence_cycle,
        next_expected_cycle: opp.next_expected_cycle,
        cycle_frequency: opp.cycle_frequency,
        sector: opp.sector,
        aliases: opp.aliases
      }
    });
  }
  console.log(`✅ Upserted ${data.opportunities.length} opportunities.`);

  // 2. Eligibility Criteria
  console.log('\nImporting Eligibility Criteria...');
  for (const elig of data.eligibility_criteria) {
    await prisma.eligibilityCriteria.upsert({
      where: { opportunity_id: elig.opportunity_id },
      update: {
        min_age: elig.min_age,
        max_age: elig.max_age,
        age_relaxation_rules: elig.age_relaxation_rules,
        education_level: elig.education_level,
        degrees_accepted: elig.degrees_accepted,
        min_percentage_required: elig.min_percentage_required,
        experience_required_years: elig.experience_required_years,
        nationality_requirements: elig.nationality_requirements,
        special_requirements: elig.special_requirements
      },
      create: {
        opportunity_id: elig.opportunity_id,
        min_age: elig.min_age,
        max_age: elig.max_age,
        age_relaxation_rules: elig.age_relaxation_rules,
        education_level: elig.education_level,
        degrees_accepted: elig.degrees_accepted,
        min_percentage_required: elig.min_percentage_required,
        experience_required_years: elig.experience_required_years,
        nationality_requirements: elig.nationality_requirements,
        special_requirements: elig.special_requirements
      }
    });
  }
  console.log(`✅ Upserted ${data.eligibility_criteria.length} eligibility records.`);

  // 3. Exam Structures
  console.log('\nImporting Exam Structures...');
  for (const es of data.exam_structures) {
    await prisma.examStructure.upsert({
      where: { opportunity_id: es.opportunity_id },
      update: {
        stages: es.stages,
        total_marks: es.total_marks,
        negative_marking: es.negative_marking,
        mode: es.mode,
        language_modes: es.language_modes
      },
      create: {
        opportunity_id: es.opportunity_id,
        stages: es.stages,
        total_marks: es.total_marks,
        negative_marking: es.negative_marking,
        mode: es.mode,
        language_modes: es.language_modes
      }
    });
  }
  console.log(`✅ Upserted ${data.exam_structures.length} exam structures.`);

  // 4. Cutoffs
  console.log('\nImporting Cutoff Records...');
  for (const co of data.cutoffs) {
    await prisma.cutoffRecord.upsert({
      where: { opportunity_id: co.opportunity_id },
      update: {
        historical_cutoffs: co.historical_cutoffs,
        expected_cutoff: co.expected_cutoff
      },
      create: {
        opportunity_id: co.opportunity_id,
        historical_cutoffs: co.historical_cutoffs,
        expected_cutoff: co.expected_cutoff
      }
    });
  }
  console.log(`✅ Upserted ${data.cutoffs.length} cutoff records.`);

  // 5. Preparation Dossiers
  console.log('\nImporting Preparation Dossiers...');
  for (const pd of data.preparation_dossiers) {
    await prisma.preparationDossier.upsert({
      where: { opportunity_id: pd.opportunity_id },
      update: {
        syllabus_tree: pd.syllabus_tree,
        pyq_collection: pd.pyq_collection,
        ranked_resources: pd.ranked_resources
      },
      create: {
        opportunity_id: pd.opportunity_id,
        syllabus_tree: pd.syllabus_tree,
        pyq_collection: pd.pyq_collection,
        ranked_resources: pd.ranked_resources
      }
    });
  }
  console.log(`✅ Upserted ${data.preparation_dossiers.length} preparation dossiers.`);

  // 6. Notifications
  console.log('\nImporting Notifications...');
  for (const notif of data.notifications) {
    await prisma.notification.upsert({
      where: { id: notif.id },
      update: {
        opportunity_id: notif.opportunity_id,
        opportunity_title: notif.opportunity_title,
        title: notif.title,
        message: notif.message,
        alert_type: notif.alert_type,
        priority: notif.priority,
        created_at: notif.created_at,
        is_read: notif.is_read
      },
      create: {
        id: notif.id,
        opportunity_id: notif.opportunity_id,
        opportunity_title: notif.opportunity_title,
        title: notif.title,
        message: notif.message,
        alert_type: notif.alert_type,
        priority: notif.priority,
        created_at: notif.created_at,
        is_read: notif.is_read
      }
    });
  }
  console.log(`✅ Upserted ${data.notifications.length} notifications.`);

  await prisma.$disconnect();
  console.log('\n' + '=' .repeat(60));
  console.log('IMPORT COMPLETE');
  console.log('=' .repeat(60));
}

migrateData().catch(async (e) => {
  console.error('❌ Migration failed:', e);
  await prisma.$disconnect();
  process.exit(1);
});
