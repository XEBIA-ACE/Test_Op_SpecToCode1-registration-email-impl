const request = require('supertest');
const createApp = require('../src/app');
const { createTestDatabase } = require('../src/database');

describe('POST /users/register API', () => {
  let app;
  let db;

  beforeEach(() => {
    db = createTestDatabase();
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it('should return 200 for a valid unique email registration', async () => {
    const res = await request(app)
      .post('/users/register')
      .send({ email: 'test@example.com', userID: 'user-001' })
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Email registered successfully.');
  });

  it('should return 400 for an invalid email format', async () => {
    const res = await request(app)
      .post('/users/register')
      .send({ email: 'not-an-email', userID: 'user-001' })
      .expect('Content-Type', /json/)
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid email format.');
  });

  it('should return 400 for an empty email', async () => {
    const res = await request(app)
      .post('/users/register')
      .send({ email: '', userID: 'user-001' })
      .expect('Content-Type', /json/)
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Email is required and must not be empty.');
  });

  it('should return 400 when email field is missing', async () => {
    const res = await request(app)
      .post('/users/register')
      .send({ userID: 'user-001' })
      .expect('Content-Type', /json/)
      .expect(400);

    expect(res.body.success).toBe(false);
  });

  it('should return 400 when userID is missing', async () => {
    const res = await request(app)
      .post('/users/register')
      .send({ email: 'test@example.com' })
      .expect('Content-Type', /json/)
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('userID is required and must not be empty.');
  });

  it('should return 409 for a duplicate email', async () => {
    await request(app)
      .post('/users/register')
      .send({ email: 'dup@example.com', userID: 'user-001' })
      .expect(200);

    const res = await request(app)
      .post('/users/register')
      .send({ email: 'dup@example.com', userID: 'user-002' })
      .expect('Content-Type', /json/)
      .expect(409);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Email already in use.');
  });

  it('should treat emails case-insensitively for uniqueness', async () => {
    await request(app)
      .post('/users/register')
      .send({ email: 'Test@Example.COM', userID: 'user-001' })
      .expect(200);

    const res = await request(app)
      .post('/users/register')
      .send({ email: 'test@example.com', userID: 'user-002' })
      .expect(409);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Email already in use.');
  });
});

describe('GET /users API', () => {
  let app;
  let db;

  beforeEach(() => {
    db = createTestDatabase();
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it('should return empty array when no users exist', async () => {
    const res = await request(app).get('/users').expect(200);
    expect(res.body).toEqual([]);
  });

  it('should return registered users', async () => {
    await request(app)
      .post('/users/register')
      .send({ email: 'alice@example.com', userID: 'user-001' });

    const res = await request(app).get('/users').expect(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].email).toBe('alice@example.com');
  });
});

describe('GET /users/:id API', () => {
  let app;
  let db;

  beforeEach(() => {
    db = createTestDatabase();
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it('should return 404 for non-existent user', async () => {
    const res = await request(app).get('/users/nonexistent').expect(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('User not found.');
  });

  it('should return user by ID', async () => {
    await request(app)
      .post('/users/register')
      .send({ email: 'alice@example.com', userID: 'user-001' });

    const res = await request(app).get('/users/user-001').expect(200);
    expect(res.body.userID).toBe('user-001');
    expect(res.body.email).toBe('alice@example.com');
  });
});

describe('GET /health', () => {
  let app;
  let db;

  beforeEach(() => {
    db = createTestDatabase();
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it('should return ok status', async () => {
    const res = await request(app).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
  });
});
