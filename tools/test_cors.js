// Test CORS handling for Cloudflare Pages frontend
import http from 'http';

async function testCors() {
  console.log('='.repeat(65));
  console.log('TESTING CORS FOR CLOUDFLARE PAGES ORIGIN');
  console.log('='.repeat(65));

  const reqOptions = {
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/health',
    method: 'OPTIONS',
    headers: {
      'Origin': 'https://govjobbuddy.pages.dev',
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'Content-Type, Authorization'
    }
  };

  const req = http.request(reqOptions, (res) => {
    console.log('OPTIONS Preflight Status:', res.statusCode);
    console.log('Access-Control-Allow-Origin:', res.headers['access-control-allow-origin']);
    console.log('Access-Control-Allow-Credentials:', res.headers['access-control-allow-credentials']);
    console.log('Access-Control-Allow-Methods:', res.headers['access-control-allow-methods']);

    const pass = res.statusCode === 204 && 
                 res.headers['access-control-allow-origin'] === 'https://govjobbuddy.pages.dev' &&
                 res.headers['access-control-allow-credentials'] === 'true';

    console.log(`CORS Preflight Test: [${pass ? 'PASS ✅' : 'FAIL ❌'}]`);
    console.log('='.repeat(65));
    process.exit(pass ? 0 : 1);
  });

  req.on('error', (err) => {
    console.error('Request error:', err.message);
    process.exit(1);
  });

  req.end();
}

testCors();
