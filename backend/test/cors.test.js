import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/createApp.js';

test('only the configured frontend can make cross-origin requests', async () => {
  const origin = 'https://directory.example.com';
  const app = createApp({ secret: 'local-test-secret-with-at-least-32-characters', corsOrigin: origin });
  const response = await request(app).options('/api/v1/emp/employees')
    .set('Origin', origin).set('Access-Control-Request-Method', 'PUT')
    .set('Access-Control-Request-Headers', 'Authorization,Content-Type');
  assert.equal(response.status, 204);
  assert.equal(response.headers['access-control-allow-origin'], origin);
  assert.match(response.headers['access-control-allow-headers'], /Authorization/);
  const denied = await request(app).get('/health').set('Origin', origin + '.other.example');
  assert.equal(denied.status, 403);
  assert.equal(denied.headers['access-control-allow-origin'], undefined);
  assert.equal((await request(app).get('/health')).status, 200);
});
