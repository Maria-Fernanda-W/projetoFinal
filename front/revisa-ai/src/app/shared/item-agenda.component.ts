import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ItemAgendaSituacao } from '../core/utils/prazos';

/**
 * Cartão de um item da agenda. Pendente: o clique abre a edição e há o botão "Concluir".
 * Concluído: o clique abre os dados (somente leitura) e aparece "Realizado".
 */
@Component({
  selector: 'app-item-agenda',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="item cartao">
      <a class="abrir" [routerLink]="concluido ? ['/agenda', item.id] : ['/agenda', item.id, 'editar']">
        <span class="item-icone" [class.erro]="item.atrasada" [class.feito]="concluido">
          <mat-icon>{{ concluido ? 'check' : item.atrasada ? 'notifications' : 'event' }}</mat-icon>
        </span>
        <span class="item-texto">
          <strong>{{ item.nome || item.tipoManutencaoNome }}</strong>
          @if (item.nome) { <span class="texto-apoio">{{ item.tipoManutencaoNome }}</span> }
          <span class="texto-apoio">{{ item.veiculoNome }}</span>
          <span class="selo" [class.erro]="item.atrasada" [class.cinza]="concluido">{{ item.prazo }}</span>
        </span>
      </a>
      @if (concluido) {
        <span class="realizado">Realizado</span>
      } @else {
        <a mat-stroked-button [routerLink]="['/agenda', item.id, 'concluir']">Concluir</a>
      }
    </div>
  `,
  styles: `
    .item { padding: 12px; }
    .abrir { display: flex; flex: 1; align-items: center; gap: 12px; min-width: 0; color: inherit; text-decoration: none; }
    .item-icone.feito { background: var(--mat-sys-surface-container-high); color: var(--mat-sys-on-surface-variant); }
    .realizado { color: #1b6e3c; font-size: 14px; font-weight: 600; }
  `
})
export class ItemAgendaComponent {
  @Input({ required: true }) item!: ItemAgendaSituacao;

  get concluido(): boolean {
    return this.item.status === 'CONCLUIDA';
  }
}
