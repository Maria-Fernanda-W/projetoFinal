import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, filter, tap } from 'rxjs';
import { Veiculo } from '../core/models/veiculo.model';
import { QuilometragemComponent } from './quilometragem.component';

@Injectable({ providedIn: 'root' })
export class AbrirQuilometragemService {
  private dialogo = inject(MatDialog);
  private avisos = inject(MatSnackBar);

  /** Emite apenas quando a quilometragem foi atualizada. */
  abrir(veiculo: Veiculo): Observable<boolean | undefined> {
    const fechado: Observable<boolean | undefined> = this.dialogo
      .open(QuilometragemComponent, { data: veiculo, width: '520px', maxWidth: '94vw' }).afterClosed();

    return fechado.pipe(
      filter(atualizou => !!atualizou),
      tap(() => this.avisos.open('Quilometragem atualizada.', 'OK', { duration: 4000 }))
    );
  }
}
