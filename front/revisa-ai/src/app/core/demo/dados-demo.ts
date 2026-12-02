import { ItemAgenda } from '../models/agenda.model';
import { Manutencao } from '../models/manutencao.model';
import { Sugestao } from '../models/sugestao.model';
import { TipoManutencao } from '../models/tipo-manutencao.model';
import { RegistroQuilometragem, Veiculo } from '../models/veiculo.model';
import { formatarData, paraIso } from '../utils/formato';

/**
 * Dados de exemplo do modo demonstração. Nada aqui vem do servidor.
 * As datas são calculadas a partir de hoje: um item atrasado continua atrasado e um próximo continua próximo.
 */

/** Data (AAAA-MM-DD) daqui a "dias" dias; negativo = no passado. */
function dia(dias: number): string {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return paraIso(data);
}

function diaHora(dias: number): string {
  return `${dia(dias)}T09:30:00`;
}

// Os tipos padrão têm sempre estes nomes. O 101 é a versão personalizada de "Troca de óleo".
const TIPOS: TipoManutencao[] = [
  { id: 101, nome: 'Troca de óleo', periodicidadeKm: 5000, periodicidadeMeses: 6, padrao: false, origemPadraoId: 1 },
  { id: 102, nome: 'Lavagem completa', periodicidadeKm: null, periodicidadeMeses: 1, padrao: false, origemPadraoId: null },
  { id: 2, nome: 'Troca do filtro de óleo', periodicidadeKm: 10000, periodicidadeMeses: 12, padrao: true, origemPadraoId: null },
  { id: 3, nome: 'Troca do filtro de ar', periodicidadeKm: 10000, periodicidadeMeses: 12, padrao: true, origemPadraoId: null },
  { id: 4, nome: 'Troca do filtro de combustível', periodicidadeKm: 10000, periodicidadeMeses: 12, padrao: true, origemPadraoId: null },
  { id: 5, nome: 'Troca do filtro de cabine', periodicidadeKm: 15000, periodicidadeMeses: 12, padrao: true, origemPadraoId: null },
  { id: 6, nome: 'Revisão de freios', periodicidadeKm: 10000, periodicidadeMeses: 12, padrao: true, origemPadraoId: null },
  { id: 7, nome: 'Troca do fluido de freio', periodicidadeKm: 20000, periodicidadeMeses: 24, padrao: true, origemPadraoId: null },
  { id: 8, nome: 'Alinhamento', periodicidadeKm: 10000, periodicidadeMeses: 6, padrao: true, origemPadraoId: null },
  { id: 9, nome: 'Balanceamento', periodicidadeKm: 10000, periodicidadeMeses: 6, padrao: true, origemPadraoId: null },
  { id: 10, nome: 'Rodízio de pneus', periodicidadeKm: 10000, periodicidadeMeses: 6, padrao: true, origemPadraoId: null },
  { id: 11, nome: 'Troca das velas de ignição', periodicidadeKm: 40000, periodicidadeMeses: 48, padrao: true, origemPadraoId: null },
  { id: 12, nome: 'Correia dentada', periodicidadeKm: 60000, periodicidadeMeses: 48, padrao: true, origemPadraoId: null },
  { id: 13, nome: 'Fluido de arrefecimento', periodicidadeKm: 30000, periodicidadeMeses: 24, padrao: true, origemPadraoId: null },
  { id: 14, nome: 'Revisão da bateria', periodicidadeKm: null, periodicidadeMeses: 12, padrao: true, origemPadraoId: null },
  { id: 15, nome: 'Revisão geral', periodicidadeKm: 10000, periodicidadeMeses: 12, padrao: true, origemPadraoId: null }
];

const nomeDoTipo = (id: number): string => TIPOS.find(t => t.id === id)!.nome;

