import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ItemAgendaSituacao } from '../core/utils/prazos';

@Component({
  selector: 'app-item-agenda',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="item cartao">
      <span class="item-icone" [class.erro]="item.atrasada">
        <mat-icon>{{ item.atrasada ? 'notifications' : 'event' }}</mat-icon>
      </span>
      <span class="item-texto">
        <strong>{{ item.tipoManutencaoNome }}</strong>
        <span class="texto-apoio">{{ item.veiculoNome }}</span>
        <span class="selo" [class.erro]="item.atrasada">{{ item.prazo }}</span>
      </span>
      <a mat-stroked-button [routerLink]="['/agenda', item.id, 'concluir']">Concluir</a>
    </div>
  `,
  styles: '.item { padding: 12px; }'
})
export class ItemAgendaComponent {
  @Input({ required: true }) item!: ItemAgendaSituacao;
}
