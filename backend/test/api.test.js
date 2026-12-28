const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

process.env.DB_STORAGE = ':memory:';
const { app, initialize } = require('../server');
const sequelize = require('../database');
let server;
let base;

async function request(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {})
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });
  return { status: response.status, body: await response.json() };
}

before(async () => {
  await initialize({ seed: false });
  server = await new Promise((resolve) => {
    const listener = app.listen(0, () => resolve(listener));
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await sequelize.close();
});

test('authentication, post and comment CRUD, likes and cascade deletion', async () => {
  const register = (name, email) => request('/api/auth/register', {
    method: 'POST', body: { name, email, password: 'pass123' }
  });
  const alice = await register('Alice', 'Alice@example.com');
  const bob = await register('Bob', 'bob@example.com');
  assert.equal(alice.status, 201);
  assert.equal(bob.status, 201);
  assert.equal(alice.body.user.email, 'alice@example.com');
  assert.equal(alice.body.user.passwordHash, undefined);
  assert.equal((await register('Other', 'ALICE@example.com')).status, 409);
  assert.equal((await request('/api/auth/login', { method: 'POST', body: { email: 'alice@example.com', password: 'wrong' } })).status, 401);
  const login = await request('/api/auth/login', { method: 'POST', body: { email: 'ALICE@example.com', password: 'pass123' } });
  assert.equal(login.status, 200);
  const refresh = await request('/api/auth/refresh', { method: 'POST', body: { refreshToken: login.body.refreshToken } });
  assert.equal(refresh.status, 200);
  assert.equal((await request('/api/auth/me', { token: refresh.body.accessToken })).body.id, alice.body.user.id);
  assert.equal((await request('/api/auth/me', { token: login.body.refreshToken })).status, 401);

  const a = alice.body.accessToken;
  const b = bob.body.accessToken;
  assert.equal((await request('/api/posts', { method: 'POST', body: { content: 'No token' } })).status, 401);
  assert.equal((await request('/api/posts', { method: 'POST', token: a, body: { content: ' '.repeat(5) } })).status, 400);
  assert.equal((await request('/api/posts', { method: 'POST', token: a, body: { content: 'x'.repeat(281) } })).status, 400);
  const maxLength = await request('/api/posts', { method: 'POST', token: a, body: { content: '🐦'.repeat(280) } });
  assert.equal(maxLength.status, 201);
  assert.equal((await request(`/api/posts/${maxLength.body.id}`, { method: 'DELETE', token: a })).status, 200);
  const created = await request('/api/posts', { method: 'POST', token: a, body: { content: ' Hello ' } });
  assert.equal(created.status, 201);
  assert.equal(created.body.content, 'Hello');
  assert.deepEqual(created.body.author, { id: alice.body.user.id, name: 'Alice' });
  const id = created.body.id;
  assert.equal((await request(`/api/posts/${id}`, { method: 'PUT', token: b, body: { content: 'No' } })).status, 403);
  assert.equal((await request(`/api/posts/${id}`, { method: 'DELETE', token: b })).status, 403);
  assert.equal((await request(`/api/posts/${id}`, { method: 'PUT', token: a, body: { content: 'Updated' } })).body.content, 'Updated');

  const comment = await request(`/api/posts/${id}/comments`, { method: 'POST', token: b, body: { content: 'Hello!' } });
  assert.equal(comment.status, 201);
  const commentId = comment.body.id;
  assert.equal((await request(`/api/comments/${commentId}`)).body.author.id, bob.body.user.id);
  assert.equal((await request(`/api/comments/${commentId}`, { method: 'PUT', token: a, body: { content: 'No' } })).status, 403);
  assert.equal((await request(`/api/comments/${commentId}`, { method: 'DELETE', token: a })).status, 403);
  assert.equal((await request(`/api/comments/${commentId}`, { method: 'PUT', token: b, body: { content: 'Edited' } })).body.content, 'Edited');
  assert.equal((await request(`/api/posts/${id}/comments`)).body.length, 1);

  const simultaneousLikes = await Promise.all(Array.from({ length: 3 }, () =>
    request(`/api/posts/${id}/like`, { method: 'POST', token: b })));
  assert.ok(simultaneousLikes.every((result) => result.status === 200 && result.body.likesCount === 1));
  assert.equal((await request(`/api/posts/${id}/like`, { method: 'POST', token: b })).body.likesCount, 1);
  assert.equal((await request(`/api/posts/${id}/like`, { method: 'POST', token: a })).body.likesCount, 2);
  let post = await request(`/api/posts/${id}`);
  assert.equal(post.body.likesCount, 2);
  assert.equal(post.body.commentsCount, 1);
  assert.equal((await request('/api/posts')).body[0].id, id);
  assert.equal((await request(`/api/posts/${id}/like`, { method: 'DELETE', token: b })).body.likesCount, 1);
  assert.equal((await request(`/api/posts/${id}/like`, { method: 'DELETE', token: b })).body.likesCount, 1);
  assert.equal((await request(`/api/comments/${commentId}`, { method: 'DELETE', token: b })).status, 200);
  assert.equal((await request(`/api/comments/${commentId}`)).status, 404);
  const secondComment = await request(`/api/posts/${id}/comments`, { method: 'POST', token: b, body: { content: 'Again' } });
  assert.equal((await request(`/api/posts/${id}`, { method: 'DELETE', token: a })).status, 200);
  assert.equal((await request(`/api/comments/${secondComment.body.id}`)).status, 404);
  assert.equal((await request(`/api/posts/${id}`)).status, 404);
  assert.equal((await request(`/api/posts/${id}/like`, { method: 'POST', token: a })).status, 404);
  const { Like } = require('../models');
  assert.equal(await Like.count(), 0);
});
