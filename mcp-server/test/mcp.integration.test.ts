import {afterEach,beforeEach,describe,expect,it} from 'vitest';
import {Client,StreamableHTTPClientTransport} from '@modelcontextprotocol/client';
import {createMcpHandler} from '@modelcontextprotocol/server';
import {createMcpServer} from '../src/create-mcp-server.js';
describe('IA Engenheiro MCP protocol',()=>{
 let handler:ReturnType<typeof createMcpHandler>;let client:Client;
 beforeEach(async()=>{handler=createMcpHandler(createMcpServer);const transport=new StreamableHTTPClientTransport(new URL('http://test.local/mcp'),{fetch:(url,init)=>handler.fetch(new Request(url,init))});client=new Client({name:'ia-engenheiro-test-client',version:'0.1.0'},{versionNegotiation:{mode:'auto'}});await client.connect(transport);});
 afterEach(async()=>{await client.close();await handler.close();});
 it('lists five tools and their input schemas',async()=>{const {tools}=await client.listTools();expect(tools.map(t=>t.name).sort()).toEqual(['get_curriculum_path','get_engineering_workflow','get_specialist_profile','list_specialists','route_engineering_task']);for(const tool of tools)expect(tool.inputSchema).toBeDefined();});
 it('returns structured specialist catalogue',async()=>{const r=await client.callTool({name:'list_specialists',arguments:{}});expect(r.isError).not.toBe(true);expect(r.structuredContent).toBeDefined();expect((r.structuredContent as {specialists:Array<{id:string}>}).specialists).toHaveLength(12);});
 it('routes security requests and returns structured output',async()=>{const r=await client.callTool({name:'route_engineering_task',arguments:{objective:'Revisar autenticação, autorização e permissões da API.',mode:'review'}});expect(r.isError).not.toBe(true);const p=r.structuredContent as {primary:{id:string};supporting:Array<{id:string}>};expect([p.primary,...p.supporting].some(x=>x.id==='especialista-seguranca')).toBe(true);});
 it('returns workflow and curriculum data',async()=>{const w=await client.callTool({name:'get_engineering_workflow',arguments:{workflow_id:'arquitetura-sistema'}});expect(w.isError).not.toBe(true);expect(w.structuredContent).toBeDefined();const c=await client.callTool({name:'get_curriculum_path',arguments:{area:'engenharia_computacao',level:'advanced'}});expect(c.isError).not.toBe(true);expect((c.structuredContent as {modules:string[]}).modules).toContain('Sistemas embarcados');});
 it('rejects invalid input schema',async()=>{const r=await client.callTool({name:'get_curriculum_path',arguments:{area:'medicina',level:'beginner'}});expect(r.isError).toBe(true);});
});
