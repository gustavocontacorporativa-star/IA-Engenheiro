# IA Engenheiro

Sistema multiagente de apoio à análise, arquitetura, desenvolvimento e estudo de sistemas de informação, engenharia de software, ciência da computação e engenharia de computação.

> **Status:** fundação do produto e primeiro servidor MCP em desenvolvimento. O servidor inicial oferece catálogo de especialistas, roteamento determinístico, fluxos de engenharia e trilhas curriculares. Ele ainda não executa agentes LLM independentes nem persiste projetos.

## Objetivos

1. Transformar problemas vagos em requisitos verificáveis e decisões rastreáveis.
2. Coordenar especialistas por domínio, com entradas, saídas e critérios de qualidade explícitos.
3. Explicar programação e computação com profundidade técnica adequada ao nível do interlocutor.
4. Conduzir o desenvolvimento por etapas: análise, modelagem, arquitetura, implementação, testes, segurança e operação.
5. Integrar o ChatGPT a ferramentas de engenharia por meio do Model Context Protocol (MCP).

## Arquitetura inicial

- **Agente coordenador:** IA Engenheiro — recebe a solicitação, seleciona especialistas, organiza a execução e consolida a resposta.
- **Subagentes lógicos:** especialistas definidos no catálogo e nos contratos em `docs/agents/`.
- **Servidor MCP:** expõe ferramentas tipadas ao ChatGPT via Streamable HTTP no endpoint `/mcp`.
- **Camada de conhecimento:** fluxos, currículos, critérios de qualidade e documentação versionados neste repositório.

O MCP padroniza a exposição de ferramentas e contexto; não cria, por si só, vários modelos autônomos. Nesta primeira fase, os especialistas são papéis e contratos acionados pelo agente coordenador do ChatGPT. A execução paralela por modelos independentes será uma etapa posterior, com orquestrador, limites de custo e observabilidade próprios.

## Stack inicial proposta

| Camada | Tecnologia | Motivo |
|---|---|---|
| Runtime | Node.js 26 LTS | Runtime ativo de longo prazo |
| Linguagem | TypeScript 7 | Contratos tipados e manutenção |
| Protocolo | MCP TypeScript SDK v2 | SDK oficial e transporte Streamable HTTP |
| Servidor HTTP | Fastify 5 | Adaptador oficial MCP e baixo overhead |
| Validação | Zod 4 | Schema de entrada e validação em runtime |
| Testes | Vitest 5 | Testes unitários e de integração |
| Versionamento | GitHub | Código, decisões, issues e revisão |

As versões exatas estão registradas em `mcp-server/package.json`. Banco de dados, cache, provedor de modelos, autenticação OAuth e hospedagem serão decididos em fases próprias, após análise de requisitos.

## Estrutura do repositório

```text
.
├── AGENTS.md
├── docs/
│   ├── agents/             # papéis, contratos e roteamento
│   ├── architecture/       # arquitetura lógica e decisões técnicas
│   ├── decisions/          # ADRs
│   └── roadmap.md
└── mcp-server/
    ├── src/
    │   ├── agents/         # catálogo de especialistas
    │   ├── routing/        # roteamento inicial
    │   ├── tools/          # ferramentas MCP
    │   └── workflows/      # fluxos de engenharia
    └── test/
```

## Executar localmente

Requisitos: Node.js 26 LTS e npm compatível.

```bash
cd mcp-server
cp .env.example .env
npm install
npm run dev
```

O servidor local usa `127.0.0.1:3000`, com endpoint MCP em `http://127.0.0.1:3000/mcp` e health check em `http://127.0.0.1:3000/health`.

```bash
npm run typecheck
npm test
npm run build
```

Para escutar em `0.0.0.0` num ambiente hospedado, configure `MCP_ALLOWED_HOSTS` com o hostname público exato. O servidor falha ao iniciar se esse controle for omitido.

## Ferramentas MCP iniciais

- `list_specialists`: lista os especialistas, suas áreas e atribuições.
- `get_specialist_profile`: recupera o contrato de um especialista.
- `route_engineering_task`: recomenda especialista principal e apoios com base em sinais explícitos da solicitação.
- `get_engineering_workflow`: retorna etapas e critérios de qualidade de um fluxo.
- `get_curriculum_path`: retorna uma trilha de estudo organizada por área e nível.

O roteamento inicial é heurístico e transparente. A análise técnica substantiva é realizada pelo modelo no ChatGPT, orientado pelos contratos e pelos fluxos; o roteador não finge executar um LLM especializado.

## Segurança e limites da primeira fase

- Nenhuma credencial ou segredo deve ser versionado.
- As ferramentas iniciais não alteram repositórios nem executam comandos arbitrários.
- Integrações com dados particulares e ações de escrita exigirão autenticação, autorização por escopo, registro de auditoria e confirmação compatível com o risco.
- O servidor deverá ser publicado em HTTPS antes de ser conectado ao ChatGPT como MCP remoto.

## Governança de engenharia

Toda mudança relevante deve registrar problema, premissas, alternativas, decisão, impactos, testes e documentação. Consulte `AGENTS.md`, `docs/architecture/` e `docs/roadmap.md` antes de ampliar a implementação.
