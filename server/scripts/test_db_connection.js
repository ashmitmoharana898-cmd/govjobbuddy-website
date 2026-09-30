import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const dbUrl = process.env.DATABASE_URL;

if (!dbUrl || dbUrl.includes('[YOUR_PASSWORD]')) {
  console.error('\n❌ DATABASE_URL is not configured yet.');
  console.error('👉 Please open server/.env and replace [YOUR_PASSWORD] with your actual Supabase database password.');
  process.exit(1);
}

const prisma = new PrismaClient();

async function testConnection() {
  console.log('\nTesting Supabase PostgreSQL pooler connection (aws-0-ap-south-1.pooler.supabase.com:5432)...');
  try {
    const result = await prisma.$queryRaw`SELECT current_database(), current_user, version();`;
    console.log('✅ Connection successful!');
    console.log(`Database: ${result[0].current_database}`);
    console.log(`User: ${result[0].current_user}`);
    console.log(`Server: ${result[0].version.split(' ')[0]} ${result[0].version.split(' ')[1]}`);
    await prisma.$disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
}

testConnection();
