require('dotenv').config();
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { validateSupabaseUrl } = require('./client');

try {
  validateSupabaseUrl(process.env.SUPABASE_DATABASE_URL);
  const cli = require.resolve('prisma/build/index.js');
  const schema = path.join(__dirname, 'schema.supabase.prisma');
  const result = spawnSync(process.execPath, [cli, 'db', 'push', '--skip-generate', '--schema', schema], { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
