const UserRegistrationService = require('../src/UserRegistrationService');
const { createTestDatabase } = require('../src/database');

describe('UserRegistrationService', () => {
  let db;
  let service;

  beforeEach(() => {
    db = createTestDatabase();
    service = new UserRegistrationService(db);
  });

  afterEach(() => {
    db.close();
  });

  describe('validateEmailFormat', () => {
    it('should accept a valid email', () => {
      const result = service.validateEmailFormat('user@example.com');
      expect(result.valid).toBe(true);
    });

    it('should accept emails with subdomains', () => {
      const result = service.validateEmailFormat('user@mail.example.com');
      expect(result.valid).toBe(true);
    });

    it('should accept emails with plus addressing', () => {
      const result = service.validateEmailFormat('user+tag@example.com');
      expect(result.valid).toBe(true);
    });

    it('should reject an empty string', () => {
      const result = service.validateEmailFormat('');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Email is required and must not be empty.');
    });

    it('should reject null', () => {
      const result = service.validateEmailFormat(null);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Email is required and must not be empty.');
    });

    it('should reject undefined', () => {
      const result = service.validateEmailFormat(undefined);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Email is required and must not be empty.');
    });

    it('should reject whitespace-only input', () => {
      const result = service.validateEmailFormat('   ');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Email is required and must not be empty.');
    });

    it('should reject email without @', () => {
      const result = service.validateEmailFormat('userexample.com');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid email format.');
    });

    it('should reject email without domain', () => {
      const result = service.validateEmailFormat('user@');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid email format.');
    });

    it('should reject email without local part', () => {
      const result = service.validateEmailFormat('@example.com');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid email format.');
    });

    it('should reject email with spaces', () => {
      const result = service.validateEmailFormat('user @example.com');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid email format.');
    });

    it('should reject email without TLD', () => {
      const result = service.validateEmailFormat('user@example');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid email format.');
    });

    it('should reject email with single-char TLD', () => {
      const result = service.validateEmailFormat('user@example.c');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Invalid email format.');
    });

    it('should reject non-string input', () => {
      const result = service.validateEmailFormat(12345);
      expect(result.valid).toBe(false);
    });
  });

  describe('registerUser', () => {
    it('should register a user with valid, unique email (TC-1)', () => {
      const result = service.registerUser('newuser@example.com', 'user-001');
      expect(result.success).toBe(true);
      expect(result.status).toBe(200);
      expect(result.message).toBe('Email registered successfully.');
    });

    it('should reject registration with invalid email format (TC-2)', () => {
      const result = service.registerUser('invalid-email', 'user-001');
      expect(result.success).toBe(false);
      expect(result.status).toBe(400);
      expect(result.message).toBe('Invalid email format.');
    });

    it('should reject registration with duplicate email (TC-3)', () => {
      service.registerUser('existing@example.com', 'user-001');
      const result = service.registerUser('existing@example.com', 'user-002');
      expect(result.success).toBe(false);
      expect(result.status).toBe(409);
      expect(result.message).toBe('Email already in use.');
    });

    it('should reject registration with empty email (TC-4 / EC-003)', () => {
      const result = service.registerUser('', 'user-001');
      expect(result.success).toBe(false);
      expect(result.status).toBe(400);
      expect(result.message).toBe('Email is required and must not be empty.');
    });

    it('should reject registration with missing userID', () => {
      const result = service.registerUser('user@example.com', '');
      expect(result.success).toBe(false);
      expect(result.status).toBe(400);
      expect(result.message).toBe('userID is required and must not be empty.');
    });

    it('should reject registration with null userID', () => {
      const result = service.registerUser('user@example.com', null);
      expect(result.success).toBe(false);
      expect(result.status).toBe(400);
    });

    it('should normalize email to lowercase for uniqueness', () => {
      service.registerUser('User@Example.COM', 'user-001');
      const result = service.registerUser('user@example.com', 'user-002');
      expect(result.success).toBe(false);
      expect(result.status).toBe(409);
    });

    it('should trim whitespace from email', () => {
      const result = service.registerUser('  user@example.com  ', 'user-001');
      expect(result.success).toBe(true);
      expect(result.status).toBe(200);
    });

    it('should allow different users with different emails', () => {
      const result1 = service.registerUser('alice@example.com', 'user-001');
      const result2 = service.registerUser('bob@example.com', 'user-002');
      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);
    });
  });

  describe('isEmailRegistered', () => {
    it('should return false for unregistered email', () => {
      expect(service.isEmailRegistered('new@example.com')).toBe(false);
    });

    it('should return true for registered email', () => {
      service.registerUser('existing@example.com', 'user-001');
      expect(service.isEmailRegistered('existing@example.com')).toBe(true);
    });
  });
});
