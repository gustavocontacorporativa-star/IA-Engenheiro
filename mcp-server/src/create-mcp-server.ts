import { McpServer } from '@modelcontextprotocol/server';
import { registerTools } from './tools/register-tools.js';

export const SERVER_NAME = 'ia-engenheiro';
export const SERVER_VERSION = '0.1.3';

export function createMcpServer(): McpServer {
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });
  registerTools(server);
  return server;
}
