import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Sajilo Auth & Role-Based Access Control Skeleton', () => {
  it('GET /api/health returns ok', async () => {
    const app = createApp();
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', service: 'sajilo-api' });
  });

  it('registers a customer, sets httpOnly cookies, and rejects duplicate phone with 409', async () => {
    const app = createApp();

    const first = await request(app).post('/api/auth/register').send({
      phone: '9841234567',
      name: 'Aayush Karki',
      password: 'Password123!',
    });

    expect(first.status).toBe(201);
    expect(first.body.user.role).toBe('customer');
    expect(first.body.user.passwordHash).toBeUndefined();
    expect(first.headers['set-cookie']).toBeDefined();

    const duplicate = await request(app).post('/api/auth/register').send({
      phone: '9841234567',
      name: 'Aayush Karki',
      password: 'Password123!',
    });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('PHONE_EXISTS');
  });

  it('enforces role-based access control on provider/admin routes', async () => {
    const app = createApp();
    const customerAgent = request.agent(app);

    await customerAgent.post('/api/auth/register').send({
      phone: '9801112233',
      name: 'Nisha Rai',
      password: 'Password123!',
      role: 'customer',
    });

    const meRes = await customerAgent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.name).toBe('Nisha Rai');

    const providerRouteRes = await customerAgent.get('/api/auth/provider/check');
    expect(providerRouteRes.status).toBe(403);

    const adminRouteRes = await customerAgent.get('/api/auth/admin/check');
    expect(adminRouteRes.status).toBe(403);

    const providerAgent = request.agent(app);
    await providerAgent.post('/api/auth/register').send({
      phone: '9851098765',
      name: 'Suman Shrestha',
      password: 'Password123!',
      role: 'provider',
    });

    const providerAllowed = await providerAgent.get('/api/auth/provider/check');
    expect(providerAllowed.status).toBe(200);
    expect(providerAllowed.body.scope).toBe('provider');
  });

  it('rotates refresh tokens and revokes them on logout', async () => {
    const app = createApp();
    const agent = request.agent(app);

    await agent.post('/api/auth/register').send({
      phone: '9812345678',
      name: 'Rajan Maharjan',
      password: 'Password123!',
    });

    const refreshRes = await agent.post('/api/auth/refresh');
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.user.phone).toBe('9812345678');

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    const afterLogoutMe = await agent.get('/api/auth/me');
    expect(afterLogoutMe.status).toBe(401);

    const afterLogoutRefresh = await agent.post('/api/auth/refresh');
    expect(afterLogoutRefresh.status).toBe(401);
  });

  it('rejects invalid phone format with 400 validation error', async () => {
    const app = createApp();
    const res = await request(app).post('/api/auth/register').send({
      phone: '12345',
      name: 'Test',
      password: 'short',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
