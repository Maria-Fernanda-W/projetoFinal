export interface Manutencao {
  id: number;
  veiculoId: number;
  veiculoNome: string;
  tipoManutencaoId: number;
  tipoManutencaoNome: string;
  nome: string;
  dataRealizacao: string;
  valor: number;
  quilometragem: number | null;
  localRealizado: string | null;
  observacoes: string | null;
}

export interface ManutencaoAlteracao {
  tipoManutencaoId: number;
  nome?: string;
  dataRealizacao: string;
  valor: number;
  localRealizado?: string;
  observacoes?: string;
}

export interface ManutencaoCadastro extends ManutencaoAlteracao {
  veiculoId: number;
  quilometragem?: number;
}
