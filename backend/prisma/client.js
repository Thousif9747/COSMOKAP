const POSTGRES_PROTOCOLS = ['postgres:', 'postgresql:'];

function isPostgresUrl(value) {
  if (!value) return false;
  try {
    return POSTGRES_PROTOCOLS.includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

// Neon / Supabase pooled connections need SSL and a small pool per serverless instance.
function normalizeHostedUrl(value) {
  const u = new URL(value);
  if (!u.searchParams.has('sslmode')) u.searchParams.set('sslmode', 'require');
  if (!u.searchParams.has('connection_limit')) u.searchParams.set('connection_limit', '1');
  if (/pooler/i.test(u.hostname) && !u.searchParams.has('pgbouncer')) u.searchParams.set('pgbouncer', 'true');
  return u.toString();
}

// Supports both Neon (DATABASE_URL) and the legacy Supabase variable.
function getDatabaseConfig() {
  const legacy = process.env.SUPABASE_DATABASE_URL;
  const primary = process.env.DATABASE_URL;
  const url = isPostgresUrl(legacy) ? legacy : isPostgresUrl(primary) ? primary : null;
  if (url) return { kind: 'postgres', url: normalizeHostedUrl(url) };
  return { kind: 'sqlite', url: primary || 'file:./dev.db' };
}

function validateHostedUrl(value) {
  let u;
  try {
    u = new URL(value);
  } catch {
    throw new Error('Set DATABASE_URL to a valid PostgreSQL connection string.');
  }
  if (!POSTGRES_PROTOCOLS.includes(u.protocol)) {
    throw new Error('DATABASE_URL must use postgresql:// (Neon) or keep the legacy SUPABASE_DATABASE_URL.');
  }
  if (/supabase/i.test(u.hostname)) {
    if (u.searchParams.get('schema') !== 'cosmokap') {
      throw new Error('Supabase URLs must include ?schema=cosmokap');
    }
    if (!['require', 'verify-ca', 'verify-full'].includes(u.searchParams.get('sslmode'))) {
      throw new Error('Supabase URLs must include a secure sslmode (require, verify-ca or verify-full).');
    }
  }
  return u;
}

function createClient() {
  const config = getDatabaseConfig();
  if (config.kind === 'postgres') {
    validateHostedUrl(config.url);
    const { PrismaClient } = require('../generated/postgres');
    // datasource override keeps Neon and Supabase URLs interchangeable without regenerating.
    return new PrismaClient({ datasources: { db: { url: config.url } } });
  }
  const { PrismaClient } = require('@prisma/client');
  return new PrismaClient();
}

module.exports = createClient;
module.exports.createClient = createClient;
module.exports.getDatabaseConfig = getDatabaseConfig;
module.exports.isPostgresUrl = isPostgresUrl;
module.exports.normalizeHostedUrl = normalizeHostedUrl;
module.exports.validateHostedUrl = validateHostedUrl;
// Backwards-compatible alias used by the old setup script.
module.exports.validateSupabaseUrl = validateHostedUrl;
