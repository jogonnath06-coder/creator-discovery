// Neon Postgres DB Explorer Tool (Updated)
require('colors');
const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env.local');
const envContent = fs.readFileSync(envPath, 'utf-8');
const envVars = {};

envContent.split('\n').forEach(line => {
  const match = line.match(/^([A-Z_]+)=["']?([^"']+)["']?$/);
  if (match) envVars[match[1]] = match[2];
});

const DATABASE_URL = envVars.DATABASE_URL;
const CLEANUP_INACTIVE_DAYS = parseInt(envVars.CLEANUP_INACTIVE_DAYS) || 365;
const CLEANUP_TOKEN_DAYS = parseInt(envVars.CLEANUP_TOKEN_DAYS) || 90;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL not found in .env.local'.red);
  process.exit(1);
}

const { Pool } = require('pg');
const pool = new Pool({ connectionString: DATABASE_URL });

const commands = process.argv.slice(2);
let command = commands[0] ? commands[0].toLowerCase() : 'list';

async function exploreDatabase() {
  try {
    const client = await pool.connect();
    try {
      console.log('\n' + '='.repeat(60).green);
      console.log('🐘 NEON POSTGRES DB EXPLORER'.green.bold);
      console.log('='.repeat(60).green + '\n');

      switch (command) {
        case 'list': await listTables(client); break;
        case 'schema': await describeTable(client, commands[1] || 'users'); break;
        case 'query': await runQuery(client, commands.slice(1).join(' ')); break;
        case 'inactive-users': await showInactiveUsers(client); break;
        case 'token-stats': await showTokenStats(client); break;
        case 'cleanup-summary': await showCleanupSummary(client); break;
        default: await listTables(client);
      }
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('❌ Database exploration failed:'.red, err.message);
    process.exit(1);
  }
}

async function listTables(client) {
  console.log('\n📋 Tables in your database:\n'.blue);
  const result = await client.query(`
    SELECT table_name, table_schema
    FROM information_schema.tables
    WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
    ORDER BY table_name;
  `);

  if (result.rowCount === 0) {
    console.log('  (no tables found)'.yellow);
  } else {
    console.log(`  ${'Name'.padEnd(30)} ${'Schema'.padEnd(20)} ${'Row Count'}`.dim);
    console.log('  '.padEnd(55) + '-'.repeat(30));

    for (const row of result.rows) {
      let count = 'N/A';
      try {
        const countRes = await client.query(`SELECT COUNT(*) as count FROM "${row.table_name}"`);
        count = countRes.rows[0].count;
      } catch (e) {
        count = '(error)';
      }
      console.log(`  ${row.table_name.padEnd(30)} ${row.table_schema.padEnd(20)} ${count.toString().padStart(10)}`.green);
    }
  }
  console.log(`\n💡 Use "node db-explorer.js schema <table_name>" to see table structure`.italic.cyan);
}

async function describeTable(client, tableName) {
  console.log(`\n📋 Structure for table: ${tableName.bold}`.blue);
  console.log('-'.repeat(50).blue + '\n');
  const colResult = await client.query(`
    SELECT column_name, data_type, is_nullable, column_default
    FROM information_schema.columns
    WHERE table_name = '${tableName}'
    ORDER BY ordinal_position;
  `);

  if (colResult.rowCount === 0) {
    console.log(`  ❌ Table "${tableName}" not found`.red);
    return;
  }

  console.log(`  ${'Column'.padEnd(30)} ${'Type'.padEnd(20)} ${'Nullable'.padEnd(10)} ${'Default'}`.dim);
  console.log('  '.padEnd(63) + '-'.repeat(30));
  colResult.rows.forEach(col => {
    console.log(`  ${col.column_name.padEnd(30)} ${col.data_type.padEnd(20)} ${col.is_nullable.padEnd(10)} ${col.column_default || '—'.padStart(10)}`.green);
  });
}

async function runQuery(client, query) {
  console.log('\n🔍 Running query:'.blue, query.cyan);
  console.log('-'.repeat(50).blue + '\n');
  const result = await client.query(query);
  console.log(result.rows);
  console.log(`\n  Total rows returned: ${result.rowCount}`.green);
}

async function showInactiveUsers(client) {
  console.log('\n⏳ Inactive Users Analysis'.blue);
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - CLEANUP_INACTIVE_DAYS);
  try {
    const result = await client.query(`
      SELECT id, username, email, last_login 
      FROM users WHERE last_login < $1 AND status != 'inactive'
    `, [cutoffDate]);
    console.log(`  Inactive users found: ${result.rowCount}`.green);
  } catch (e) {
    console.log('  ⚠️ "users" table might not have expected columns yet.'.yellow);
  }
}

async function showTokenStats(client) {
  console.log('\n📊 Session Token Statistics'.blue);
  try {
    const result = await client.query('SELECT COUNT(*) as total FROM session_tokens');
    console.log(`  Total session tokens: ${result.rows[0].total}`.green);
  } catch (e) {
    console.log('  ⚠️ "session_tokens" table might not exist yet.'.yellow);
  }
}

async function showCleanupSummary(client) {
  await showInactiveUsers(client);
  await showTokenStats(client);
}

exploreDatabase().catch(err => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
}).finally(() => {
  pool.end();
});