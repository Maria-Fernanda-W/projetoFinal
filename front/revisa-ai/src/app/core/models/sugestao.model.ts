export interface Sugestao {
  veiculoId: number;
  veiculoNome: string;
  tipoManutencaoId: number;
  tipoManutencaoNome: string;
  ultimaData: string;
  dataPrevista: string | null;
  quilometragemPrevista: number | null;
  diasRestantes: number | null;
  quilometrosRestantes: number | null;
  atrasada: boolean;
}
