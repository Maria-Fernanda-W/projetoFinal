export interface ItemAgenda {
  id: number;
  veiculoId: number;
  veiculoNome: string;
  tipoManutencaoId: number;
  tipoManutencaoNome: string;
  dataAlvo: string | null;
  quilometragemAlvo: number | null;
  status: 'PENDENTE' | 'CONCLUIDA';
  manutencaoId: number | null;
}

export interface AgendaCadastro {
  veiculoId: number;
  tipoManutencaoId: number;
  dataAlvo?: string;
  quilometragemAlvo?: number;
}

export interface AgendaConversao {
  nome: string;
  dataRealizacao: string;
  valor: number;
  quilometragem?: number;
  localRealizado?: string;
  observacoes?: string;
}
