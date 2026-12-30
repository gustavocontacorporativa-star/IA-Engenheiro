# IA Engenheiro — auditoria da camada MCP

Data: 2026-12-30  
Branch: `main`  
Último commit consultado: `6e9a71065ae0de0c761731fb4f59a59a91a43005ec15b7f2d35e01c5045b1e38`

## Escopo

Auditoria da fundação MCP, configuração de rede, ciclo de vida HTTP, contratos de ferramentas, testes, CI e implantação. Esta auditoria não declara inexistência de erros futuros nem aprovação de produção sem evidência executada.

## Evidências verificadas

- Repositório usa formato de objetos Git SHA-256.
- Execução #40: checkout SHA-256 passou; Node.js 26.15.0 passou; geração do lockfile no workspace passou; `npm ci` passou e reportou zero vulnerabilidades na auditoria de instalação. Typecheck falhou com TS18046 em `src/app.ts`, porque o erro do Fastify era `unknown`.
- Commit `12bae846ffb94b99d990f301cc69362d3e72168200130f427438e4a52b5bdc95` corrigiu o narrowing de `error.statusCode`.
- Execução #41: checkout, geração do lockfile, `npm ci` e typecheck passaram. Testes unitários passaram: 12 testes em 2 arquivos. A etapa de contrato falhou porque o script apontava para `test/mcp.contract.test.ts`, arquivo inexistente.
- Commit `6e9a71065ae0de0c761731fb4f59a59a91a43005ec15b7f2d35e01c5045b1e38` corrigiu o script para apontar para o teste de descoberta de ferramentas existente em `test/mcp.integration.test.ts`.
- Execução #42 para o commit acima foi iniciada. Na última consulta, o job `verify` ainda estava em execução durante a geração do lockfile; resultados de typecheck/testes/build/audit ainda não estavam disponíveis.
- A API do GitHub não encontrou `mcp-server/package-lock.json` no branch no momento da consulta. O arquivo foi gerado dentro do workspace da CI, mas ainda não há confirmação de commit no branch.
- Serviço Render `ia-engenheiro-mcp`: branch `main`, rootDir `mcp-server`, health path `/health`, URL `https://ia-engenheiro-mcp.onrender.com`. Último deploy consultado estava live no commit antigo `1a99eb8f68b742db2a57d7e2e8d58b1f17c5d0b145478030ad493a1f2a2f1b07`, não no commit atual.
- O serviço Render está com allowlist de IP `0.0.0.0/0`. Isso torna o endpoint publicamente acessível; a autenticação e a política de acesso precisam ser avaliadas antes de qualquer expansão de capacidades.
- Não foi confirmada conexão MCP remota nem chamada remota das cinco ferramentas.

## Alterações realizadas

- Separada a configuração de host/porta/allowlist em `src/server-config.ts`.
- Extraída a fábrica HTTP para `src/app.ts`, permitindo testes via Fastify real.
- Mantido o ciclo de vida e encerramento gracioso em `src/server.ts`.
- Incluído `RENDER_GIT_COMMIT` na resposta de health para identificar o commit implantado.
- Criado `tsconfig.test.json` para incluir testes na verificação TypeScript estrita.
- Separados scripts de teste unitário, contrato e integração.
- Criados testes de configuração de rede e integração com cliente MCP oficial por Streamable HTTP.
- Atualizada a CI para usar checkout compatível com SHA-256, fixado por commit.
- Geração do lockfile ocorre antes de `npm ci`; job separado com permissão `contents:write` só roda depois de `verify` passar.
- Corrigido o narrowing de erro Fastify em `src/app.ts`.
- Corrigido o caminho do script `test:contract` para usar o teste existente.

## Comparação com documentação oficial

- A especificação Streamable HTTP do MCP determina endpoint HTTP único, mensagens JSON-RPC via POST e validação obrigatória de `Origin` para prevenir DNS rebinding. A conformidade real da implementação para `Origin` ainda precisa ser coberta por teste negativo HTTP.
- A documentação oficial do Node.js classifica Node 26 como Active LTS no momento da consulta.
- O serviço Render deve ser validado por deploy e health check do commit exato; configuração de serviço, por si só, não prova que o commit foi implantado.
- `npm ci` é o gate de instalação reprodutível; a geração transitória do lockfile em CI não substitui seu versionamento no repositório.

## Estado de validação no momento desta atualização

| Critério | Estado |
|---|---|
| Checkout SHA-256 | Aprovado na execução #40 e #41 |
| Node.js 26 na CI | Aprovado na execução #40 e #41 |
| Geração transitória do lockfile | Aprovada na execução #40 e #41 |
| npm ci | Aprovado na execução #40 e #41 |
| Typecheck | Aprovado na execução #41 |
| Testes unitários | 12 aprovados na execução #41 |
| Contrato / descoberta MCP | Não aprovado ainda; execução #41 apontou arquivo inexistente; correção enviada e execução #42 em andamento |
| Integração Streamable HTTP completa | Pendente |
| Build | Pendente |
| npm audit --audit-level=high | Pendente; zero vulnerabilidades foi reportado pelo npm ci na execução #40, mas isso não substitui o gate dedicado |
| Lockfile versionado | Pendente |
| CI verde | Pendente |
| Deploy Render do commit aprovado | Pendente |
| Health com SHA esperado | Pendente |
| Handshake MCP remoto | Pendente |
| Descoberta e chamada remota das cinco ferramentas | Pendente |
| Teste Origin inválido / HTTP 403 | Pendente |

## Riscos residuais

1. A execução #42 precisa concluir. Corrigir novas falhas com base nos logs completos.
2. O lockfile precisa ser efetivamente versionado em `mcp-server/package-lock.json`.
3. O Render precisa implantar o commit aprovado e o `/health` deve devolver o SHA correspondente via `gitCommit`.
4. Executar cliente MCP oficial contra o endpoint remoto, descobrindo e chamando individualmente as cinco ferramentas.
5. Confirmar encerramento gracioso e tratamento de erros HTTP.
6. Testar explicitamente `Origin` válido e inválido conforme a especificação MCP; Origin inválido deve receber HTTP 403.
7. Revisar exposição pública e autenticação. Não ampliar as ferramentas para ações com efeitos colaterais antes de existir autorização granular.
8. Confirmar versão efetiva do Node no Render e na CI.
9. Executar e registrar `npm audit --audit-level=high` na revisão final.

## Critério de encerramento

A camada MCP só será aprovada quando CI, lockfile, deploy, health com SHA esperado, handshake Streamable HTTP, descoberta das cinco ferramentas, chamadas com saídas estruturadas e testes de segurança do transporte estiverem comprovados. Implementação no repositório não equivale a validação em produção.
