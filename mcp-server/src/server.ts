import { createMcpFastifyApp } from '@modelcontextprotocol/fastify';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createMcpServer, SERVER_NAME, SERVER_VERSION } from './create-mcp-server.js';

const renderHostname = process.env.RENDER_EXTERNAL_HOSTNAME?.trim();
const host = process.env.HOST ?? (renderHostname ? '0.0.0.0' : '127.0.0.1');
const port = Number(process.env.PORT ?? 3000);
const configuredHosts = (process.env.MCP_ALLOWED_HOSTS ?? '').split(',').map((value) => value.trim()).filter(Boolean);
const allowedHosts = configuredHosts.length > 0 ? configuredHosts : renderHostname ? [renderHostname] : [];

if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT deve ser um inteiro entre 1 e 65535.');
if (host === '0.0.0.0' && allowedHosts.length === 0) throw new Error('MCP_ALLOWED_HOSTS ou RENDER_EXTERNAL_HOSTNAME é obrigatório quando HOST=0.0.0.0.');
if (!['0.0.0.0', '127.0.0.1', '::1'].includes(host)) throw new Error('HOST não permitido.');

const app = createMcpFastifyApp({ host, ...(allowedHosts.length > 0 ? { allowedHosts } : {}) });
const mcpHandler = toNodeHandler(createMcpHandler(createMcpServer));

app.get('/health', async () => ({ status:'ok', service:SERVER_NAME, version:SERVER_VERSION, transport:'streamable-http', endpoint:'/mcp' }));
app.all('/mcp', (request, reply) => mcpHandler(
  request.raw as unknown as Parameters<typeof mcpHandler>[0],
  reply.raw as Parameters<typeof mcpHandler>[1],
  request.body
));
app.setErrorHandler((error, request, reply) => {
  request.log.error({ err:error }, 'HTTP request failed');
  const candidateStatus = typeof error === 'object' && error !== null && 'statusCode' in error
    ? (error as { statusCode?: unknown }).statusCode
    : undefined;
  const statusCode = typeof candidateStatus === 'number' && candidateStatus >= 400 && candidateStatus < 500
    ? candidateStatus
    : 500;
  const safeMessage = error instanceof Error ? error.message : 'Erro desconhecido.';
  return reply.code(statusCode).send({
    statusCode,
    error: statusCode >= 500 ? 'Internal Server Error' : 'Bad Request',
    message: statusCode >= 500 ? 'A solicitação não pôde ser processada.' : safeMessage
  });
});
await app.listen({ host, port });
app.log.info({ service:SERVER_NAME, version:SERVER_VERSION, host, port, allowedHosts }, 'IA Engenheiro MCP started');
for (const signal of ['SIGINT','SIGTERM'] as const) {
  process.once(signal, () => { void app.close().catch((error:unknown) => {
    app.log.error({ err:error, signal }, 'Graceful shutdown failed'); process.exitCode = 1;
  }); });
}
