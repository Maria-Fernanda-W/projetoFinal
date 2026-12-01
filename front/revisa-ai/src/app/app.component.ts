import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  // O aviso aparece em todas as telas enquanto o sistema estiver em testes.
  template: `
    <div class="aviso-teste"><span>Versão de testes · pode haver lentidão</span></div>
    <router-outlet />
  `
})
export class AppComponent {}
