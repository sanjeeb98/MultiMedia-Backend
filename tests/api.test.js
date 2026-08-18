const request = require('supertest');
const app = require('../src/app');

describe('Health & Auth validation', () => {
  test('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('POST /api/auth/register rejects invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'testuser', email: 'bad', password: 'secret1' });
    expect(res.status).toBe(400);
  });

  test('POST /api/auth/login rejects missing password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com' });
    expect(res.status).toBe(400);
  });

  test('GET /api/search requires authentication', async () => {
    const res = await request(app).get('/api/search?query=test');
    expect(res.status).toBe(401);
  });
});
