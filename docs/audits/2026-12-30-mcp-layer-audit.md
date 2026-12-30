# IA Engenheiro — auditoria da camada MCP

Data: 2026-12-30  
Branch: `main`  
HEAD após lockfile: `eaee9123dec98a00bbfa1ed3da63d0922f416697a779157fdeeeafbc4ac06b19`  
Revisão de código testada: `0bc641c27a418c90ba3b0d41750a42e8396d3073044badfa4b9df1718729087f`

## Escopo

Auditoria da fundação MCP, configuração de rede, ciclo de vida HTTP, contratos de ferramentas, testes, CI, lockfile e implantação. A aprovação é limitada às evidências listadas; não representa garantia de ausência de erros futuros.

## Evidências verificadas

- Repositório usa formato de objetos Git SHA-256.
- Execução #40: checkout SHA-256, Node.js 26.15.0, geração transitória do lockfile e `npm ci` passaram. Typecheck falhou com TS18046 em `src/app.ts`, por acesso a `statusCode` em erro `unknown`.
- Commit `12bae846ffb94b99d990f301cc69362d3e72168200130f427438e4a52b5bdc95` corrigiu o narrowing.
- Execução #41: typecheck passou e 12 testes unitários passaram; o script de contrato apontava para arquivo inexistente.
- Commit `6e9a71065ae0de0c761731fb4f59a59a91a43005ec15b7f2d35e01c5045b1e38` apontou o script de contrato para o teste real de descoberta MCP.
- Execução #42 passou todos os jobs: instalação, typecheck, testes, build e auditoria de dependências.
- A análise do fluxo de gravação identificou que o comando verificava diferenças não staged. Commit `0bc641c27a418c90ba3b0d41750a42e8396d3073044badfa4b9df1718729087f` corrigiu a etapa para executar `git add` antes de `git diff --cached`.
- Execução #45 passou integralmente: checkout, Node.js, geração do lockfile, `npm ci`, typecheck, testes unitários/contrato/integração, build, `npm audit --audit-level=high` e upload do artefato.
- O job `commit-lockfile` da execução #45 também passou. O HEAD atual avançou para `eaee9123dec98a00bbfa1ed3da63d0922f416697a779157fdeeeafbc4ac06b19`.
- `mcp-server/package-lock.json` agora existe no branch. Blob SHA observado: `9bbed7753c6cdcf5681e0f9f9809086be9776a840e7aa7410c97f0356998052d`; lockfileVersion 3; tamanho 96.730 caracteres.
- Serviço Render `ia-engenheiro-mcp`: branch `main`, rootDir `mcp-server`, health path `/health`, URL `https://ia-engenheiro-mcp.onrender.com`. Último deploy retornado continua no commit antigo `1a99eb8f68b742db2a57d7e2e8d58b1f17c5d0b145478030ad493a1f2a2f1b07`.
- Não foi possível confirmar deploy da revisão atual, resposta remota de `/health`, handshake MCP remoto nem chamadas remotas das cinco ferramentas.

## Alterações realizadas

- Configuração de host/porta/allowlist separada em `src/server-config.ts`.
- Fábrica HTTP extraída para `src/app.ts`.
- Ciclo de vida e encerramento gracioso isolados em `src/server.ts`.
- `RENDER_GIT_COMMIT` incluído na resposta de health.
- `tsconfig.test.json` criado para verificar os testes com TypeScript.
- Scripts unitário, contrato e integração separados.
- Testes com cliente MCP oficial sobre Streamable HTTP, incluindo descoberta de cinco ferramentas, chamadas e entradas inválidas.
- Checkout da CI atualizado para ação compatível com SHA-256, fixada por commit.
- Lockfile gerado, instalado com `npm ci`, transferido como artefato e versionado por job com permissão de escrita isolada.
- Tratamento de erro Fastify corrigido com narrowing.
- Script de contrato corrigido para apontar para teste existente.
- Commit do lockfile confirmado no HEAD atual.

## Segurança e conformidade ainda pendentes

- O serviço Render está configurado com allowlist `0.0.0.0/0`, portanto é publicamente acessível.
- A especificação Streamable HTTP do MCP exige validação do cabeçalho `Origin` para mitigar DNS rebinding. A existência de allowlist de hostname não substitui um teste negativo de Origin.
- O endpoint remoto precisa ser testado com cliente MCP oficial; testes locais de integração não comprovam a implantação remota.
- Revisar autenticação e política de acesso antes de adicionar ferramentas com efeitos colaterais.

## Estado de validação

| Critério | Estado |
|---|---|
| Checkout SHA-256 | Aprovado |
| Node.js 26 na CI | Aprovado |
| Geração de lockfile | Aprovada |
| `npm ci` | Aprovado |
| Lockfile versionado | Aprovado |
| Typecheck da revisão testada | Aprovado |
| Testes unitários | Aprovados |
| Contrato e descoberta local das cinco ferramentas | Aprovados |
| Integração local Streamable HTTP | Aprovada |
| Build | Aprovado |
| `npm audit --audit-level=high` | Aprovado na execução #45 |
| CI execução #45 | Aprovada, todos os jobs |
| Deploy Render do HEAD atual | Pendente |
| Health check remoto com SHA esperado | Pendente |
| Handshake MCP remoto | Pendente |
| Cinco chamadas remotas com structuredContent | Pendente |
| Testes negativos de Origin | Pendente |
| Revisão final de autenticação/exposição pública | Pendente |

## Riscos residuais

1. O Render precisa implantar o HEAD atual e o deploy deve apontar para o commit esperado.
2. Consultar `/health` e validar `gitCommit`.
3. Executar handshake Streamable HTTP remoto e listar as cinco ferramentas.
4. Chamar individualmente as cinco ferramentas e validar `structuredContent`.
5. Cobrir Origin válido e inválido com respostas esperadas.
6. Revisar autenticação e allowlist pública antes de ferramentas que alterem sistemas.
7. Confirmar encerramento gracioso e tratamento de erros HTTP no serviço implantado.

## Critério de encerramento

A camada MCP permanece **parcialmente aprovada**: a validação de código, testes, build, auditoria e lockfile passou. A aprovação operacional exige deploy correspondente ao HEAD, health check com SHA esperado, handshake remoto, descoberta e chamadas das cinco ferramentas, além dos testes de segurança do transporte. Não avançar para runtime de agentes antes desses gates.
