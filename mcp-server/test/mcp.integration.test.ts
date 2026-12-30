import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createHttpApp } from '../src/app.js';

describe('IA Engenheiro MCP Streamable HTTP integration', () => {
  let app: ReturnType<typeof createHttpApp>;
  let client: Client;

  beforeEach(async () => {
    app = createHttpApp({ host: '127.0.0.1', allowedHosts: [] });
    const address = await app.listen({ host: '127.0.0.1', port: 0 });
    const endpoint = new URL('/mcp', address);
    const transport = new StreamableHTTPClientTransport(endpoint);
    client = new Client(
      { name: 'ia-engenheiro-integration-test', version: '0.1.0' },
      { versionNegotiation: { mode: 'auto' } }
    );
    await client.connect(transport);
  });

  afterEach(async () => {
    await client.close();
    await app.close();
  });

  it('serves the health endpoint over HTTP', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      status: 'ok',
      service: 'ia-engenheiro',
      transport: 'streamable-http',
      endpoint: '/mcp'
    });
  });

  it('discovers exactly five MCP tools', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual([
      'get_curriculum_path',
      'get_engineering_workflow',
      'get_specialist_profile',
      'list_specialists',
      'route_engineering_task'
    ]);
    for (const tool of tools) {
      expect(tool.inputSchema).toBeDefined();
      expect(tool.outputSchema).toBeDefined();
    }
  });

  it('executes the specialist catalogue and validates structured output', async () => {
    const result = await client.callTool({ name: 'list_specialists', arguments: {} });
    expect(result.isError).not.toBe(true);
    expect(result.structuredContent).toBeDefined();
    expect((result.structuredContent as { specialists: unknown[] }).specialists).toHaveLength(12);
  });

  it('executes specialist profile lookup', async () => {
    const result = await client.callTool({
      name: 'get_specialist_profile',
      arguments: { specialist_id: 'arquiteto-software' }
    });
    expect(result.isError).not.toBe(true);
    expect(result.structuredContent).toBeDefined();
  });

  it('routes an engineering request and returns structured data', async () => {
    const result = await client.callTool({
      name: 'route_engineering_task',
      arguments: {
        objective: 'Revisar autenticação, autorização e permissões da API.',
        mode: 'review'
      }
    });
    expect(result.isError).not.toBe(true);
    const data = result.structuredContent as {
      primary: { id: string };
      supporting: Array<{ id: string }>;
    };
    expect([data.primary, ...data.supporting].some((item) => item.id === 'especialista-seguranca')).toBe(true);
  });

  it('executes workflow and curriculum queries', async () => {
    const workflow = await client.callTool({
      name: 'get_engineering_workflow',
      arguments: { workflow_id: 'arquitetura-sistema' }
    });
    expect(workflow.isError).not.toBe(true);
    expect(workflow.structuredContent).toBeDefined();

    const curriculum = await client.callTool({
      name: 'get_curriculum_path',
      arguments: { area: 'engenharia_computacao', level: 'advanced' }
    });
    expect(curriculum.isError).not.toBe(true);
    expect((curriculum.structuredContent as { modules: string[] }).modules)
      .toContain('Sistemas embarcados');
  });

  it('rejects invalid tool input', async () => {
    const result = await client.callTool({
      name: 'get_curriculum_path',
      arguments: { area: 'medicina', level: 'beginner' }
    });
    expect(result.isError).toBe(true);
  });
});
