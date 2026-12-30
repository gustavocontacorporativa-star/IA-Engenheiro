# Visão geral da arquitetura

## Vista lógica
```mermaid
flowchart TD
 U[Engenheiro ou estudante] --> H[ChatGPT / coordenador]
 H --> M[Servidor MCP IA Engenheiro]
 M --> T[Ferramentas tipadas]
 T --> C[Catálogo de especialistas]
 T --> W[Fluxos de engenharia]
 T --> L[Trilhas curriculares]
 H --> A[Especialistas lógicos]
 A --> O[Análise e entregáveis]
 O --> U
```

## Camadas e estado
| Camada | Responsabilidade | Estado |
|---|---|---|
| ChatGPT | Interação e coordenação | Host disponível; conexão MCP pendente |
| Coordenador | Seleção de fluxo, especialistas e síntese | Definido em AGENTS.md |
| MCP | Ferramentas tipadas e validação | Primeiro incremento |
| Conhecimento | Catálogos, fluxos e currículos | Versionado |
| Persistência | Projetos e histórico | Não implementada |
| LLMs independentes | Execução autônoma de subagentes | Não implementada |

## Fluxo
1. Identificar intenção, contexto, restrições e risco.
2. Consultar roteamento e fluxo quando útil.
3. Assumir papéis lógicos especialistas.
4. Produzir análises em sequência lógica.
5. Revisar consistência, evidências e critérios de aceite.
6. Entregar decisões, trade-offs, testes e pendências.

## Contrato MCP
Transporte Streamable HTTP; endpoint /mcp; health check /health; validação Zod; ferramentas iniciais sem efeitos colaterais. Hospedagem exige HTTPS e validação explícita do host.

## Limite importante
Subagentes nesta fase são papéis com missão, escopo, sinais de acionamento, entradas, saídas e critérios. MCP não cria sozinho processos LLM autônomos. Execução multi-LLM exigirá orquestrador, limites de custo, isolamento, timeouts, avaliação e auditoria.
