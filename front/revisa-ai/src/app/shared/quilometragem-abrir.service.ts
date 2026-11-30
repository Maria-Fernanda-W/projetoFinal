import { Injectable, inject } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, filter, tap } from 'rxjs';
import { Veiculo } from '../core/models/veiculo.model';
import { LayoutService } from '../core/services/layout.service';
import { QuilometragemComponent } from './quilometragem.component';

@Injectable({ providedIn: 'root' })
export class AbrirQuilometragemService {
  private layout = inject(LayoutService);
  private dialogo = inject(MatDialog);
  private painel = inject(MatBottomSheet);
  private avisos = inject(MatSnackBar);

  /** Emite apenas quando a quilometragem foi atualizada. */
  abrir(veiculo: Veiculo): Observable<boolean | undefined> {
    const fechado: Observable<boolean | undefined> = this.layout.desktop
      ? this.dialogo.open(QuilometragemComponent, { data: veiculo, width: '520px' }).afterClosed()
      : this.painel.open(QuilometragemComponent, { data: veiculo }).afterDismissed();

    return fechado.pipe(
      filter(atualizou => !!atualizou),
      tap(() => this.avisos.open('Quilometragem atualizada.', 'OK', { duration: 4000 }))
    );
  }
}