function veiculos(): Veiculo[] {
  return [
    { id: 1, nome: 'Uno da Família', placa: 'ABC1D23', marca: 'Fiat', modelo: 'Uno Attractive', ano: 2018,
      quilometragemAtual: 52340, dataUltimaQuilometragem: diaHora(-2) },
    // Última atualização há mais de 30 dias: a tela inicial pede para atualizar.
    { id: 2, nome: 'Moto', placa: 'XYZ4567', marca: 'Honda', modelo: 'CG 160', ano: 2021,
      quilometragemAtual: 18200, dataUltimaQuilometragem: diaHora(-40) },
    { id: 3, nome: 'Carro de Trabalho', placa: 'QWE2R34', marca: 'Chevrolet', modelo: 'Onix Plus Premier', ano: 2024,
      quilometragemAtual: 31870, dataUltimaQuilometragem: diaHora(-5) }
  ];
}

function manutencao(id: number, veiculoId: number, tipoId: number, nome: string, dias: number, valor: number,
                    km: number | null, local: string | null, obs: string | null): Manutencao {
  return {
    id, veiculoId, veiculoNome: veiculos()[veiculoId - 1].nome, tipoManutencaoId: tipoId,
    tipoManutencaoNome: nomeDoTipo(tipoId), nome, dataRealizacao: dia(dias), valor, quilometragem: km,
    localRealizado: local, observacoes: obs
  };
}

/** Da mais recente para a mais antiga, como a API entrega. */
function manutencoes(): Manutencao[] {
  return [
    manutencao(1, 1, 101, '', -2, 280, 52340, 'Oficina do João - Centro',
      'Óleo 5W30 sintético e filtro novo. Verificar vazamento na próxima visita.'),
    manutencao(2, 1, 15, 'Revisão dos 50 mil', -60, 850.5, 50000, 'Concessionária Fiat', null),
    manutencao(3, 3, 9, '', -90, 120, 28900, 'Auto Center Silva', 'Balanceamento das quatro rodas.'),
    manutencao(4, 2, 101, '', -170, 95, 13500, 'Moto Peças Express', 'Óleo 10W30.'),
    manutencao(5, 3, 101, 'Primeira troca de óleo', -190, 310, 25500, 'Concessionária Chevrolet', null),
    manutencao(6, 1, 8, 'Alinhamento depois do buraco', -200, 90, 45000, null, null),
    manutencao(7, 1, 14, 'Bateria nova', -300, 520, null, 'Auto Elétrica Silva',
      'Bateria de 60 Ah com 18 meses de garantia.'),
    manutencao(8, 2, 6, '', -380, 150, 10500, 'Moto Peças Express', 'Pastilhas dianteiras trocadas.')
  ];
}

function itemAgenda(id: number, veiculoId: number, tipoId: number, nome: string | null, dias: number | null,
                    km: number | null, manutencaoId: number | null = null,
                    realizadaEm: number | null = null): ItemAgenda {
  return {
    id, veiculoId, veiculoNome: veiculos()[veiculoId - 1].nome, tipoManutencaoId: tipoId,
    tipoManutencaoNome: nomeDoTipo(tipoId), nome, dataAlvo: dias === null ? null : dia(dias),
    quilometragemAlvo: km, status: manutencaoId ? 'CONCLUIDA' : 'PENDENTE', manutencaoId,
    dataRealizacao: realizadaEm === null ? null : dia(realizadaEm)
  };
}

function agenda(): ItemAgenda[] {
  return [
    itemAgenda(1, 1, 15, 'Revisão antes da viagem', 8, null),
    itemAgenda(2, 2, 6, null, -3, null), // atrasado
    itemAgenda(3, 1, 10, null, null, 60000), // por quilometragem
    itemAgenda(4, 3, 8, null, 20, 35000),
    itemAgenda(5, 1, 15, 'Revisão dos 50 mil', -62, 50000, 2, -60),
    itemAgenda(6, 1, 101, null, -3, null, 1, -2)
  ];
}

