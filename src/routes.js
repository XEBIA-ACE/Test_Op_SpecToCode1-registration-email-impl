const express = require('express');
const UserRegistrationService = require('./UserRegistrationService');

function createRouter(db) {
  const router = express.Router();
  const registrationService = new UserRegistrationService(db);

  /**
   * POST /users/register
   * Request body: { "email": "string", "userID": "string" }
   * Responses:
   *   200 OK - Email registered successfully
   *   400 Bad Request - Invalid email format or missing fields
   *   409 Conflict - Email already in use
   */
  router.post('/users/register', (req, res) => {
    const { email, userID } = req.body;

    // FR-004: Provide feedback to the user on email validity status
    const result = registrationService.registerUser(email, userID);

    return res.status(result.status).json({
      success: result.success,
      message: result.message,
    });
  });

  /**
   * GET /users - List all users (no changes per spec)
   */
  router.get('/users', (_req, res) => {
    const stmt = db.prepare('SELECT userID, email FROM users');
    const users = stmt.all();
    return res.status(200).json(users);
  });

  /**
   * GET /users/:id - Get user by ID (no changes per spec)
   */
  router.get('/users/:id', (req, res) => {
    const stmt = db.prepare('SELECT userID, email FROM users WHERE userID = ?');
    const user = stmt.get(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.status(200).json(user);
  });

  return router;
}

module.exports = createRouter;
