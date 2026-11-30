export interface TipoManutencao {
  id: number;
  nome: string;
  periodicidadeKm: number | null;
  periodicidadeMeses: number | null;
  padrao: boolean;
}

export type TipoManutencaoDados = Pick<TipoManutencao, 'nome' | 'periodicidadeKm' | 'periodicidadeMeses'>;
