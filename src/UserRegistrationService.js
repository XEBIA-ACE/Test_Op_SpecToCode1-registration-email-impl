/**
 * Handles user registration with email format validation and uniqueness enforcement.
 */
class UserRegistrationService {
  constructor(db) {
    this.db = db;
    this.insertStmt = db.prepare('INSERT INTO users (userID, email) VALUES (?, ?)');
    this.findByEmailStmt = db.prepare('SELECT userID, email FROM users WHERE email = ?');
  }

  /**
   * Validates email format using an RFC-5322-aligned regex pattern.
   * @param {string} email
   * @returns {{ valid: boolean, error?: string }}
   */
  validateEmailFormat(email) {
    if (!email || typeof email !== 'string' || email.trim().length === 0) {
      return { valid: false, error: 'Email is required and must not be empty.' };
    }

    const trimmed = email.trim();

    // RFC-5322 simplified pattern:
    // local-part @ domain
    // local-part: alphanumeric plus allowed special chars, dots allowed but not leading/trailing/consecutive
    // domain: labels separated by dots, each 1-63 chars, TLD at least 2 alpha chars
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(trimmed)) {
      return { valid: false, error: 'Invalid email format.' };
    }

    if (trimmed.length > 254) {
      return { valid: false, error: 'Email address exceeds maximum length.' };
    }

    return { valid: true };
  }

  /**
   * Checks whether the given email is already registered.
   * @param {string} email
   * @returns {boolean}
   */
  isEmailRegistered(email) {
    const row = this.findByEmailStmt.get(email.trim().toLowerCase());
    return !!row;
  }

  /**
   * Registers a new user with the given email and userID.
   * Validates email format, enforces uniqueness, then inserts the record.
   *
   * @param {string} email
   * @param {string} userID
   * @returns {{ success: boolean, status: number, message: string }}
   */
  registerUser(email, userID) {
    // Validate userID
    if (!userID || typeof userID !== 'string' || userID.trim().length === 0) {
      return {
        success: false,
        status: 400,
        message: 'userID is required and must not be empty.',
      };
    }

    // FR-001 / FR-003: Validate email format before attempting registration
    const formatResult = this.validateEmailFormat(email);
    if (!formatResult.valid) {
      return {
        success: false,
        status: 400,
        message: formatResult.error,
      };
    }

    const normalizedEmail = email.trim().toLowerCase();

    // FR-002 / FR-005: Enforce email uniqueness
    if (this.isEmailRegistered(normalizedEmail)) {
      return {
        success: false,
        status: 409,
        message: 'Email already in use.',
      };
    }

    // Insert user record
    try {
      this.insertStmt.run(userID.trim(), normalizedEmail);
    } catch (err) {
      // Handle race condition where a concurrent insert happened
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE' || (err.message && err.message.includes('UNIQUE constraint failed'))) {
        return {
          success: false,
          status: 409,
          message: 'Email already in use.',
        };
      }
      throw err;
    }

    return {
      success: true,
      status: 200,
      message: 'Email registered successfully.',
    };
  }
}

module.exports = UserRegistrationService;
