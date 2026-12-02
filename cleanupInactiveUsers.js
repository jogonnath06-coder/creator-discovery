// Neon Function: cleanupInactiveUsers
// Description: Mark users as inactive who haven't logged in > 365 days

const { Pool } = require('pg');

exports.handler = async (event, context) => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'DATABASE_URL not configured' }),
    };
  }

  const pool = new Pool({
    connectionString: databaseUrl,
  });

  try {
    const inactiveDays = parseInt(process.env.CLEANUP_INACTIVE_DAYS) || 365;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - inactiveDays);

    const result = await pool.query(
      `UPDATE users
       SET status = 'inactive', updated_at = NOW()
       WHERE last_login < $1 AND status != 'inactive'`,
      [cutoffDate]
    );

    await pool.end();

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        inactiveUsersUpdated: result.rowCount,
        cutoffDate: cutoffDate.toISOString(),
      }),
    };
  } catch (error) {
    await pool.end();
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};