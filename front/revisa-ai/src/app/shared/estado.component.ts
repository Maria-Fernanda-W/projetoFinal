import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

/** Carregando ou falha ao carregar. */
@Component({
  selector: 'app-estado',
  standalone: true,
  imports: [MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="estado">
      @if (erro) {
        <p role="alert">{{ erro }}</p>
        <button mat-stroked-button (click)="tentar.emit()">Tentar Novamente</button>
      } @else {
        <mat-spinner diameter="40" aria-label="Carregando" />
      }
    </div>
  `
})
export class EstadoComponent {
  @Input() erro = '';
  @Output() tentar = new EventEmitter<void>();
}
