const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://app_user:app_password@localhost:5432/saas_db',
});

/**
 * Executes queries within a tenant-isolated transaction using RLS.
 * Enforces atomic checkout, BEGIN, SET LOCAL app.current_tenant, COMMIT/ROLLBACK, and release.
 *
 * @param {string} tenantId - UUID of the tenant
 * @param {Function} callback - Async function receiving the pg client
 */
async function runWithTenantContext(tenantId, callback) {
  if (!tenantId) {
    throw new Error('Tenant ID is required for tenant-scoped operations.');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // SET LOCAL limits setting scope strictly to this single transaction
    await client.query("SELECT set_config('app.current_tenant', $1, true)", [tenantId]);
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  pool,
  runWithTenantContext,
};