/** A API só envia as sugestões atrasadas ou próximas. */
function sugestoes(): Sugestao[] {
  return [
    { veiculoId: 3, veiculoNome: 'Carro de Trabalho', tipoManutencaoId: 101, tipoManutencaoNome: 'Troca de óleo',
      ultimaData: dia(-190), dataPrevista: dia(-9), quilometragemPrevista: 30500, diasRestantes: -9,
      quilometrosRestantes: -1370, atrasada: true },
    { veiculoId: 2, veiculoNome: 'Moto', tipoManutencaoId: 101, tipoManutencaoNome: 'Troca de óleo',
      ultimaData: dia(-170), dataPrevista: dia(10), quilometragemPrevista: 18500, diasRestantes: 10,
      quilometrosRestantes: 300, atrasada: false }
  ];
}

function historico(veiculoId: number): RegistroQuilometragem[] {
  const nomeDaManutencao = (m: Manutencao) => `${m.nome || m.tipoManutencaoNome} (${formatarData(m.dataRealizacao)})`;
  const m1 = manutencoes()[0];
  const m5 = manutencoes()[4];
  const registros: Record<number, RegistroQuilometragem[]> = {
    1: [
      { id: 104, quilometragem: 52340, dataRegistro: diaHora(-2), manutencaoId: m1.id, manutencaoDescricao: nomeDaManutencao(m1) },
      { id: 103, quilometragem: 50000, dataRegistro: diaHora(-60), manutencaoId: null, manutencaoDescricao: null },
      { id: 102, quilometragem: 45000, dataRegistro: diaHora(-200), manutencaoId: null, manutencaoDescricao: null },
      { id: 101, quilometragem: 41000, dataRegistro: diaHora(-400), manutencaoId: null, manutencaoDescricao: null }
    ],
    2: [
      { id: 203, quilometragem: 18200, dataRegistro: diaHora(-40), manutencaoId: null, manutencaoDescricao: null },
      { id: 202, quilometragem: 13500, dataRegistro: diaHora(-170), manutencaoId: null, manutencaoDescricao: null },
      { id: 201, quilometragem: 9000, dataRegistro: diaHora(-500), manutencaoId: null, manutencaoDescricao: null }
    ],
    3: [
      { id: 304, quilometragem: 31870, dataRegistro: diaHora(-5), manutencaoId: null, manutencaoDescricao: null },
      { id: 303, quilometragem: 28900, dataRegistro: diaHora(-90), manutencaoId: null, manutencaoDescricao: null },
      { id: 302, quilometragem: 25500, dataRegistro: diaHora(-190), manutencaoId: m5.id, manutencaoDescricao: nomeDaManutencao(m5) },
      { id: 301, quilometragem: 12000, dataRegistro: diaHora(-420), manutencaoId: null, manutencaoDescricao: null }
    ]
  };
  return registros[veiculoId] ?? [];
}

/**
 * Resposta de exemplo para uma consulta (GET) à API, ou undefined se a rota não existe.
 * "caminho" é a parte do endereço depois do servidor, sem parâmetros. Ex.: /api/veiculos/usuario/0
 */
export function respostaDemonstracao(caminho: string, incluirConcluidas: boolean): unknown {
  const parte = (inicio: RegExp) => caminho.match(inicio)?.[1];
  const id = (inicio: RegExp) => Number(parte(inicio));

  if (/^\/api\/veiculos\/usuario\/\d+$/.test(caminho)) return veiculos();
  if (/^\/api\/veiculos\/\d+\/quilometragem$/.test(caminho)) return historico(id(/^\/api\/veiculos\/(\d+)/));
  if (/^\/api\/manutencoes\/usuario\/\d+$/.test(caminho)) return manutencoes();
  if (/^\/api\/manutencoes\/veiculo\/\d+$/.test(caminho)) {
    const veiculoId = id(/(\d+)$/);
    return manutencoes().filter(m => m.veiculoId === veiculoId);
  }
  if (caminho === '/api/agenda') return agenda().filter(i => incluirConcluidas || i.status === 'PENDENTE');
  if (/^\/api\/agenda\/veiculo\/\d+$/.test(caminho)) {
    const veiculoId = id(/(\d+)$/);
    return agenda().filter(i => i.veiculoId === veiculoId && i.status === 'PENDENTE');
  }
  if (caminho === '/api/sugestoes') return sugestoes();
  if (caminho === '/api/tipos-manutencao') return TIPOS;
  return undefined;
}
