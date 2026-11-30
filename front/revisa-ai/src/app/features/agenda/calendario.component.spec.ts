import { montarMes } from './calendario.component';

describe('calendário da agenda', () => {
  it('monta semanas completas começando no domingo', () => {
    // 1º de outubro de 2026 é quinta-feira.
    const dias = montarMes(2026, 9, []);
    expect(dias.length % 7).toBe(0);
    expect(dias.slice(0, 4).every(d => d === null)).toBeTrue();
    expect(dias[4]?.iso).toBe('2026-10-01');
    expect(dias.filter(Boolean).length).toBe(31);
  });
});
