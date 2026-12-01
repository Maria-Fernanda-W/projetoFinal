import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

/** Menu "Adicionar": botão flutuante no celular e botão comum no notebook. */
@Component({
  selector: 'app-menu-adicionar',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, MatMenuModule],
  template: `
    @if (flutuante) {
      <button mat-fab class="fab-flutuante so-mobile" aria-label="Adicionar" [matMenuTriggerFor]="menu">
        <mat-icon>add</mat-icon>
      </button>
    } @else {
      <button mat-flat-button class="so-desktop" [matMenuTriggerFor]="menu"><mat-icon>add</mat-icon>Adicionar</button>
    }
    <mat-menu #menu="matMenu" xPosition="before" [yPosition]="flutuante ? 'above' : 'below'">
      <!-- Na tela de um veículo, o agendamento aparece em cima. -->
      @if (veiculoId) {
        <a mat-menu-item routerLink="/agenda/novo" [queryParams]="{ veiculoId: veiculoId, origem: 'veiculo' }">
          <mat-icon>event</mat-icon><span>Agendamento</span>
        </a>
      }
      <a mat-menu-item
         [routerLink]="veiculoId ? ['/veiculos', veiculoId, 'manutencoes', 'novo'] : ['/manutencoes/novo']">
        <mat-icon>build</mat-icon><span>Manutenção</span>
      </a>
      @if (!veiculoId) {
        <a mat-menu-item routerLink="/agenda/novo"><mat-icon>event</mat-icon><span>Agendamento</span></a>
        <a mat-menu-item routerLink="/veiculos/novo"><mat-icon>directions_car</mat-icon><span>Veículo</span></a>
      }
    </mat-menu>
  `
})
export class MenuAdicionarComponent {
  @Input() flutuante = false;
  /** Na tela de um veículo: mostra agendamento e manutenção já com esse veículo escolhido. */
  @Input() veiculoId?: number;
}
