// Advanced Local Creator Search Tool (creator-search.js)
require('colors');
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Read database configuration from .env.local
const envPath = path.join(process.cwd(), '.env.local');
const envContent = fs.readFileSync(envPath, 'utf-8');
const envVars = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^([A-Z_]+)=["']?([^"']+)["']?$/);
  if (match) envVars[match[1]] = match[2];
});

const pool = new Pool({ connectionString: envVars.DATABASE_URL });

// Get search arguments from terminal
const args = process.argv.slice(2);
const tableName = args[0] || 'youtube_master_leads';
const searchTerm = args[1] || ''; // Keyword to search (name or email)
const limitCount = args[2] || 20;  // How many results to show

async function searchCreators() {
  const client = await pool.connect();
  try {
    console.log('\n' + '='.repeat(60).cyan);
    console.log('🔍 LOCAL CREATOR DISCOVERY & SEARCH TOOL'.cyan.bold);
    console.log('='.repeat(60).cyan + '\n');

    console.log(`📂 Target Table : ${tableName}`.yellow);
    console.log(`🔎 Search Keyword: ${searchTerm || '(All creators)'}`.yellow);
    console.log(`📊 Result Limit  : ${limitCount}\n`.yellow);

    let query = `SELECT * FROM "${tableName}"`;
    let queryParams = [];

    // If search term is provided, filter by name, title, or email
    if (searchTerm) {
      query += ` WHERE name ILIKE $1 OR title ILIKE $1 OR email ILIKE $1`;
      queryParams.push(`%${searchTerm}%`);
      query += ` LIMIT $2;`;
      queryParams.push(limitCount);
    } else {
      query += ` LIMIT $1;`;
      queryParams.push(limitCount);
    }

    const result = await client.query(query, queryParams);

    if (result.rowCount === 0) {
      console.log('  ❌ No creators found matching your criteria.'.red);
      return;
    }

    console.log(`  ✅ Found ${result.rowCount} creators:\n`.green);
    console.log(`  ${'#'.padEnd(5)} ${'Name / Title'.padEnd(35)} ${'Email / Contact'.padEnd(30)} ${'Details'}`.dim);
    console.log('  '.padEnd(85) + '-'.repeat(30));

    result.rows.forEach((row, index) => {
      const name = (row.name || row.title || row.username || 'Unknown').substring(0, 33);
      const email = (row.email || 'N/A').substring(0, 28);
      const details = row.subscribers ? `${row.subscribers} subs` : (row.followers ? `${row.followers} followers` : 'Lead');

      console.log(`  ${(index + 1).toString().padEnd(5)} ${name.padEnd(35)} ${email.padEnd(30)} ${details}`.green);
    });

    console.log('\n'.cyan + '-'.repeat(60).cyan);
    console.log('💡 How to use:'.italic.cyan);
    console.log('   node creator-search.js <table_name> <search_keyword> <limit>'.italic.white);
    console.log('   Example: node creator-search.js youtube_master_leads tech 10'.italic.white);
    console.log('='.repeat(60).cyan + '\n');

  } catch (err) {
    console.error('❌ Search error:'.red, err.message);
  } finally {
    client.release();
    pool.end();
  }
}

searchCreators();
