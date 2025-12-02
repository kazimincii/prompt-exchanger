const http = require('http');

const TOTAL_REQUESTS = 1000;
const CONCURRENCY = 50;
const URL = 'http://localhost:3000/health'; // Simple endpoint for baseline

let completed = 0;
let errors = 0;
let totalTime = 0;
const startTime = Date.now();

function makeRequest() {
  if (completed >= TOTAL_REQUESTS) return;

  const reqStart = Date.now();
  http.get(URL, (res) => {
    res.on('data', () => {});
    res.on('end', () => {
      const duration = Date.now() - reqStart;
      totalTime += duration;
      completed++;
      
      if (completed % 100 === 0) {
        console.log(`Completed ${completed}/${TOTAL_REQUESTS} requests...`);
      }

      if (completed < TOTAL_REQUESTS) {
        makeRequest();
      } else if (completed === TOTAL_REQUESTS) {
        finish();
      }
    });
  }).on('error', (err) => {
    errors++;
    completed++;
    if (completed < TOTAL_REQUESTS) makeRequest();
    else finish();
  });
}

function finish() {
  const totalDuration = (Date.now() - startTime) / 1000;
  const avgLatency = totalTime / TOTAL_REQUESTS;
  const rps = TOTAL_REQUESTS / totalDuration;

  console.log('\n--- Load Test Results ---');
  console.log(`Total Requests: ${TOTAL_REQUESTS}`);
  console.log(`Concurrency: ${CONCURRENCY}`);
  console.log(`Total Time: ${totalDuration.toFixed(2)}s`);
  console.log(`RPS: ${rps.toFixed(2)}`);
  console.log(`Avg Latency: ${avgLatency.toFixed(2)}ms`);
  console.log(`Errors: ${errors}`);
}

console.log(`Starting load test on ${URL} with ${CONCURRENCY} concurrent requests...`);
for (let i = 0; i < CONCURRENCY; i++) {
  makeRequest();
}
