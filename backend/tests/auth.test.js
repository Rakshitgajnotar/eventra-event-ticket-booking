const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

describe('Auth API Integration', () => {
  it('registers a new user and returns a JWT token without password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Jordan Taylor',
      email: 'jordan@eventra.io',
      password: 'Password123',
      role: 'admin', // mass-assignment attempt must be ignored
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('jordan@eventra.io');
    expect(res.body.data.user.role).toBe('user');
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects duplicate email registration with 409', async () => {
    await User.create({
      name: 'Existing User',
      email: 'dup@eventra.io',
      password: 'Password123',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Another User',
      email: 'dup@eventra.io',
      password: 'Password123',
    });

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('logs in an existing user with valid credentials', async () => {
    await User.create({
      name: 'Login User',
      email: 'login@eventra.io',
      password: 'Password123',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'login@eventra.io',
      password: 'Password123',
    });

    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data.token).toBeDefined();
    expect(loginRes.body.data.user.password).toBeUndefined();
  });

  it('rejects login with incorrect password (401)', async () => {
    await User.create({
      name: 'Login User',
      email: 'wrong@eventra.io',
      password: 'Password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'wrong@eventra.io',
      password: 'WrongPassword',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects protected endpoint access without token (401)', async () => {
    const res = await request(app).get('/api/bookings/me');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects protected endpoint access with invalid JWT (401)', async () => {
    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', 'Bearer invalid.jwt.token');

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
