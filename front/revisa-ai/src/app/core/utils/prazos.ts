import { ItemAgenda } from '../models/agenda.model';
import { Sugestao } from '../models/sugestao.model';
import { formatarData, formatarKm, paraIso } from './formato';

const KM_POR_DIA = 35;

export interface ItemAgendaSituacao extends ItemAgenda {
  atrasada: boolean;
  prazo: string;
}

/** Dia em que o item aparece no calendário: a data planejada ou, se concluído sem data, o dia em que foi feito. */
export function diaNoCalendario(item: ItemAgenda): string | null {
  return item.dataAlvo ?? item.dataRealizacao;
}

/** Um item está atrasado quando a data passou ou o veículo já atingiu a quilometragem planejada. */
export function situarAgenda(item: ItemAgenda, kmAtual: number, hojeIso: string): ItemAgendaSituacao {
  if (item.status === 'CONCLUIDA') {
    const planejado = [
      item.dataAlvo ? formatarData(item.dataAlvo) : '',
      item.quilometragemAlvo != null ? formatarKm(item.quilometragemAlvo) : ''
    ].filter(Boolean).join(' ou ');
    return { ...item, atrasada: false, prazo: `Planejada: ${planejado}` };
  }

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

/** Ordem das listas: primeiro pela data planejada, depois pela quilometragem. */
export function porPrazo(a: ItemAgenda, b: ItemAgenda): number {
  return (a.dataAlvo ?? '9999').localeCompare(b.dataAlvo ?? '9999')
    || (a.quilometragemAlvo ?? Infinity) - (b.quilometragemAlvo ?? Infinity);
}

export interface Pendencias {
  atrasadas: number;
  proximas: number;
}

/**
 * Avisos dos cartões de veículos: sugestões (a API só envia as atrasadas ou próximas) e itens da agenda
 * atrasados ou marcados para os próximos 15 dias. Veículos sem avisos não entram no resultado.
 */
export function contarPendencias(veiculos: { id: number; quilometragemAtual: number }[], sugestoes: Sugestao[],
                                 itens: ItemAgenda[], hojeIso: string): Record<number, Pendencias> {
  const [ano, mes, dia] = hojeIso.split('-').map(Number);
  const limite = paraIso(new Date(ano, mes - 1, dia + 15));
  const resultado: Record<number, Pendencias> = {};
  const somar = (veiculoId: number, atrasada: boolean) => {
    const p = resultado[veiculoId] ??= { atrasadas: 0, proximas: 0 };
    if (atrasada) p.atrasadas++;
    else p.proximas++;
  };

  for (const s of sugestoes) somar(s.veiculoId, s.atrasada);
  for (const item of itens) {
    const km = veiculos.find(v => v.id === item.veiculoId)?.quilometragemAtual ?? 0;
    const situacao = situarAgenda(item, km, hojeIso);
    if (situacao.atrasada || (item.dataAlvo && item.dataAlvo <= limite)) somar(item.veiculoId, situacao.atrasada);
  }
  return resultado;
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
