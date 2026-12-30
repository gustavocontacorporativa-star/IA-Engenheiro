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

function canonicalizeToken(token: string): string {
  if (token.length > 4 && token.endsWith('oes')) return `${token.slice(0, -3)}ao`;
  if (token.length > 4 && token.endsWith('aes')) return `${token.slice(0, -3)}ao`;
  if (token.length > 3 && token.endsWith('s')) return token.slice(0, -1);
  return token;
}

function tokenize(value: string): string[] {
  return (normalize(value).match(/[a-z0-9]+/g) ?? []).map(canonicalizeToken);
}

function matchesSignal(sourceTokens: string[], signal: string): boolean {
  const expected = tokenize(signal);
  if (expected.length === 0 || expected.length > sourceTokens.length) return false;
  for (let start = 0; start <= sourceTokens.length - expected.length; start += 1) {
    if (expected.every((token, offset) => sourceTokens[start + offset] === token)) return true;
  }
  return false;
}

export function routeEngineeringTask(input: RouteTaskInput): RouteTaskResult {
  const sourceTokens = tokenize(`${input.objective} ${input.context ?? ''}`);
  const scored = SPECIALISTS.map((specialist) => {
    const matched = specialist.activationSignals.filter((signal) => matchesSignal(sourceTokens, signal));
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
      ? 'Roteamento heurístico por tokens normalizados e variações morfológicas simples; o coordenador deve validar o encaminhamento pelo contexto.'
      : 'Nenhum sinal específico foi identificado; foram usados especialistas padrão para o modo solicitado.'
  };
}
