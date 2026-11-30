import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Manutencao } from '../core/models/manutencao.model';
import { formatarData, formatarKm, formatarValor } from '../core/utils/formato';

/** Histórico: lista no celular e tabela no notebook. */
@Component({
  selector: 'app-lista-manutencoes',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './lista-manutencoes.component.html'
})
export class ListaManutencoesComponent {
  @Input({ required: true }) manutencoes: Manutencao[] = [];
  /** Mostra o veículo (tela inicial) ou o tipo e a quilometragem (tela do veículo). */
  @Input() mostrarVeiculo = false;
  @Output() selecionar = new EventEmitter<Manutencao>();

  data = formatarData;
  valor = formatarValor;
  km = formatarKm;
}
