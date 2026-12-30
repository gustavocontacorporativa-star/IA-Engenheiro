import { describe, expect, it } from 'vitest';
import { routeEngineeringTask } from '../src/routing/route-task.js';

describe('routeEngineeringTask', () => {
  it('routes algorithms to computer science tutoring', () => {
    const result = routeEngineeringTask({
      objective: 'Estudar algoritmos, estruturas de dados e complexidade.',
      mode: 'study'
    });
    expect(result.primary.id).toBe('tutor-ciencia-computacao');
    expect(result.matchedSignals).toContain('algoritmo');
  });

  it('recognizes Portuguese plural forms and accents in security tasks', () => {
    const result = routeEngineeringTask({
      objective: 'Revisar autenticação, autorização e permissões de API backend.',
      mode: 'review'
    });
    const selected = [result.primary, ...result.supporting].map((item) => item.id);
    expect(selected).toContain('especialista-seguranca');
    expect(result.matchedSignals).toEqual(expect.arrayContaining(['autenticação', 'autorização', 'permissões']));
  });

  it('does not match short acronyms inside unrelated words', () => {
    const result = routeEngineeringTask({ objective: 'Construir uma solução com sapiens.', mode: 'build' });
    expect(result.primary.id).toBe('arquiteto-software');
    expect(result.matchedSignals).toEqual([]);
  });

  it('uses mode defaults when there are no specialist signals', () => {
    const result = routeEngineeringTask({ objective: 'Construir uma solução nova.', mode: 'build' });
    expect(result.primary.id).toBe('arquiteto-software');
    expect(result.supporting.map((item) => item.id)).toContain('engenheiro-requisitos');
  });

  it('includes contextual signals in routing', () => {
    const result = routeEngineeringTask({
      objective: 'Revisar um serviço.',
      context: 'O problema envolve consultas SQL e integridade referencial.',
      mode: 'review'
    });
    expect([result.primary, ...result.supporting].some((item) => item.id === 'engenheiro-dados')).toBe(true);
  });

  it('handles uppercase text and diacritics consistently', () => {
    const result = routeEngineeringTask({
      objective: 'ESTUDAR FÍSICA, CÁLCULO E MATEMÁTICA DISCRETA.',
      mode: 'study'
    });
    expect([result.primary, ...result.supporting].some((item) => item.id === 'tutor-ciencia-computacao')).toBe(true);
  });
});
