import { ItemAgenda } from '../models/agenda.model';
import { Manutencao } from '../models/manutencao.model';
import { Veiculo } from '../models/veiculo.model';
import { paraIso } from '../utils/formato';
import { respostaDemonstracao } from './dados-demo';

describe('dados de demonstração', () => {
  const hoje = paraIso(new Date());

  it('responde todas as consultas que as telas fazem', () => {
    const rotas = ['/api/veiculos/usuario/0', '/api/veiculos/1/quilometragem', '/api/manutencoes/usuario/0',
      '/api/manutencoes/veiculo/1', '/api/agenda', '/api/agenda/veiculo/1', '/api/sugestoes', '/api/tipos-manutencao'];
    for (const rota of rotas) {
      expect(respostaDemonstracao(rota, true)).withContext(rota).toBeDefined();
    }
    expect(respostaDemonstracao('/api/rota-desconhecida', false)).toBeUndefined();
  });

  it('só traz concluídos quando pedido e filtra a agenda por veículo', () => {
    const pendentes = respostaDemonstracao('/api/agenda', false) as ItemAgenda[];
    const todos = respostaDemonstracao('/api/agenda', true) as ItemAgenda[];
    expect(pendentes.every(i => i.status === 'PENDENTE')).toBeTrue();
    expect(todos.length).toBeGreaterThan(pendentes.length);

    const doVeiculo = respostaDemonstracao('/api/agenda/veiculo/2', false) as ItemAgenda[];
    expect(doVeiculo.length).toBeGreaterThan(0);
    expect(doVeiculo.every(i => i.veiculoId === 2)).toBeTrue();
  });

  it('mantém as datas relativas a hoje e a quilometragem coerente com o histórico', () => {
    const itens = respostaDemonstracao('/api/agenda', false) as ItemAgenda[];
    expect(itens.some(i => !!i.dataAlvo && i.dataAlvo < hoje)).toBeTrue(); // há um atrasado
    expect(itens.some(i => !!i.dataAlvo && i.dataAlvo > hoje)).toBeTrue(); // e há próximos

    const veiculos = respostaDemonstracao('/api/veiculos/usuario/0', false) as Veiculo[];
    for (const v of veiculos) {
      const historico = respostaDemonstracao(`/api/veiculos/${v.id}/quilometragem`, false) as { quilometragem: number }[];
      expect(historico[0].quilometragem).withContext(v.nome).toBe(v.quilometragemAtual);
    }
    const manutencoes = respostaDemonstracao('/api/manutencoes/usuario/0', false) as Manutencao[];
    expect(manutencoes.every(m => m.dataRealizacao <= hoje)).toBeTrue();
  });
});
