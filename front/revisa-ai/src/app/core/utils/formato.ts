const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const numero = new Intl.NumberFormat('pt-BR');

export const formatarValor = (valor: number): string => moeda.format(valor);

export const formatarKm = (km: number): string => `${numero.format(km)} km`;

/** "2026-07-12" ou "2026-07-12T10:00:00" -> "12/07/2026" */
export function formatarData(iso: string | null | undefined): string {
  if (!iso) return '';
  const [ano, mes, dia] = iso.substring(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

/** Data local no formato da API, sem conversão de fuso. */
export function paraIso(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

export function deIso(iso: string): Date {
  const [ano, mes, dia] = iso.substring(0, 10).split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

export function diasDesde(iso: string, hoje: Date = new Date()): number {
  const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((inicioHoje.getTime() - deIso(iso).getTime()) / 86_400_000);
}

export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '?';
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (partes[0][0] + ultima).toUpperCase();
}
