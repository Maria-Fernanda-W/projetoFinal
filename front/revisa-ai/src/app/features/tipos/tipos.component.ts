import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { filter } from 'rxjs';
import { TipoManutencao } from '../../core/models/tipo-manutencao.model';
import { TabMemoryService } from '../../core/services/tab-memory.service';
import { TipoManutencaoService } from '../../core/services/tipo-manutencao.service';
import { mensagemErro } from '../../core/utils/erro';
import { descreverPeriodicidade } from '../../core/utils/periodicidade';
import { EstadoComponent } from '../../shared/estado.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { TipoDialogComponent } from './tipo-dialog.component';

@Component({
  selector: 'app-tipos',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, EstadoComponent, PageHeaderComponent],
  templateUrl: './tipos.component.html',
  styleUrl: './tipos.component.scss'
})
export class TiposComponent implements OnInit {
  private service = inject(TipoManutencaoService);
  private dialogo = inject(MatDialog);

  readonly voltar: unknown[] = inject(TabMemoryService).obterUltimaTab();
  tipos: TipoManutencao[] = [];
  carregando = true;
  erro = '';
  periodicidade = descreverPeriodicidade;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro = '';
    this.service.listar().subscribe({
      next: tipos => {
        this.tipos = tipos;
        this.carregando = false;
      },
      error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível carregar os tipos.')
    });
  }

  abrir(tipo?: TipoManutencao): void {
    this.dialogo.open(TipoDialogComponent, { data: tipo ?? null, width: '440px', maxWidth: '94vw' })
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => this.carregar());
  }
}
