export interface Veiculo {
  id: number;
  nome: string;
  placa: string;
  marca: string;
  modelo: string;
  ano: number;
  quilometragemAtual: number;
  dataUltimaQuilometragem: string | null;
}

export interface VeiculoAlteracao {
  nome: string;
  placa: string;
  marca: string;
  modelo: string;
  ano: number;
}

export interface VeiculoCadastro extends VeiculoAlteracao {
  quilometragemInicial: number;
}

export interface RegistroQuilometragem {
  id: number;
  quilometragem: number;
  dataRegistro: string;
  /** Preenchidos no último registro, quando ele veio de uma manutenção. */
  manutencaoId: number | null;
  manutencaoDescricao: string | null;
}
