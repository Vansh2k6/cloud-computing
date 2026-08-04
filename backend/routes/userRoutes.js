const express = require('express');
const { runWithTenantContext } = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All user routes require a valid tenant-authenticated JWT.
router.use(authenticateToken);

/**
 * GET /api/users
 * List users in the caller's tenant (RLS-scoped — no WHERE clause needed).
 * password_hash and firebase_uid are never selected, so they can't leak.
 */
router.get('/', async (req, res) => {
  try {
    const users = await runWithTenantContext(req.user.tenant_id, async (client) => {
      const result = await client.query(
        `SELECT id, tenant_id, name, email, role, created_at
         FROM users ORDER BY created_at ASC`
      );
      return result.rows;
    });
    return res.json(users);
  } catch (err) {
    console.error('Fetch users error:', err);
    return res.status(500).json({ error: 'Failed to fetch users', details: err.message });
  }
});

/**
 * GET /api/users/:id
 * Single user by ID within the caller's tenant. A user belonging to another
 * tenant is filtered out by RLS and surfaces as 404.
 */
router.get('/:id', async (req, res) => {
  try {
    const user = await runWithTenantContext(req.user.tenant_id, async (client) => {
      const result = await client.query(
        `SELECT id, tenant_id, name, email, role, created_at
         FROM users WHERE id = $1`,
        [req.params.id]
      );
      return result.rows[0];
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json(user);
  } catch (err) {
    console.error('Fetch user error:', err);
    return res.status(500).json({ error: 'Failed to fetch user', details: err.message });
  }
});

module.exports = router;
