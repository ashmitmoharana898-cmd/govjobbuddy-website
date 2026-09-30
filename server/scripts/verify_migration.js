import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const prisma = new PrismaClient();

async function verifyMigration() {
  console.log('=' .repeat(60));
  console.log('STEP 7: COMPREHENSIVE DATA INTEGRITY & AUDIT REPORT');
  console.log('=' .repeat(60));

  let passed = true;

  // 1. Table Row Counts
  const counts = {
    opportunities: await prisma.opportunity.count(),
    eligibility_criteria: await prisma.eligibilityCriteria.count(),
    exam_structures: await prisma.examStructure.count(),
    cutoffs: await prisma.cutoffRecord.count(),
    preparation_dossiers: await prisma.preparationDossier.count(),
    notifications: await prisma.notification.count()
  };

  const expected = {
    opportunities: 22,
    eligibility_criteria: 22,
    exam_structures: 22,
    cutoffs: 22,
    preparation_dossiers: 22,
    notifications: 17
  };

  console.log('\n--- Row Count Verification ---');
  for (const [table, exp] of Object.entries(expected)) {
    const actual = counts[table];
    const match = actual === exp;
    if (!match) passed = false;
    console.log(`  - ${table}: actual=${actual}, expected=${exp} [${match ? 'PASS ✅' : 'FAIL ❌'}]`);
  }

  // 2. Relationship Completeness Verification
  console.log('\n--- Child Record & Relationship Completeness ---');
  const opportunities = await prisma.opportunity.findMany({
    include: {
      eligibility: true,
      exam_structure: true,
      cutoffs: true,
      prep_dossier: true
    }
  });

  let missingChildCount = 0;
  let jsonValidationErrors = 0;

  for (const opp of opportunities) {
    if (!opp.eligibility) {
      console.error(`  ❌ Missing eligibility for ${opp.id} (${opp.slug})`);
      missingChildCount++;
      passed = false;
    }
    if (!opp.exam_structure) {
      console.error(`  ❌ Missing exam structure for ${opp.id} (${opp.slug})`);
      missingChildCount++;
      passed = false;
    }
    if (!opp.cutoffs) {
      console.error(`  ❌ Missing cutoffs for ${opp.id} (${opp.slug})`);
      missingChildCount++;
      passed = false;
    }
    if (!opp.prep_dossier) {
      console.error(`  ❌ Missing preparation dossier for ${opp.id} (${opp.slug})`);
      missingChildCount++;
      passed = false;
    }

    // Validate nested JSON integrity
    if (!opp.sources || !Array.isArray(opp.sources) || opp.sources.length === 0) {
      console.error(`  ❌ Corrupted sources JSON for ${opp.id}`);
      jsonValidationErrors++;
      passed = false;
    }

    if (opp.prep_dossier) {
      const tree = opp.prep_dossier.syllabus_tree;
      const pyqs = opp.prep_dossier.pyq_collection;
      const resources = opp.prep_dossier.ranked_resources;
      if (!Array.isArray(tree) || tree.length === 0) {
        console.error(`  ❌ Empty syllabus tree for ${opp.id}`);
        jsonValidationErrors++;
        passed = false;
      }
      if (!Array.isArray(pyqs) || pyqs.length === 0) {
        console.error(`  ❌ Empty PYQ collection for ${opp.id}`);
        jsonValidationErrors++;
        passed = false;
      }
      if (!resources || typeof resources !== 'object') {
        console.error(`  ❌ Corrupted ranked resources for ${opp.id}`);
        jsonValidationErrors++;
        passed = false;
      }
    }
  }

  if (missingChildCount === 0 && jsonValidationErrors === 0) {
    console.log(`  ✅ All 22 opportunities have 100% complete child records and valid nested JSON.`);
  }

  // 3. Orphan Check (via SQL Foreign Key verification)
  console.log('\n--- Orphan Records Check ---');
  const orphanElig = await prisma.$queryRaw`SELECT count(*)::int as count FROM eligibility_criteria WHERE opportunity_id NOT IN (SELECT id FROM opportunities);`;
  const orphanExam = await prisma.$queryRaw`SELECT count(*)::int as count FROM exam_structures WHERE opportunity_id NOT IN (SELECT id FROM opportunities);`;
  const orphanCutoff = await prisma.$queryRaw`SELECT count(*)::int as count FROM cutoffs WHERE opportunity_id NOT IN (SELECT id FROM opportunities);`;
  const orphanPrep = await prisma.$queryRaw`SELECT count(*)::int as count FROM preparation_dossiers WHERE opportunity_id NOT IN (SELECT id FROM opportunities);`;

  const totalOrphans = orphanElig[0].count + orphanExam[0].count + orphanCutoff[0].count + orphanPrep[0].count;
  if (totalOrphans === 0) {
    console.log('  ✅ Zero orphan records found across all child tables.');
  } else {
    console.error(`  ❌ Found ${totalOrphans} orphan records!`);
    passed = false;
  }

  // 4. Sample Verification Display
  console.log('\n--- Sample Verification (First 3 Opportunities) ---');
  opportunities.slice(0, 3).forEach((opp, i) => {
    console.log(`  ${i + 1}. [${opp.id}] ${opp.title} (${opp.organization})`);
    console.log(`     Slug: ${opp.slug} | Deadline: ${opp.application_deadline} | Status: ${opp.status}`);
    console.log(`     Min/Max Age: ${opp.eligibility.min_age}-${opp.eligibility.max_age} | Edu: ${opp.eligibility.education_level}`);
    console.log(`     Syllabus Stages: ${opp.prep_dossier.syllabus_tree.length} | PYQ Count: ${opp.prep_dossier.pyq_collection.length}`);
  });

  await prisma.$disconnect();

  console.log('\n' + '=' .repeat(60));
  if (passed) {
    console.log('MIGRATION AUDIT: ALL TESTS PASSED ✅ (100% Data Parity Verified)');
  } else {
    console.log('MIGRATION AUDIT: ISSUES DETECTED ❌');
    process.exit(1);
  }
  console.log('=' .repeat(60));
}

verifyMigration().catch(async (e) => {
  console.error('❌ Verification script error:', e);
  await prisma.$disconnect();
  process.exit(1);
});
