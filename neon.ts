// Neon Function Configuration for User Data Cleanup
// This function schedules daily cleanup of inactive users and expired session tokens

import { defineNeonConfig } from '@neon/functions';

export default defineNeonConfig({
  functions: {
    userDataCleanup: {
      runtime: 'nodejs18.x',
      schedule: '0 3 * * *', // Every day at 3 AM local time
      handlers: [
        // Handler for cleaning up inactive users
        {
          name: 'cleanupInactiveUsers',
          entryPoint: 'cleanupInactiveUsers',
          timeout: 300, // 5 minutes
        },
        // Handler for cleaning up expired session tokens
        {
          name: 'cleanupExpiredTokens',
          entryPoint: 'cleanupExpiredTokens',
          timeout: 120, // 2 minutes
        },
      ],
    },
  },
});

// Handler: Cleanup inactive users (not logged in > 365 days)
export async function cleanupInactiveUsers(
  env: { DATABASE_URL: string; JWT_SECRET: string; SCHEDULE_CRON: string; CLEANUP_INACTIVE_DAYS: number; CLEANUP_TOKEN_DAYS: number }
) {
  const { Pool } = require('pg');
  const pool = new Pool({
    connectionString: env.DATABASE_URL,
  });

  const inactiveDays = parseInt(env.CLEANUP_INACTIVE_DAYS) || 365;
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - inactiveDays);

  const result = await pool.query(`
    UPDATE users
    SET status = 'inactive', updated_at = NOW()
    WHERE last_login < $1 AND status != 'inactive';
  `, [cutoffDate]);

  await pool.end();

  return {
    success: true,
    inactiveUsersUpdated: result.rowCount,
    cutoffDate: cutoffDate.toISOString(),
  };
}

// Handler: Cleanup expired session tokens
export async function cleanupExpiredTokens(
  env: { DATABASE_URL: string; JWT_SECRET: string; SCHEDULE_CRON: string; CLEANUP_INACTIVE_DAYS: number; CLEANUP_TOKEN_DAYS: number }
) {
  const { Pool } = require('pg');
  const pool = new Pool({
    connectionString: env.DATABASE_URL,
  });

  const tokenDays = parseInt(env.CLEANUP_TOKEN_DAYS) || 90;
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - tokenDays);

  const result = await pool.query(`
    DELETE FROM session_tokens
    WHERE created_at < $1;
  `, [cutoffDate]);

  await pool.end();

  return {
    success: true,
    expiredTokensDeleted: result.rowCount,
    cutoffDate: cutoffDate.toISOString(),
  };
}