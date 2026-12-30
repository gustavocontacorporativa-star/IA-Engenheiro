import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { findSpecialist, SPECIALISTS } from '../agents/catalog.js';
import { routeEngineeringTask } from '../routing/route-task.js';
import { findWorkflow, WORKFLOWS } from '../workflows/catalog.js';

const specialistSchema = z.object({
  id: z.string(), name: z.string(), domain: z.string(), mission: z.string(),
  responsibilities: z.array(z.string()), activationSignals: z.array(z.string()),
  typicalDeliverables: z.array(z.string()), qualityChecks: z.array(z.string())
});
const routeResultSchema = z.object({
  mode: z.enum(['build', 'study', 'review', 'debug', 'research']),
  primary: z.object({ id: z.string(), name: z.string(), score: z.number() }),
  supporting: z.array(z.object({ id: z.string(), name: z.string(), score: z.number() })),
  matchedSignals: z.array(z.string()), routingNote: z.string()
});
const workflowSchema = z.object({
  id: z.string(), title: z.string(), purpose: z.string(),
  specialists: z.array(z.string()), steps: z.array(z.string()),
  qualityGates: z.array(z.string()), outputs: z.array(z.string())
});
const curricula = {
  sistemas_informacao: { title: 'Sistemas de Informação', foundation: ['Lógica e pensamento computacional', 'Programação e estruturas de dados', 'Bancos de dados', 'Processos organizacionais'], core: ['Engenharia de software', 'Arquitetura corporativa', 'Redes e segurança', 'Governança de TI'], advanced: ['ERP/CRM', 'Business intelligence', 'Arquitetura corporativa', 'Transformação digital'] },
  engenharia_software: { title: 'Engenharia de Software', foundation: ['Lógica e programação', 'Algoritmos e estruturas de dados', 'Paradigmas', 'Sistemas operacionais e redes'], core: ['Requisitos e modelagem', 'Arquitetura', 'Construção e manutenção', 'Testes e validação'], advanced: ['Sistemas distribuídos', 'Cloud e SRE', 'Segurança de aplicações', 'Engenharia de plataforma'] },
  ciencia_computacao: { title: 'Ciência da Computação', foundation: ['Lógica matemática', 'Programação', 'Estruturas de dados', 'Algoritmos e complexidade'], core: ['Arquitetura de computadores', 'Sistemas operacionais', 'Redes', 'Autômatos e linguagens formais'], advanced: ['Compiladores', 'Computação distribuída', 'Teoria da computação', 'Inteligência artificial'] },
  engenharia_computacao: { title: 'Engenharia de Computação', foundation: ['Cálculo e física', 'Programação', 'Circuitos e eletrônica', 'Sistemas digitais'], core: ['Arquitetura de computadores', 'Microcontroladores', 'Sistemas operacionais', 'Redes'], advanced: ['Sistemas embarcados', 'Tempo real', 'Projeto de hardware', 'Co-projeto hardware/software'] },
  desenvolvimento_sistemas: { title: 'Desenvolvimento de Sistemas', foundation: ['Lógica', 'Fundamentos de programação', 'Git', 'HTML, CSS e JavaScript'], core: ['Orientação a objetos', 'Backend e APIs', 'Frontend', 'SQL e testes'], advanced: ['Arquitetura', 'Segurança', 'Containers e CI/CD', 'Cloud e observabilidade'] }
} as const;
const areaSchema = z.enum(['sistemas_informacao', 'engenharia_software', 'ciencia_computacao', 'engenharia_computacao', 'desenvolvimento_sistemas']);
const curriculumResultSchema = z.object({
  area: areaSchema, title: z.string(), level: z.enum(['beginner', 'intermediate', 'advanced']),
  modules: z.array(z.string()), note: z.string()
});

function result<T>(value: T) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }], structuredContent: value };
}

export function registerTools(server: McpServer): void {
  server.registerTool('list_specialists', {
    title: 'Listar especialistas',
    description: 'Lista os especialistas lógicos do IA Engenheiro e seus domínios.',
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    inputSchema: z.object({}),
    outputSchema: z.object({ specialists: z.array(specialistSchema) })
  }, async () => result({ specialists: SPECIALISTS }));

  server.registerTool('get_specialist_profile', {
    title: 'Perfil de especialista',
    description: 'Retorna missão, responsabilidades, sinais de acionamento, entregáveis e critérios de qualidade.',
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    inputSchema: z.object({ specialist_id: z.string().min(2).max(80).describe('ID retornado por list_specialists') }),
    outputSchema: z.object({ specialist: specialistSchema })
  }, async ({ specialist_id }) => {
    const specialist = findSpecialist(specialist_id);
    return specialist
      ? result({ specialist })
      : { content: [{ type: 'text', text: 'Especialista não encontrado. Consulte list_specialists.' }], isError: true };
  });

  server.registerTool('route_engineering_task', {
    title: 'Encaminhar tarefa de engenharia',
    description: 'Sugere especialista principal e especialistas de apoio por sinais explícitos. O roteamento é heurístico e deve ser validado pelo coordenador.',
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    inputSchema: z.object({
      objective: z.string().min(5).max(3000).describe('Objetivo técnico em linguagem natural'),
      context: z.string().max(5000).optional().describe('Contexto, restrições e tecnologias envolvidas'),
      mode: z.enum(['build', 'study', 'review', 'debug', 'research']).default('build')
    }),
    outputSchema: routeResultSchema
  }, async ({ objective, context, mode }) => result(routeEngineeringTask({
    objective, ...(context === undefined ? {} : { context }), mode
  })));

  server.registerTool('get_engineering_workflow', {
    title: 'Consultar fluxo de engenharia',
    description: 'Retorna etapas, especialistas, critérios de qualidade e entregáveis de um fluxo.',
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    inputSchema: z.object({ workflow_id: z.enum(WORKFLOWS.map((workflow) => workflow.id) as [string, ...string[]]) }),
    outputSchema: workflowSchema
  }, async ({ workflow_id }) => {
    const workflow = findWorkflow(workflow_id);
    return workflow
      ? result(workflow)
      : { content: [{ type: 'text', text: 'Fluxo não encontrado.' }], isError: true };
  });

  server.registerTool('get_curriculum_path', {
    title: 'Consultar trilha curricular',
    description: 'Retorna uma trilha progressiva por área de formação e nível.',
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    inputSchema: z.object({
      area: areaSchema.describe('Área acadêmica ou profissional'),
      level: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner')
    }),
    outputSchema: curriculumResultSchema
  }, async ({ area, level }) => {
    const path = curricula[area];
    const keys = level === 'beginner' ? ['foundation'] : level === 'intermediate' ? ['foundation', 'core'] : ['foundation', 'core', 'advanced'];
    const modules = keys.flatMap((key) => path[key as keyof typeof path] as readonly string[]);
    return result({ area, title: path.title, level, modules, note: 'Trilha orientativa; valide pré-requisitos e objetivos.' });
  });
}
