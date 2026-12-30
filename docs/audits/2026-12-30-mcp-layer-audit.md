# IA Engenheiro — auditoria da camada MCP

Data: 2026-12-30  
Branch: `main`  
Commit de referência desta auditoria: `7072e150c455f8249a329b02cd04d667c768304a9a5659a27214fe2cd2628a89`

## Escopo

Auditoria da fundação MCP, configuração de rede, ciclo de vida HTTP, contratos de ferramentas, testes e CI. Esta auditoria não declara inexistência de erros futuros nem aprovação de produção sem evidência executada.

## Evidências observadas

- O serviço Render configurado é `ia-engenheiro-mcp`, branch `main`, diretório raiz `mcp-server`, health check `/health`.
- O último deploy retornado pelo Render durante esta auditoria estava ativo, mas apontava para o commit antigo `1a99eb8f68b742db2a57d7e2e8d58b1f17c5d0b145478030ad493a1f2a2f1b07`, não para o commit de referência desta auditoria.
- A CI falhou antes da instalação e dos testes. Os logs mostram `fatal: mismatched algorithms: client sha1; server sha256`. A causa observada é incompatibilidade do checkout antigo com o formato SHA-256 do repositório, não uma falha de compilação.
- O pacote `package-lock.json` não estava versionado na consulta ao GitHub.
- O ambiente de execução desta auditoria não conseguiu resolver DNS para o host do serviço nem para registry.npmjs.org; portanto, não foi possível fazer verificação externa direta a partir deste ambiente.

## Alterações realizadas

- Separada a configuração de host/porta/allowlist em `src/server-config.ts`.
- Extraída a fábrica HTTP para `src/app.ts`, permitindo testes via Fastify real.
- Mantido o ciclo de vida e encerramento gracioso em `src/server.ts`.
- Incluído `RENDER_GIT_COMMIT` na resposta de health para identificar o commit implantado.
- Criado `tsconfig.test.json` para incluir testes na verificação TypeScript estrita.
- Separados scripts de teste unitário, contrato e integração.
- Criados testes de configuração de rede e integração com cliente MCP oficial por Streamable HTTP.
- Atualizada a CI para usar actions/checkout v7.0.1 fixada ao SHA do commit da tag consultada; geração do lockfile ocorre antes do npm ci, e sua gravação usa job separado com permissão contents:write após sucesso das verificações.
- Removido o cache npm da etapa inicial para não exigir lockfile antes de gerá-lo.

## Estado de validação no momento da auditoria

- Commit da revisão: publicado no GitHub.
- CI: execução #39 enfileirada; ainda sem resultado.
- Lockfile: ainda não confirmado no branch.
- Typecheck/testes/build/audit: ainda não confirmados na revisão final.
- Deploy Render do commit da revisão: ainda não confirmado.
- Health check/handshake remoto e descoberta das cinco ferramentas: ainda não confirmados devido à ausência de deploy da revisão e à falha de resolução DNS neste ambiente.

## Riscos e pendências

1. A execução da CI precisa terminar com sucesso. Se falhar, usar os logs do job como evidência e corrigir a causa específica.
2. O lockfile precisa aparecer em `mcp-server/package-lock.json` no branch.
3. O Render precisa implantar o commit aprovado e o `/health` deve devolver o mesmo SHA via `gitCommit`.
4. Executar teste remoto com cliente MCP oficial, listando e chamando cada uma das cinco ferramentas.
5. Confirmar comportamento de encerramento gracioso e erros HTTP em ambiente de execução.
6. Revisar allowlist e exposição pública conforme política do serviço.
7. Confirmar versão efetiva do Node no Render e na CI.
8. Realizar auditoria de dependências e revisar advisories antes de promover a camada.

## Critério de encerramento

A camada MCP só será aprovada quando CI, lockfile, deploy, health com SHA esperado, handshake Streamable HTTP, descoberta das cinco ferramentas e chamadas com saídas estruturadas estiverem comprovados. Implementação no repositório não equivale a validação em produção.
