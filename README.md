# IA Engenheiro

Plataforma de apoio à análise, arquitetura, desenvolvimento e estudo de sistemas de informação, engenharia de software, ciência da computação e engenharia de computação.

**Estado:** fundação e primeiro conjunto de ferramentas MCP em implementação. Os especialistas são contratos/papéis lógicos; ainda não são processos LLM autônomos independentes.

## Arquitetura

- Coordenador no ChatGPT: interpreta objetivo, contexto, restrições e risco; escolhe especialistas e consolida resultados.
- Catálogo de especialistas: 12 perfis em `mcp-server/src/agents/catalog.ts`.
- Servidor MCP: Streamable HTTP em `/mcp`, health em `/health`.
- Ferramentas: catálogo, perfis, roteamento heurístico, workflows e currículos.
- Conhecimento e governança: `AGENTS.md`, `docs/agents/`, `docs/architecture/`, `docs/decisions/`, `docs/roadmap.md`.

MCP é uma interface de interoperabilidade, não um motor de agentes por si só. A autonomia real requer runtime de agentes, modelo/provedor, estado durável, políticas de autorização, orçamento, timeouts, avaliação, observabilidade e aprovação humana por risco.

## Stack

Node.js 26 LTS, TypeScript 7, MCP TypeScript SDK v2, Fastify 5, Zod 4, Vitest 5. Dependências e versões fixas em `mcp-server/package.json`; lockfile deve ser versionado para builds reproduzíveis.

## Ferramentas MCP

- `list_specialists`
- `get_specialist_profile`
- `route_engineering_task`
- `get_engineering_workflow`
- `get_curriculum_path`

As ferramentas são consultivas e não fazem escrita em repositórios nem executam comandos arbitrários.

## Desenvolvimento local

Requisitos: Node.js 26 e npm.

```bash
cd mcp-server
npm ci
npm run typecheck
npm test
npm run build
npm start
```

## Render

O serviço deve escutar em `0.0.0.0:$PORT`; a inicialização usa `RENDER_EXTERNAL_HOSTNAME` para restringir o host permitido. Não publicar o endpoint remoto antes de validar CI, health check e handshake MCP.

## Segurança e qualidade

- Segredos não entram no repositório.
- Permissões mínimas e validação de entrada.
- Ferramentas atuais são read-only e idempotentes.
- Erros internos não devem expor stack trace ao cliente.
- Testes unitários e de integração de protocolo fazem parte do gate de release.
- Nenhuma suíte consegue provar ausência de todos os erros futuros; prevenção exige CI, monitoramento, revisões e resposta a incidentes.
