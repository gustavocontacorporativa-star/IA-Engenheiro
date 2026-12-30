import { createMcpFastifyApp } from '@modelcontextprotocol/fastify';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler } from '@modelcontextprotocol/server';
import type { ServerConfig } from './server-config.js';
import { createMcpServer, SERVER_NAME, SERVER_VERSION } from './create-mcp-server.js';

export function createHttpApp(config: Pick<ServerConfig, 'host' | 'allowedHosts'>) {
  const app = createMcpFastifyApp({
    host: config.host,
    ...(config.allowedHosts.length > 0 ? { allowedHosts: config.allowedHosts } : {})
  });
  const mcpHandler = toNodeHandler(createMcpHandler(createMcpServer));

  app.get('/health', async () => ({
    status: 'ok',
    service: SERVER_NAME,
    version: SERVER_VERSION,
    transport: 'streamable-http',
    endpoint: '/mcp',
    gitCommit: process.env.RENDER_GIT_COMMIT ?? null
  }));

  app.all('/mcp', (request, reply) => mcpHandler(
    request.raw as unknown as Parameters<typeof mcpHandler>[0],
    reply.raw as Parameters<typeof mcpHandler>[1],
    request.body
  ));

  app.setErrorHandler((error, request, reply) => {
    request.log.error({ err: error }, 'HTTP request failed');
    const candidateStatus = typeof error === 'object' && error !== null && 'statusCode' in error
      ? (error as { statusCode?: unknown }).statusCode
      : undefined;
    const statusCode = typeof candidateStatus === 'number' &&
      candidateStatus >= 400 &&
      candidateStatus < 500
      ? candidateStatus
      : 500;

    return reply.code(statusCode).send({
      statusCode,
      error: statusCode >= 500 ? 'Internal Server Error' : 'Bad Request',
      message: statusCode >= 500
        ? 'A solicitação não pôde ser processada.'
        : 'A solicitação HTTP é inválida.'
    });
  });

  return app;
}
