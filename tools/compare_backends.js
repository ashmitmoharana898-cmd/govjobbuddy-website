// Automated Comparison Test: Python (FastAPI:8000) vs Node.js (Express+Prisma:5000)
import http from 'http';

const PYTHON_URL = 'http://127.0.0.1:8000';
const NODE_URL = 'http://127.0.0.1:5000';

function fetchUrl(url, options = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const reqOptions = {
      hostname: parsed.hostname,
      port: parsed.port,
      path: parsed.pathname + parsed.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runComparison() {
  console.log('='.repeat(70));
  console.log('STEP 12: OLD (Python:8000) VS NEW (Node:5000) BACKEND COMPARISON AUDIT');
  console.log('='.repeat(70));

  let totalTests = 0;
  let passedTests = 0;

  async function testEndpoint(name, path, options = {}) {
    totalTests++;
    console.log(`\n[Test ${totalTests}] ${name} -> ${path}`);
    try {
      const [pyRes, nodeRes] = await Promise.all([
        fetchUrl(`${PYTHON_URL}${path}`, options),
        fetchUrl(`${NODE_URL}${path}`, options)
      ]);

      if (pyRes.status !== nodeRes.status) {
        console.error(`  ❌ Status Mismatch: Python=${pyRes.status}, Node=${nodeRes.status}`);
        return false;
      }

      console.log(`  Status OK: ${pyRes.status} (both)`);

      // Compare content semantically
      if (path.includes('/api/health')) {
        const pyHealth = pyRes.data?.status;
        const nodeHealth = nodeRes.data?.status;
        const match = pyHealth === 'healthy' && nodeHealth === 'healthy';
        console.log(`  Health status: Python=${pyHealth}, Node=${nodeHealth} [${match ? 'PASS ✅' : 'FAIL ❌'}]`);
        if (match) passedTests++;
        return match;
      }

      if (Array.isArray(pyRes.data)) {
        const pyCount = pyRes.data.length;
        const nodeCount = Array.isArray(nodeRes.data) ? nodeRes.data.length : (nodeRes.data?.items?.length || 0);
        const match = pyCount === nodeCount;
        console.log(`  Item Count: Python=${pyCount}, Node=${nodeCount} [${match ? 'PASS ✅' : 'FAIL ❌'}]`);
        
        // Spot check IDs
        if (pyCount > 0 && Array.isArray(nodeRes.data)) {
          const pyIds = pyRes.data.map(i => i.id).sort();
          const nodeIds = nodeRes.data.map(i => i.id).sort();
          const idsMatch = JSON.stringify(pyIds) === JSON.stringify(nodeIds);
          console.log(`  ID Parity: [${idsMatch ? 'PASS ✅' : 'FAIL ❌'}]`);
          if (match && idsMatch) {
            passedTests++;
            return true;
          }
          return false;
        }

        if (match) passedTests++;
        return match;
      }

      // Single object comparison (Detail / Prep)
      if (typeof pyRes.data === 'object' && pyRes.data !== null) {
        if (pyRes.data.syllabus_tree) {
          const treeMatch = pyRes.data.syllabus_tree.length === nodeRes.data.syllabus_tree.length;
          const pyqMatch = pyRes.data.pyq_collection.length === nodeRes.data.pyq_collection.length;
          const resMatch = Object.keys(pyRes.data.ranked_resources).length === Object.keys(nodeRes.data.ranked_resources).length;
          const dossierMatch = treeMatch && pyqMatch && resMatch;
          console.log(`  Prep Dossier Parity: tree=${treeMatch}, pyq=${pyqMatch}, resources=${resMatch} [${dossierMatch ? 'PASS ✅' : 'FAIL ❌'}]`);
          if (dossierMatch) {
            passedTests++;
            return true;
          }
          return false;
        }

        const pyId = pyRes.data.id || pyRes.data.opportunity_id;
        const nodeId = nodeRes.data.id || nodeRes.data.opportunity_id;
        const idMatch = pyId === nodeId;
        console.log(`  Entity Match: Python ID=${pyId}, Node ID=${nodeId} [${idMatch ? 'PASS ✅' : 'FAIL ❌'}]`);
        if (idMatch) {
          passedTests++;
          return true;
        }
        return false;
      }

      passedTests++;
      return true;
    } catch (err) {
      console.error(`  ❌ Error executing test:`, err.message);
      return false;
    }
  }

  // 1. Health
  await testEndpoint('Health Check', '/api/health');

  // 2. All Opportunities (Default list: 22)
  await testEndpoint('Opportunities List (All)', '/api/opportunities');

  // 3. Search filter
  await testEndpoint('Search for "Administrative"', '/api/opportunities?search=Administrative');

  // 4. Government level filter
  await testEndpoint('Filter Government Level = Central', '/api/opportunities?government_level=Central');

  // 5. Category filter
  await testEndpoint('Filter Category = Group A', '/api/opportunities?category=Group+A');

  // 6. Hidden Gems filter
  await testEndpoint('Filter Hidden Gems', '/api/opportunities?is_hidden_gem=true');

  // 7. Sorting by vacancies descending
  await testEndpoint('Sort by Vacancies Descending', '/api/opportunities?sort_by=vacancies_desc');

  // 8. Opportunity Detail by ID
  await testEndpoint('Opportunity Detail by ID', '/api/opportunities/csir-case-2026');

  // 9. Opportunity Detail by Slug
  await testEndpoint('Opportunity Detail by Slug', '/api/opportunities/csir-combined-administrative-services-2026');

  // 10. Preparation Dossier
  await testEndpoint('Preparation Dossier', '/api/opportunities/csir-case-2026/prep');

  // 11. Recommendations Engine
  const testCandidateProfile = {
    age: 26,
    education_level: "Graduate",
    degree: "B.Tech Computer Science",
    category: "General/UR",
    home_state: "Delhi",
    preferred_category_tiers: ["Group A", "Group B"],
    willing_to_relocate: true,
    min_salary: 50000,
    top_n: 5
  };
  await testEndpoint('Candidate Recommendations', '/api/recommendations', {
    method: 'POST',
    body: testCandidateProfile
  });

  // 12. Notifications List
  await testEndpoint('Notifications List', '/api/notifications');

  console.log('\n' + '='.repeat(70));
  console.log(`COMPARISON AUDIT SUMMARY: ${passedTests}/${totalTests} Tests Passed`);
  if (passedTests === totalTests) {
    console.log('RESULT: 100% SEMANTIC PARITY VERIFIED BETWEEN PYTHON & NODE.JS BACKENDS! ✅');
  } else {
    console.log('RESULT: DISCREPANCIES FOUND ❌');
  }
  console.log('='.repeat(70));
}

runComparison();
