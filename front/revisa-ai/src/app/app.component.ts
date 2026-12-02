import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  // O aviso aparece em todas as telas enquanto o sistema estiver em testes.
  template: `
    <div class="aviso-teste">
      <span>Versão de testes · pode haver lentidão</span>
      @if (demonstracao()) {
        <span class="demo"><span class="so-desktop">Modo </span>Demonstração</span>
      }
    </div>
    <router-outlet />
  `
})
export class AppComponent {
  demonstracao = inject(AuthService).demonstracao;
}
