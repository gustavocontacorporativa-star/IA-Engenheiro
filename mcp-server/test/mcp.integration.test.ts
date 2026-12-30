import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createMcpServer } from '../src/create-mcp-server.js';

describe('IA Engenheiro MCP protocol', () => {
  let handler: ReturnType<typeof createMcpHandler>;
  let client: Client;
  beforeEach(async () => {
    handler = createMcpHandler(createMcpServer);
    const transport = new StreamableHTTPClientTransport(new URL('http://test.local/mcp'), {
      fetch: (url, init) => handler.fetch(new Request(url, init))
    });
    client = new Client({ name:'ia-engenheiro-test-client', version:'0.1.0' }, { versionNegotiation:{ mode:'auto' } });
    await client.connect(transport);
  });
  afterEach(async () => { await client.close(); await handler.close(); });

  it('advertises all five tools with schemas', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual([
      'get_curriculum_path','get_engineering_workflow','get_specialist_profile','list_specialists','route_engineering_task'
    ]);
    for (const tool of tools) expect(tool.inputSchema).toBeDefined();
  });
  it('returns specialist catalogue', async () => {
    const result = await client.callTool({ name:'list_specialists', arguments:{} });
    expect(result.isError).not.toBe(true);
    expect(JSON.stringify(result.content)).toContain('especialista-seguranca');
  });
  it('routes Portuguese security requests', async () => {
    const result = await client.callTool({ name:'route_engineering_task', arguments:{
      objective:'Revisar autenticação, autorização e permissões da API.', mode:'review'
    }});
    expect(result.isError).not.toBe(true);
    expect(JSON.stringify(result.content)).toContain('especialista-seguranca');
  });
  it('returns architecture workflow', async () => {
    const result = await client.callTool({ name:'get_engineering_workflow', arguments:{ workflow_id:'arquitetura-sistema' }});
    expect(result.isError).not.toBe(true);
    expect(JSON.stringify(result.content)).toContain('arquitetura-sistema');
  });
  it('returns advanced computer engineering curriculum', async () => {
    const result = await client.callTool({ name:'get_curriculum_path', arguments:{ area:'engenharia_computacao', level:'advanced' }});
    expect(result.isError).not.toBe(true);
    expect(JSON.stringify(result.content)).toContain('Sistemas embarcados');
  });
  it('rejects invalid arguments', async () => {
    const result = await client.callTool({ name:'get_curriculum_path', arguments:{ area:'medicina', level:'beginner' }});
    expect(result.isError).toBe(true);
  });
});
