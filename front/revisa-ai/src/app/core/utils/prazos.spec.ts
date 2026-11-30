import { ItemAgenda } from '../models/agenda.model';
import { Sugestao } from '../models/sugestao.model';
import { prazoSugestao, situarAgenda } from './prazos';

const item: ItemAgenda = {
  id: 1, veiculoId: 1, veiculoNome: 'Uno', tipoManutencaoId: 1, tipoManutencaoNome: 'Óleo',
  dataAlvo: '2026-12-15', quilometragemAlvo: 50000, status: 'PENDENTE', manutencaoId: null
};

const sugestao: Sugestao = {
  veiculoId: 1, veiculoNome: 'Uno', tipoManutencaoId: 1, tipoManutencaoNome: 'Óleo', ultimaData: '2026-01-01',
  dataPrevista: '2027-01-12', quilometragemPrevista: null, diasRestantes: 45, quilometrosRestantes: null,
  atrasada: false
};

describe('prazos da agenda', () => {
  it('mostra data e quilometragem de um item em dia', () => {
    const situacao = situarAgenda(item, 40000, '2026-11-28');
    expect(situacao.atrasada).toBeFalse();
    expect(situacao.prazo).toBe('15/12/2026 ou 50.000 km');
  });

  it('considera atrasado pela data', () => {
    expect(situarAgenda(item, 40000, '2026-12-16').prazo).toBe('Venceu em 15/12/2026');
  });

  it('considera atrasado pela quilometragem', () => {
    const situacao = situarAgenda(item, 50000, '2026-11-28');
    expect(situacao.atrasada).toBeTrue();
    expect(situacao.prazo).toBe('Venceu aos 50.000 km');
  });

  it('não trata o próprio dia como atraso', () => {
    expect(situarAgenda(item, 40000, '2026-12-15').atrasada).toBeFalse();
  });
});

describe('prazos das sugestões', () => {
  it('informa o vencimento por data', () => {
    expect(prazoSugestao(sugestao)).toBe('Vence em 12/01/2027');
  });

  it('prioriza a quilometragem quando ela chega antes', () => {
    expect(prazoSugestao({ ...sugestao, quilometrosRestantes: 480 })).toBe('Faltam 480 km');
  });

  it('informa os dias de atraso', () => {
    expect(prazoSugestao({ ...sugestao, atrasada: true, diasRestantes: -21 })).toBe('Atrasada há 21 dias');
  });
});
