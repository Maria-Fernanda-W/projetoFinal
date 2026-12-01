import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin } from 'rxjs';
import { Manutencao } from '../../../core/models/manutencao.model';
import { Veiculo } from '../../../core/models/veiculo.model';
import { ManutencaoService } from '../../../core/services/manutencao.service';
import { AgendaService } from '../../../core/services/agenda.service';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { mensagemErro } from '../../../core/utils/erro';
import { formatarKm, paraIso } from '../../../core/utils/formato';
import { ItemAgendaSituacao, porPrazo, situarAgenda } from '../../../core/utils/prazos';
import { CompartilharDialogComponent } from '../../../shared/compartilhar-dialog.component';
import { EstadoComponent } from '../../../shared/estado.component';
import { ItemAgendaComponent } from '../../../shared/item-agenda.component';
import { ListaManutencoesComponent } from '../../../shared/lista-manutencoes.component';
import { MenuAdicionarComponent } from '../../../shared/menu-adicionar.component';
import { PageHeaderComponent } from '../../../shared/page-header.component';
import { AbrirQuilometragemService } from '../../../shared/quilometragem-abrir.service';

@Component({
  selector: 'app-veiculo-detalhe',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, EstadoComponent, ItemAgendaComponent,
    ListaManutencoesComponent, MenuAdicionarComponent, PageHeaderComponent],
  templateUrl: './veiculo-detalhe.component.html',
  styleUrl: './veiculo-detalhe.component.scss'
})
export class VeiculoDetalheComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private veiculoService = inject(VeiculoService);
  private manutencaoService = inject(ManutencaoService);
  private agendaService = inject(AgendaService);
  private quilometragem = inject(AbrirQuilometragemService);
  private dialogo = inject(MatDialog);

  readonly id = Number(this.route.snapshot.paramMap.get('id'));
  veiculo?: Veiculo;
  manutencoes: Manutencao[] = [];
  agendamentos: ItemAgendaSituacao[] = [];
  mostrarAgenda = true;
  erro = '';
  km = formatarKm;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro = '';
    forkJoin([
      this.veiculoService.buscarPorId(this.id),
      this.manutencaoService.listarPorVeiculo(this.id),
      this.agendaService.listarPendentesDoVeiculo(this.id)
    ])
      .subscribe({
        next: ([veiculo, manutencoes, itens]) => {
          if (!veiculo) {
            this.router.navigate(['/veiculos']);
            return;
          }
          const hoje = paraIso(new Date());
          this.veiculo = veiculo;
          this.manutencoes = manutencoes;
          this.agendamentos = itens
            .map(item => situarAgenda(item, veiculo.quilometragemAtual, hoje))
            .sort(porPrazo);
        },
        error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível carregar o veículo.')
      });
  }

  atualizarKm(): void {
    this.quilometragem.abrir(this.veiculo!).subscribe(() => this.carregar());
  }

  compartilhar(): void {
    // A janela abre com este veículo já selecionado.
    this.dialogo.open(CompartilharDialogComponent, { width: '440px', maxWidth: '94vw', data: { veiculoId: this.id } });
  }

  editarManutencao(m: Manutencao): void {
    this.router.navigate(['/veiculos', this.id, 'manutencoes', m.id, 'editar']);
  }
}
