import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { deIso, paraIso } from '../../core/utils/formato';
import { ItemAgendaSituacao, diaNoCalendario } from '../../core/utils/prazos';

export interface Dia {
  iso: string;
  numero: number;
  rotulo: string;
  itens: ItemAgendaSituacao[];
  atrasado: boolean;
  /** Todos os itens do dia já foram realizados. */
  concluido: boolean;
}

/** Semanas do mês (domingo a sábado); posições fora do mês ficam nulas. */
export function montarMes(ano: number, mes: number, itens: ItemAgendaSituacao[]): (Dia | null)[] {
  const vazios = new Date(ano, mes, 1).getDay();
  const total = new Date(ano, mes + 1, 0).getDate();
  const dias: (Dia | null)[] = Array(vazios).fill(null);

  for (let numero = 1; numero <= total; numero++) {
    const data = new Date(ano, mes, numero);
    const iso = paraIso(data);
    const doDia = itens.filter(i => diaNoCalendario(i) === iso);
    const quantidade = doDia.length ? `, ${doDia.length} ${doDia.length === 1 ? 'item' : 'itens'}` : '';
    dias.push({
      iso,
      numero,
      rotulo: data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }) + quantidade,
      itens: doDia,
      atrasado: doDia.some(i => i.atrasada),
      concluido: doDia.length > 0 && doDia.every(i => i.status === 'CONCLUIDA')
    });
  }
  while (dias.length % 7) dias.push(null);
  return dias;
}

/** Calendário do mês: pontos no celular e nomes dos itens no notebook. */
@Component({
  selector: 'app-calendario',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './calendario.component.html',
  styleUrl: './calendario.component.scss'
})
export class CalendarioComponent implements OnChanges {
  @Input({ required: true }) itens: ItemAgendaSituacao[] = [];
  @Input({ required: true }) selecionado = '';
  @Input({ required: true }) hoje = '';
  @Output() selecionar = new EventEmitter<string>();

  readonly semana = [
    ['D', 'Dom'], ['S', 'Seg'], ['T', 'Ter'], ['Q', 'Qua'], ['Q', 'Qui'], ['S', 'Sex'], ['S', 'Sáb']
  ];
  dias: (Dia | null)[] = [];
  titulo = '';
  private mes?: Date;

  ngOnChanges(): void {
    this.mes ??= deIso(this.selecionado);
    this.montar();
  }

  mudarMes(passo: number): void {
    this.mes = new Date(this.mes!.getFullYear(), this.mes!.getMonth() + passo, 1);
    this.montar();
    // Seleciona hoje, se o mês for o atual; senão, o dia 1.
    const hojeNoMes = this.hoje.substring(0, 7) === paraIso(this.mes).substring(0, 7);
    this.selecionar.emit(hojeNoMes ? this.hoje : paraIso(this.mes));
  }

  private montar(): void {
    const ano = this.mes!.getFullYear();
    const mes = this.mes!.getMonth();
    this.dias = montarMes(ano, mes, this.itens);
    const nome = new Date(ano, mes, 1).toLocaleDateString('pt-BR', { month: 'long' });
    this.titulo = `${nome[0].toUpperCase()}${nome.slice(1)} ${ano}`;
  }
}
