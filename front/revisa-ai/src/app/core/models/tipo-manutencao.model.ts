export interface TipoManutencao {
  id: number;
  nome: string;
  periodicidadeKm: number | null;
  periodicidadeMeses: number | null;
  padrao: boolean;
  /** Preenchido quando é a versão personalizada de um tipo padrão. */
  origemPadraoId: number | null;
}

export type TipoManutencaoDados = Pick<TipoManutencao, 'nome' | 'periodicidadeKm' | 'periodicidadeMeses'>;
