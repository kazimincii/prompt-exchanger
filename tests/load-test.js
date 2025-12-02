/**
 * ===================================
 * K6 LOAD TESTING SCRIPT
 * ===================================
 * Performance testing for API endpoints
 * 
 * Run: k6 run load-test.js
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const loginDuration = new Trend('login_duration');
const imageGenerationDuration = new Trend('image_generation_duration');

// Test configuration
export const options = {
  stages: [
    { duration: '30s', target: 10 },  // Ramp up to 10 users
    { duration: '1m', target: 50 },   // Ramp up to 50 users
    { duration: '2m', target: 50 },   // Stay at 50 users
    { duration: '30s', target: 100 }, // Spike to 100 users
    { duration: '1m', target: 100 },  // Stay at 100 users
    { duration: '30s', target: 0 },   // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests should be below 500ms
    http_req_failed: ['rate<0.01'],   // Error rate should be less than 1%
    errors: ['rate<0.1'],              // Custom error rate
  },
};

const BASE_URL = __ENV.API_URL || 'http://localhost:3000/api';

// Test data
const testUser = {
  email: `test-${Date.now()}@example.com`,
  password: 'TestPassword123!',
  username: `testuser${Date.now()}`,
};

let authToken = '';

export function setup() {
  // Register test user
  const registerRes = http.post(`${BASE_URL}/auth/register`, JSON.stringify(testUser), {
    headers: { 'Content-Type': 'application/json' },
  });

  if (registerRes.status === 201) {
    const body = JSON.parse(registerRes.body);
    authToken = body.tokens.accessToken;
    return { authToken };
  }

  return { authToken: '' };
}

export default function (data) {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${data.authToken}`,
  };

  // Test 1: Health check
  {
    const res = http.get(`${BASE_URL.replace('/api', '')}/health`);
    check(res, {
      'health check status is 200': (r) => r.status === 200,
      'health check has uptime': (r) => JSON.parse(r.body).uptime !== undefined,
    });
  }

  sleep(1);

  // Test 2: Login
  {
    const loginStart = Date.now();
    const res = http.post(
      `${BASE_URL}/auth/login`,
      JSON.stringify({
        email: testUser.email,
        password: testUser.password,
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );

    const success = check(res, {
      'login status is 200': (r) => r.status === 200,
      'login returns token': (r) => JSON.parse(r.body).tokens !== undefined,
    });

    loginDuration.add(Date.now() - loginStart);
    errorRate.add(!success);

    if (res.status === 200) {
      const body = JSON.parse(res.body);
      authToken = body.tokens.accessToken;
      headers.Authorization = `Bearer ${authToken}`;
    }
  }

  sleep(1);

  // Test 3: Get user profile
  {
    const res = http.get(`${BASE_URL}/auth/me`, { headers });
    check(res, {
      'profile status is 200': (r) => r.status === 200,
      'profile has user data': (r) => JSON.parse(r.body).id !== undefined,
    });
  }

  sleep(1);

  // Test 4: List templates
  {
    const res = http.get(`${BASE_URL}/templates?page=1&limit=20`, { headers });
    check(res, {
      'templates status is 200': (r) => r.status === 200,
      'templates returns data': (r) => JSON.parse(r.body).data !== undefined,
    });
  }

  sleep(1);

  // Test 5: List images
  {
    const res = http.get(`${BASE_URL}/images?page=1&limit=20`, { headers });
    check(res, {
      'images status is 200': (r) => r.status === 200,
      'images returns data': (r) => JSON.parse(r.body).data !== undefined,
    });
  }

  sleep(2);

  // Test 6: Generate image (simulated - don't actually generate)
  // Comment out in real load tests to avoid costs
  /*
  {
    const genStart = Date.now();
    const res = http.post(
      `${BASE_URL}/images/generate`,
      JSON.stringify({
        prompt: 'A beautiful sunset over mountains',
        provider: 'flux',
        aspectRatio: '16:9',
      }),
      { headers }
    );

    const success = check(res, {
      'image generation accepted': (r) => r.status === 202 || r.status === 200,
    });

    imageGenerationDuration.add(Date.now() - genStart);
    errorRate.add(!success);
  }
  */

  sleep(2);
}

export function teardown(data) {
  // Cleanup: Could delete test user or clear test data
  console.log('Load test completed');
}
