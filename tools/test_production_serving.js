import http from 'http';

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({
        status: res.statusCode,
        headers: res.headers,
        data: data
      }));
    }).on('error', reject);
  });
}

async function testServing() {
  console.log('='.repeat(65));
  console.log('STEP 13: PRODUCTION SPA & ROUTING VERIFICATION');
  console.log('='.repeat(65));

  const base = 'http://127.0.0.1:5000';

  // 1. Root
  const root = await get(base + '/');
  const rootPass = root.status === 200 && root.data.includes('id="root"');
  console.log(`1. Root (/) -> Status: ${root.status} | SPA HTML: ${rootPass ? 'PASS ✅' : 'FAIL ❌'}`);

  // 2. Deep link (SPA routing check)
  const deep = await get(base + '/opportunities/csir-case-2026');
  const deepPass = deep.status === 200 && deep.data.includes('id="root"');
  console.log(`2. Deep Link (/opportunities/csir-case-2026) -> Status: ${deep.status} | SPA Fallback: ${deepPass ? 'PASS ✅' : 'FAIL ❌'}`);

  // 3. API Route
  const api = await get(base + '/api/health');
  const apiJson = JSON.parse(api.data);
  const apiPass = api.status === 200 && apiJson.status === 'healthy';
  console.log(`3. API Route (/api/health) -> Status: ${api.status} | Healthy: ${apiPass ? 'PASS ✅' : 'FAIL ❌'}`);

  // 4. API 404 (Unmatched API routes should return JSON 404, not HTML)
  const api404 = await get(base + '/api/non_existent_endpoint');
  const isJson = api.headers['content-type']?.includes('application/json');
  const api404Pass = api404.status === 404 && isJson;
  console.log(`4. API 404 (/api/non_existent_endpoint) -> Status: ${api404.status} | JSON Error: ${api404Pass ? 'PASS ✅' : 'FAIL ❌'}`);

  // 5. Assets serving
  const cssMatch = root.data.match(/\/assets\/[^"]+\.css/);
  if (cssMatch) {
    const cssRes = await get(base + cssMatch[0]);
    const cssPass = cssRes.status === 200 && cssRes.headers['content-type']?.includes('text/css');
    console.log(`5. CSS Asset (${cssMatch[0]}) -> Status: ${cssRes.status} | MIME type: ${cssPass ? 'PASS ✅' : 'FAIL ❌'}`);
  }

  console.log('='.repeat(65));
}

testServing().catch(console.error);
