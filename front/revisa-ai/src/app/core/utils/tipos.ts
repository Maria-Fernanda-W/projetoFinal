import { TipoManutencao } from '../models/tipo-manutencao.model';

/**
 * O tipo de um registro antigo pode ter sido substituído por uma versão personalizada:
 * ele é acrescentado à lista para continuar selecionável na edição.
 */
export function incluirTipo(tipos: TipoManutencao[], id: number, nome: string): TipoManutencao[] {
  if (tipos.some(t => t.id === id)) return tipos;
  return [...tipos, { id, nome, periodicidadeKm: null, periodicidadeMeses: null, padrao: true, origemPadraoId: null }];
}

/** Quando há dois tipos com o mesmo nome, indica qual é o do usuário. */
export function rotuloTipo(tipo: TipoManutencao, tipos: TipoManutencao[]): string {
  const repetido = tipos.some(t => t.id !== tipo.id && t.nome.toLowerCase() === tipo.nome.toLowerCase());
  return repetido && !tipo.padrao ? `${tipo.nome} (personalizado)` : tipo.nome;
}
