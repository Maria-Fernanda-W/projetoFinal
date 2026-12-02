import { Manutencao } from '../models/manutencao.model';
import { Veiculo } from '../models/veiculo.model';
import { linhasDoVeiculo, textoDoVeiculo } from './compartilhamento.service';

describe('linhasDoVeiculo', () => {
  const veiculo = { id: 1 } as Veiculo;
  const base: Manutencao = {
    id: 1, veiculoId: 1, veiculoNome: 'Uno', tipoManutencaoId: 1, tipoManutencaoNome: 'Troca de óleo', nome: '',
    dataRealizacao: '2026-11-30', valor: 220, quilometragem: 52340, localRealizado: 'Oficina', observacoes: 'Filtro novo'
  };

  it('traz todos os dados da manutenção, com o tipo antes do nome', () => {
    const [linha] = linhasDoVeiculo(veiculo, [{ ...base, nome: 'Revisão de fim de ano' }]);
    expect(linha.length).toBe(6);
    expect(linha[0]).toBe('30/11/2026');
    expect(linha[1]).toBe('Troca de óleo\nRevisão de fim de ano');
    expect(linha[2]).toContain('52.340');
    expect(linha[4]).toBe('Oficina');
    expect(linha[5]).toBe('Filtro novo');
  });

  it('usa "-" nos campos opcionais vazios e ignora outros veículos', () => {
    const linhas = linhasDoVeiculo(veiculo, [
      { ...base, quilometragem: null, localRealizado: null, observacoes: null },
      { ...base, id: 2, veiculoId: 2 }
    ]);
    expect(linhas.length).toBe(1);
    expect(linhas[0][1]).toBe('Troca de óleo');
    expect([linhas[0][2], linhas[0][4], linhas[0][5]]).toEqual(['-', '-', '-']);
  });
});

describe('textoDoVeiculo', () => {
  const veiculo = { placa: 'ABC1D23', quilometragemAtual: 52340, dataUltimaQuilometragem: '2026-11-30T09:30:00' } as Veiculo;

  it('mostra a data em que a quilometragem foi atualizada', () => {
    expect(textoDoVeiculo(veiculo)).toBe('Placa: ABC1D23   Quilometragem Atual: 52.340 km (atualizada em 30/11/2026)');
  });

  it('omite a data quando não há registro', () => {
    expect(textoDoVeiculo({ ...veiculo, dataUltimaQuilometragem: null })).toBe('Placa: ABC1D23   Quilometragem Atual: 52.340 km');
  });
});
