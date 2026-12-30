import { describe, expect, it } from 'vitest';
import { routeEngineeringTask } from '../src/routing/route-task.js';
describe('routeEngineeringTask',()=>{
 it('encaminha algoritmos ao tutor de ciência da computação',()=>{
  const r=routeEngineeringTask({objective:'Estudar algoritmos, estruturas de dados e complexidade.',mode:'study'});
  expect(r.primary.id).toBe('tutor-ciencia-computacao');
  expect(r.matchedSignals).toContain('algoritmo');
 });
 it('inclui especialista em segurança para autenticação e permissões',()=>{
  const r=routeEngineeringTask({objective:'Revisar autenticação, autorização e permissões de API backend.',mode:'review'});
  expect(r.supporting.some(x=>x.id==='especialista-seguranca')).toBe(true);
 });
 it('usa defaults sem sinal específico',()=>{
  const r=routeEngineeringTask({objective:'Construir uma solução nova.',mode:'build'});
  expect(r.primary.id).toBe('arquiteto-software');
 });
});
