import { interpretarNumero } from './numero.directive';

describe('campos numéricos', () => {
  it('interpreta valores em reais', () => {
    expect(interpretarNumero('R$ 1.234,50', true)).toBe(1234.5);
    expect(interpretarNumero('1234.56', true)).toBe(1234.56);
    expect(interpretarNumero('1.500', true)).toBe(1500);
    expect(interpretarNumero('0', true)).toBe(0);
    expect(interpretarNumero('', true)).toBeNull();
  });

  it('interpreta quilometragem', () => {
    expect(interpretarNumero('150.000 km', false)).toBe(150000);
    expect(interpretarNumero('abc', false)).toBeNull();
  });
});
