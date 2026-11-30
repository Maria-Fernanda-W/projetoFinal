import { TipoManutencao } from '../models/tipo-manutencao.model';
import { formatarKm } from './formato';

export function descreverPeriodicidade(t: TipoManutencao): string {
  const partes = [
    t.periodicidadeKm ? formatarKm(t.periodicidadeKm) : null,
    t.periodicidadeMeses ? `${t.periodicidadeMeses} ${t.periodicidadeMeses === 1 ? 'mês' : 'meses'}` : null
  ].filter(Boolean);
  return partes.length ? `A cada ${partes.join(' ou ')}` : 'Sem periodicidade definida';
}
