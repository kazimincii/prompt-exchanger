import { io } from 'socket.io-client';

async function loadTest() {
  const connections = 5000;
  const clients: any[] = [];

  console.log(`Starting load test with ${connections} concurrent connections...`);

  for (let i = 0; i < connections; i++) {
    const client = io('ws://localhost:3001', {
      auth: { token: process.env.TEST_TOKEN },
    });

    client.on('connect', () => {
      if (i % 1000 === 0) console.log(`${i} connections established`);
    });

    clients.push(client);
  }

  // Send messages
  setTimeout(() => {
    clients.forEach((c) => c.emit('ping'));
  }, 5000);

  // Cleanup after 30s
  setTimeout(() => {
    clients.forEach((c) => c.disconnect());
    console.log('Load test completed');
    process.exit(0);
  }, 30000);
}

loadTest();
