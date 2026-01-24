const { execSync } = require('child_process');

// Set a dummy DATABASE_URL if not provided (needed for prisma generate)
// This is safe because prisma generate doesn't actually connect to the database
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://dummy:dummy@localhost:5432/dummy?schema=public';
  console.log('⚠️  DATABASE_URL not set, using dummy URL for prisma generate');
  console.log('⚠️  Make sure to set DATABASE_URL in Vercel environment variables!');
}

try {
  execSync('prisma generate', { stdio: 'inherit' });
} catch (error) {
  console.error('❌ Prisma generate failed:', error.message);
  process.exit(1);
}
