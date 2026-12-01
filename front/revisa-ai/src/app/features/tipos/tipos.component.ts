import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { filter, switchMap } from 'rxjs';
import { TipoManutencao } from '../../core/models/tipo-manutencao.model';
import { TabMemoryService } from '../../core/services/tab-memory.service';
import { TipoManutencaoService } from '../../core/services/tipo-manutencao.service';
import { mensagemErro } from '../../core/utils/erro';
import { descreverPeriodicidade } from '../../core/utils/periodicidade';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/confirm-dialog.component';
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
  private avisos = inject(MatSnackBar);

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

  /** Exclui um tipo do usuário ou, na versão personalizada de um padrão, restaura o padrão. */
  excluir(tipo: TipoManutencao): void {
    const restaurar = tipo.origemPadraoId !== null;
    const data: ConfirmDialogData = restaurar
      ? {
        titulo: 'Restaurar o Tipo Padrão?',
        mensagem: `Sua versão de "${tipo.nome}" será removida. As manutenções e agendamentos voltam para o padrão.`,
        confirmar: 'Restaurar'
      }
      : { titulo: 'Excluir Tipo?', mensagem: `"${tipo.nome}" deixará de aparecer nas listas.` };

    this.dialogo.open(ConfirmDialogComponent, { data, width: '440px' }).afterClosed().pipe(
      filter(Boolean),
      switchMap(() => this.service.excluir(tipo.id))
    ).subscribe({
      next: () => {
        this.avisos.open(restaurar ? 'Tipo padrão restaurado.' : 'Tipo excluído.', 'OK', { duration: 4000 });
        this.carregar();
      },
      error: (e: HttpErrorResponse) =>
        this.avisos.open(mensagemErro(e, 'Não foi possível excluir o tipo.'), 'OK', { duration: 9000 })
    });
  }

  abrir(tipo?: TipoManutencao): void {
    this.dialogo.open(TipoDialogComponent, { data: tipo ?? null, width: '440px', maxWidth: '94vw' })
      .afterClosed()
      .subscribe(resultado => {
        if (resultado === 'excluir') {
          this.excluir(tipo!);
        } else if (resultado) {
          this.carregar();
        }
      });
  }
}
