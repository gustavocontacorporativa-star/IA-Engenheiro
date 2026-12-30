# ADR-0001 — Stack inicial do servidor MCP

- Status: aceita para a fundação, sujeita a revisão após o primeiro deploy.
- Data: 2026-12-30.

## Contexto
Precisamos expor ferramentas tipadas ao ChatGPT por MCP remoto, com backend pequeno e testável.

## Decisão
Node.js 26 LTS, TypeScript 7, MCP TypeScript SDK v2, Fastify 5, Zod 4, Vitest 5 e Streamable HTTP em /mcp. Versões fixadas no package.json.

## Alternativas
- MCP SDK v1: não escolhida para novo desenvolvimento; SDK v2 é a linha estável atual.
- stdio: não atende sozinho ao endpoint remoto hospedado.
- Express: viável, mas Fastify foi escolhido pela integração com adaptador MCP.
- Persistência imediata: adiada; as primeiras ferramentas são consultivas e sem estado.

## Consequências
- Hospedagem HTTPS necessária antes de conectar ao ChatGPT.
- Não há OAuth nem armazenamento nesta fase.
- Não adicionar ferramentas de escrita ou dados particulares antes dos controles correspondentes.
- Compatibilidade deve ser validada em CI.

## Referências
- https://ts.sdk.modelcontextprotocol.io/v2/
- https://ts.sdk.modelcontextprotocol.io/v2/serving/fastify.html
- https://nodejs.org/en/about/previous-releases
