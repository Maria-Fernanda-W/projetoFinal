import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-sem-veiculos',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="estado">
      <span class="estado-icone"><mat-icon>directions_car</mat-icon></span>
      <h2>Nenhum Veículo Ainda</h2>
      <p class="texto-apoio">Cadastre seu primeiro veículo para registrar manutenções e receber sugestões.</p>
      <a mat-flat-button routerLink="/veiculos/novo">Cadastrar Veículo</a>
    </div>
  `,
  styles: 'h2 { font: 500 20px/28px "Poppins", sans-serif; }'
})
export class SemVeiculosComponent {}
