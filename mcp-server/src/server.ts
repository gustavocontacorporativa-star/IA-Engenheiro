import { createMcpFastifyApp } from '@modelcontextprotocol/fastify';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { registerTools } from './tools/register-tools.js';

const VERSION = '0.1.1';
function createMcpServer(): McpServer {
  const server = new McpServer({ name: 'ia-engenheiro', version: VERSION });
  registerTools(server);
  return server;
}
const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 3000);
const allowedHosts = (process.env.MCP_ALLOWED_HOSTS ?? '').split(',').map((v) => v.trim()).filter(Boolean);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT inválida.');
if (host === '0.0.0.0' && allowedHosts.length === 0) throw new Error('MCP_ALLOWED_HOSTS é obrigatório quando HOST=0.0.0.0.');
const app = createMcpFastifyApp({ host, ...(allowedHosts.length > 0 ? { allowedHosts } : {}) });
const handler = toNodeHandler(createMcpHandler(createMcpServer));
app.get('/health', async () => ({ status: 'ok', service: 'ia-engenheiro-mcp', version: VERSION }));
app.all('/mcp', (request, reply) =>
  handler(
    request.raw as unknown as Parameters<typeof handler>[0],
    reply.raw as Parameters<typeof handler>[1],
    request.body
  )
);
await app.listen({ host, port });
console.error(`IA Engenheiro MCP ${VERSION} ouvindo em http://${host}:${port}/mcp`);
