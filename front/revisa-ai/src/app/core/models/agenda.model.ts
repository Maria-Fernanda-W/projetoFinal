export interface ItemAgenda {
  id: number;
  veiculoId: number;
  veiculoNome: string;
  tipoManutencaoId: number;
  tipoManutencaoNome: string;
  nome: string | null;
  dataAlvo: string | null;
  quilometragemAlvo: number | null;
  status: 'PENDENTE' | 'CONCLUIDA';
  manutencaoId: number | null;
  /** Data da manutenção gerada (só nos concluídos). */
  dataRealizacao: string | null;
}

export interface AgendaCadastro {
  veiculoId: number;
  tipoManutencaoId: number;
  nome?: string;
  dataAlvo?: string;
  quilometragemAlvo?: number;
}

export interface AgendaConversao {
  nome?: string;
  dataRealizacao: string;
  valor: number;
  quilometragem?: number;
  localRealizado?: string;
  observacoes?: string;
}
