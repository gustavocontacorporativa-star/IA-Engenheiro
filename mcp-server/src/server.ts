import { createHttpApp } from './app.js';
import { readServerConfig } from './server-config.js';
import { SERVER_NAME, SERVER_VERSION } from './create-mcp-server.js';

const config = readServerConfig();
const app = createHttpApp(config);

await app.listen({ host: config.host, port: config.port });
app.log.info({
  service: SERVER_NAME,
  version: SERVER_VERSION,
  host: config.host,
  port: config.port,
  allowedHosts: config.allowedHosts
}, 'IA Engenheiro MCP started');

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    void app.close().catch((error: unknown) => {
      app.log.error({ err: error, signal }, 'Graceful shutdown failed');
      process.exitCode = 1;
    });
  });
}
