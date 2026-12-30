import { describe, expect, it } from 'vitest';
import { routeEngineeringTask } from '../src/routing/route-task.js';

describe('routeEngineeringTask', () => {
  it('routes plural algorithms to computer science tutoring', () => {
    const r = routeEngineeringTask({ objective: 'Estudar algoritmos, estruturas de dados e complexidade.', mode: 'study' });
    expect(r.primary.id).toBe('tutor-ciencia-computacao');
    expect(r.matchedSignals).toContain('algoritmo');
  });

  it('recognizes accented Portuguese plurals in security requests', () => {
    const r = routeEngineeringTask({ objective: 'Revisar autenticação, autorização e permissões da API.', mode: 'review' });
    expect([r.primary, ...r.supporting].some((x) => x.id === 'especialista-seguranca')).toBe(true);
    expect(r.matchedSignals).toEqual(expect.arrayContaining(['autenticação', 'autorização', 'permissões']));
  });

  it('does not match a keyword embedded inside an unrelated token', () => {
    const r = routeEngineeringTask({ objective: 'Construir uma solução com interestelar.', mode: 'build' });
    expect(r.primary.id).toBe('arquiteto-software');
    expect(r.matchedSignals).toEqual([]);
  });

  it('does not treat API as a substring inside another word', () => {
    const r = routeEngineeringTask({ objective: 'Estudar capitalização e sapiens.', mode: 'build' });
    expect(r.matchedSignals).not.toContain('api');
  });

  it('uses mode defaults when no signal matches', () => {
    const r = routeEngineeringTask({ objective: 'Construir uma solução nova.', mode: 'build' });
    expect(r.primary.id).toBe('arquiteto-software');
    expect(r.supporting.map((x) => x.id)).toContain('engenheiro-requisitos');
  });

  it('uses signals present in the context', () => {
    const r = routeEngineeringTask({
      objective: 'Revisar um serviço.',
      context: 'O problema envolve consultas SQL e integridade referencial.',
      mode: 'review'
    });
    expect([r.primary, ...r.supporting].some((x) => x.id === 'engenheiro-dados')).toBe(true);
  });

  it('normalizes uppercase text and diacritics', () => {
    const r = routeEngineeringTask({
      objective: 'ESTUDAR LÓGICA, ALGORITMOS E MATEMÁTICA DISCRETA.',
      mode: 'study'
    });
    expect([r.primary, ...r.supporting].some((x) => x.id === 'tutor-ciencia-computacao')).toBe(true);
  });
});
