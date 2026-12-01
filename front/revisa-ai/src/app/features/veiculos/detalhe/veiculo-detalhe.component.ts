import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { filter, forkJoin, switchMap } from 'rxjs';
import { Manutencao } from '../../../core/models/manutencao.model';
import { Veiculo } from '../../../core/models/veiculo.model';
import { ManutencaoService } from '../../../core/services/manutencao.service';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { mensagemErro } from '../../../core/utils/erro';
import { formatarKm } from '../../../core/utils/formato';
import { CompartilharDialogComponent } from '../../../shared/compartilhar-dialog.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog.component';
import { EstadoComponent } from '../../../shared/estado.component';
import { ListaManutencoesComponent } from '../../../shared/lista-manutencoes.component';
import { MenuAdicionarComponent } from '../../../shared/menu-adicionar.component';
import { PageHeaderComponent } from '../../../shared/page-header.component';
import { AbrirQuilometragemService } from '../../../shared/quilometragem-abrir.service';

@Component({
  selector: 'app-veiculo-detalhe',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, EstadoComponent, ListaManutencoesComponent,
    MenuAdicionarComponent, PageHeaderComponent],
  templateUrl: './veiculo-detalhe.component.html',
  styleUrl: './veiculo-detalhe.component.scss'
})
export class VeiculoDetalheComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private veiculoService = inject(VeiculoService);
  private manutencaoService = inject(ManutencaoService);
  private quilometragem = inject(AbrirQuilometragemService);
  private dialogo = inject(MatDialog);
  private avisos = inject(MatSnackBar);

  readonly id = Number(this.route.snapshot.paramMap.get('id'));
  veiculo?: Veiculo;
  manutencoes: Manutencao[] = [];
  erro = '';
  km = formatarKm;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro = '';
    forkJoin([this.veiculoService.buscarPorId(this.id), this.manutencaoService.listarPorVeiculo(this.id)])
      .subscribe({
        next: ([veiculo, manutencoes]) => {
          if (!veiculo) {
            this.router.navigate(['/veiculos']);
            return;
          }
          this.veiculo = veiculo;
          this.manutencoes = manutencoes;
        },
        error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível carregar o veículo.')
      });
  }

  atualizarKm(): void {
    this.quilometragem.abrir(this.veiculo!).subscribe(() => this.carregar());
  }

  compartilhar(): void {
    // A janela abre com este veículo já selecionado.
    this.dialogo.open(CompartilharDialogComponent, { width: '440px', data: { veiculoId: this.id } });
  }

  editarManutencao(m: Manutencao): void {
    this.router.navigate(['/veiculos', this.id, 'manutencoes', m.id, 'editar']);
  }

  excluir(): void {
    const data: ConfirmDialogData = {
      titulo: 'Excluir veículo?',
      mensagem: `O histórico, as manutenções e a agenda do ${this.veiculo!.nome} também serão excluídos.`
    };
    this.dialogo.open(ConfirmDialogComponent, { data, width: '440px' }).afterClosed().pipe(
      filter(Boolean),
      switchMap(() => this.veiculoService.deletar(this.id))
    ).subscribe({
      next: () => {
        this.avisos.open('Veículo excluído.', 'OK', { duration: 4000 });
        this.router.navigate(['/veiculos']);
      },
      error: (e: HttpErrorResponse) =>
        this.avisos.open(mensagemErro(e, 'Não foi possível excluir o veículo.'), 'OK', { duration: 5000 })
    });
  }
}
