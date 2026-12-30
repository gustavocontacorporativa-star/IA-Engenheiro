import { describe, expect, it } from 'vitest';
import { readServerConfig } from '../src/server-config.js';

describe('readServerConfig', () => {
  it('uses loopback and the default port for local development', () => {
    expect(readServerConfig({})).toEqual({ host: '127.0.0.1', port: 3000, allowedHosts: [] });
  });

  it('binds to all interfaces on Render and restricts the allowed host', () => {
    expect(readServerConfig({ RENDER_EXTERNAL_HOSTNAME: 'ia-engenheiro.onrender.com', PORT: '10000' }))
      .toEqual({ host: '0.0.0.0', port: 10000, allowedHosts: ['ia-engenheiro.onrender.com'] });
  });

  it('rejects invalid ports and host values', () => {
    expect(() => readServerConfig({ PORT: 'abc' })).toThrow(/PORT/);
    expect(() => readServerConfig({ PORT: '65536' })).toThrow(/PORT/);
    expect(() => readServerConfig({ HOST: '192.168.1.5' })).toThrow(/HOST/);
  });

  it('requires an allowed host when binding publicly', () => {
    expect(() => readServerConfig({ HOST: '0.0.0.0' })).toThrow(/MCP_ALLOWED_HOSTS/);
  });

  it('rejects an allowlist that excludes the Render hostname', () => {
    expect(() => readServerConfig({
      RENDER_EXTERNAL_HOSTNAME: 'ia-engenheiro.onrender.com',
      MCP_ALLOWED_HOSTS: 'example.com'
    })).toThrow(/RENDER_EXTERNAL_HOSTNAME/);
  });
});
