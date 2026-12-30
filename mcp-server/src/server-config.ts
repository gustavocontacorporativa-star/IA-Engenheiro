import { isIP } from 'node:net';

export type AllowedHost = '0.0.0.0' | '127.0.0.1' | '::1';

export interface ServerConfig {
  host: AllowedHost;
  port: number;
  allowedHosts: string[];
}

function isValidHostname(value: string): boolean {
  if (value.length > 253 || value.length === 0) return false;
  if (isIP(value) !== 0) return true;
  if (value === 'localhost') return true;
  return value.split('.').every((label) =>
    label.length > 0 &&
    label.length <= 63 &&
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)
  );
}

export function readServerConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const renderHostname = env.RENDER_EXTERNAL_HOSTNAME?.trim().toLowerCase();
  const configuredHost = env.HOST?.trim();
  const hostValue = configuredHost || (renderHostname ? '0.0.0.0' : '127.0.0.1');

  if (!['0.0.0.0', '127.0.0.1', '::1'].includes(hostValue)) {
    throw new Error('HOST deve ser 0.0.0.0, 127.0.0.1 ou ::1.');
  }

  const portText = env.PORT === undefined ? '3000' : env.PORT.trim();
  if (!/^[0-9]+$/.test(portText)) {
    throw new Error('PORT deve conter apenas dígitos.');
  }

  const port = Number(portText);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT deve ser um inteiro entre 1 e 65535.');
  }

  const configuredHosts = (env.MCP_ALLOWED_HOSTS ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  const allowedHosts = [...new Set(
    configuredHosts.length > 0
      ? configuredHosts
      : renderHostname
        ? [renderHostname]
        : []
  )];

  for (const allowedHost of allowedHosts) {
    if (!isValidHostname(allowedHost)) {
      throw new Error('MCP_ALLOWED_HOSTS contém um hostname inválido.');
    }
  }

  if (hostValue === '0.0.0.0' && allowedHosts.length === 0) {
    throw new Error('MCP_ALLOWED_HOSTS ou RENDER_EXTERNAL_HOSTNAME é obrigatório quando HOST=0.0.0.0.');
  }

  if (renderHostname && !allowedHosts.includes(renderHostname)) {
    throw new Error('MCP_ALLOWED_HOSTS deve incluir RENDER_EXTERNAL_HOSTNAME.');
  }

  return {
    host: hostValue as AllowedHost,
    port,
    allowedHosts
  };
}
