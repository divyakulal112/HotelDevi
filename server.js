import { createServer } from 'vite';

async function start() {
  const server = await createServer({
    configFile: './vite.config.js',
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
    },
  });
  await server.listen();
  server.printUrls();
  console.log('Sri Devi Hotel server running successfully!');
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
