import { SPECIALISTS } from '../agents/catalog.js';

export type TaskMode = 'build' | 'study' | 'review' | 'debug' | 'research';
export interface RouteTaskInput { objective: string; context?: string; mode: TaskMode; }
export interface RouteTaskResult {
  mode: TaskMode;
  primary: { id: string; name: string; score: number };
  supporting: Array<{ id: string; name: string; score: number }>;
  matchedSignals: string[];
  routingNote: string;
}

const MODE_DEFAULTS: Record<TaskMode, string[]> = {
  build: ['arquiteto-software', 'engenheiro-requisitos'],
  study: ['tutor-ciencia-computacao'],
  review: ['engenheiro-qa', 'arquiteto-software'],
  debug: ['engenheiro-backend', 'engenheiro-qa'],
  research: ['analista-sistemas', 'tutor-ciencia-computacao']
};

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
}

function matchesSignal(source: string, signal: string): boolean {
  const normalized = normalize(signal);
  if (normalized.length <= 3) {
    const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`).test(source);
  }
  return source.includes(normalized);
}

export function routeEngineeringTask(input: RouteTaskInput): RouteTaskResult {
  const source = normalize(`${input.objective} ${input.context ?? ''}`);
  const scored = SPECIALISTS.map((specialist) => {
    const matched = specialist.activationSignals.filter((signal) => matchesSignal(source, signal));
    return { id: specialist.id, name: specialist.name, score: matched.length, matched };
  });
  const defaults = MODE_DEFAULTS[input.mode];
  const hasSignal = scored.some((item) => item.score > 0);
  const ordered = [...scored].sort(
    (a, b) => b.score - a.score || Number(defaults.includes(b.id)) - Number(defaults.includes(a.id))
  );
  const selected = hasSignal
    ? ordered.filter((item) => item.score > 0).slice(0, 4)
    : defaults.map((id) => ordered.find((item) => item.id === id)).filter((item) => item !== undefined);
  const primary = selected[0] ?? scored.find((item) => item.id === 'analista-sistemas');
  if (!primary) throw new Error('Catálogo de especialistas sem fallback.');

  return {
    mode: input.mode,
    primary: { id: primary.id, name: primary.name, score: primary.score },
    supporting: selected.slice(1).map(({ id, name, score }) => ({ id, name, score })),
    matchedSignals: selected.flatMap((item) => item.matched),
    routingNote: hasSignal
      ? 'Roteamento heurístico por palavras-chave; o coordenador deve validar o encaminhamento pelo contexto.'
      : 'Nenhum sinal específico foi identificado; foram usados especialistas padrão para o modo solicitado.'
  };
}
