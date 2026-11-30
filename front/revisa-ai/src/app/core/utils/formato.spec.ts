import { diasDesde, formatarData, formatarKm, iniciais, paraIso } from './formato';
import { AdaptadorDataBr } from './adaptador-data-br';
import { TestBed } from '@angular/core/testing';

describe('formatos', () => {
  it('formata data e quilometragem', () => {
    expect(formatarData('2026-07-12T10:00:00')).toBe('12/07/2026');
    expect(formatarKm(150000)).toBe('150.000 km');
  });

  it('mantém a data local ao enviar para a API', () => {
    expect(paraIso(new Date(2026, 10, 5))).toBe('2026-11-05');
  });

  it('conta os dias desde um registro', () => {
    expect(diasDesde('2026-10-29', new Date(2026, 10, 28))).toBe(30);
  });

  it('monta as iniciais do usuário', () => {
    expect(iniciais('Maria da Silva')).toBe('MS');
    expect(iniciais('Maria')).toBe('M');
  });

  it('lê datas digitadas como dd/mm/aaaa', () => {
    const adaptador = TestBed.runInInjectionContext(() => new AdaptadorDataBr());
    expect(paraIso(adaptador.parse('05/11/2026')!)).toBe('2026-11-05');
    expect(adaptador.isValid(adaptador.parse('31/02/2026')!)).toBeFalse();
    expect(adaptador.parse('')).toBeNull();
  });
});
