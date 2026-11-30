import { ItemAgenda } from '../models/agenda.model';
import { Sugestao } from '../models/sugestao.model';
import { formatarData, formatarKm } from './formato';

const KM_POR_DIA = 35;

export interface ItemAgendaSituacao extends ItemAgenda {
  atrasada: boolean;
  prazo: string;
}

/** Um item está atrasado quando a data passou ou o veículo já atingiu a quilometragem planejada. */
export function situarAgenda(item: ItemAgenda, kmAtual: number, hojeIso: string): ItemAgendaSituacao {
  const venceuData = !!item.dataAlvo && item.dataAlvo < hojeIso;
  const venceuKm = item.quilometragemAlvo != null && kmAtual >= item.quilometragemAlvo;
  let prazo: string;

  if (venceuData) {
    prazo = `Venceu em ${formatarData(item.dataAlvo)}`;
  } else if (venceuKm) {
    prazo = `Venceu aos ${formatarKm(item.quilometragemAlvo!)}`;
  } else if (item.dataAlvo && item.quilometragemAlvo != null) {
    prazo = `${formatarData(item.dataAlvo)} ou ${formatarKm(item.quilometragemAlvo)}`;
  } else if (item.dataAlvo) {
    prazo = formatarData(item.dataAlvo);
  } else {
    prazo = `Aos ${formatarKm(item.quilometragemAlvo ?? 0)}`;
  }

  return { ...item, atrasada: venceuData || venceuKm, prazo };
}

/** Texto do prazo mais próximo (data ou quilometragem) de uma sugestão. */
export function prazoSugestao(s: Sugestao): string {
  const dias = s.diasRestantes;
  const km = s.quilometrosRestantes;

  if (s.atrasada) {
    if (dias != null && dias < 0) {
      return dias === -1 ? 'Atrasada há 1 dia' : `Atrasada há ${-dias} dias`;
    }
    return km != null && km < 0 ? `Atrasada em ${formatarKm(-km)}` : 'Na hora de fazer';
  }
  if (km != null && (dias == null || km / KM_POR_DIA < dias)) {
    return `Faltam ${formatarKm(km)}`;
  }
  return dias === 0 ? 'Vence hoje' : `Vence em ${formatarData(s.dataPrevista)}`;
}
