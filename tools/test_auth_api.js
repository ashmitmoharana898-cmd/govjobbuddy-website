// Test Candidate Authentication API with Supabase
import http from 'http';

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request({
      hostname: '127.0.0.1',
      port: 5000,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, res => {
      let resBody = '';
      res.on('data', chunk => resBody += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(resBody) });
        } catch {
          resolve({ status: res.statusCode, raw: resBody });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function testAuth() {
  console.log('='.repeat(65));
  console.log('STEP 10: CANDIDATE AUTHENTICATION & SECURITY VERIFICATION');
  console.log('='.repeat(65));

  // 1. Request OTP
  const otpReq = await post('/api/auth/otp/request', { phone: '9876543210' });
  console.log(`1. Request OTP -> Status: ${otpReq.status} [${otpReq.status === 200 ? 'PASS ✅' : 'FAIL ❌'}]`);
  console.log(`   Message: ${otpReq.data.message}`);

  // 2. Verify OTP
  const otpVerify = await post('/api/auth/otp/verify', { phone: '9876543210', otp: '123456' });
  const hasToken = !!otpVerify.data?.token;
  console.log(`2. Verify OTP -> Status: ${otpVerify.status} | Token Generated: ${hasToken} [${hasToken ? 'PASS ✅' : 'FAIL ❌'}]`);
  console.log(`   User: ${otpVerify.data?.user?.name} (${otpVerify.data?.user?.phone})`);

  // 3. Google Sign-in
  const googleRes = await post('/api/auth/google', { email: 'aspirant.test@gmail.com', name: 'Aspirant Test' });
  const hasGoogleToken = !!googleRes.data?.token;
  console.log(`3. Google Auth -> Status: ${googleRes.status} | Token Generated: ${hasGoogleToken} [${hasGoogleToken ? 'PASS ✅' : 'FAIL ❌'}]`);
  console.log(`   User: ${googleRes.data?.user?.name} (${googleRes.data?.user?.email})`);

  console.log('='.repeat(65));
}

testAuth().catch(console.error);
