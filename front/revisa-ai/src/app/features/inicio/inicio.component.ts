import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin } from 'rxjs';
import { Manutencao } from '../../core/models/manutencao.model';
import { Sugestao } from '../../core/models/sugestao.model';
import { Veiculo } from '../../core/models/veiculo.model';
import { LayoutService } from '../../core/services/layout.service';
import { ManutencaoService } from '../../core/services/manutencao.service';
import { SugestaoService } from '../../core/services/sugestao.service';
import { VeiculoService } from '../../core/services/veiculo.service';
import { diasDesde, paraIso } from '../../core/utils/formato';
import { prazoSugestao } from '../../core/utils/prazos';
import { CompartilharDialogComponent } from '../../shared/compartilhar-dialog.component';
import { EstadoComponent } from '../../shared/estado.component';
import { ListaManutencoesComponent } from '../../shared/lista-manutencoes.component';
import { MenuAdicionarComponent } from '../../shared/menu-adicionar.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { AbrirQuilometragemService } from '../../shared/quilometragem-abrir.service';
import { SemVeiculosComponent } from '../../shared/sem-veiculos.component';

const DIAS_PARA_PEDIR_ATUALIZACAO = 30;

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatExpansionModule, MatIconModule, EstadoComponent,
    ListaManutencoesComponent, MenuAdicionarComponent, PageHeaderComponent, SemVeiculosComponent],
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.scss'
})
export class InicioComponent implements OnInit {
  private veiculoService = inject(VeiculoService);
  private manutencaoService = inject(ManutencaoService);
  private sugestaoService = inject(SugestaoService);
  private quilometragem = inject(AbrirQuilometragemService);
  private router = inject(Router);
  private dialogo = inject(MatDialog);
  layout = inject(LayoutService);

  veiculos: Veiculo[] = [];
  sugestoes: Sugestao[] = [];
  manutencoes: Manutencao[] = [];
  desatualizado?: { veiculo: Veiculo; dias: number };
  carregando = true;
  erro = '';
  todasSugestoes = false;
  prazo = prazoSugestao;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro = '';
    forkJoin({
      veiculos: this.veiculoService.listar(),
      sugestoes: this.sugestaoService.listar(),
      manutencoes: this.manutencaoService.listarTodas()
    }).subscribe({
      next: dados => {
        Object.assign(this, dados);
        // RF08: pede a atualização do veículo há mais tempo sem registro.
        this.desatualizado = dados.veiculos
          .filter(v => !!v.dataUltimaQuilometragem)
          .map(veiculo => ({ veiculo, dias: diasDesde(veiculo.dataUltimaQuilometragem!) }))
          .filter(item => item.dias > DIAS_PARA_PEDIR_ATUALIZACAO)
          .sort((a, b) => b.dias - a.dias)[0];
        this.carregando = false;
      },
      error: () => this.erro = 'Não foi possível carregar os dados.'
    });
  }

  /** Abre o compartilhamento com "Todos os Veículos" selecionado. */
  compartilhar(): void {
    this.dialogo.open(CompartilharDialogComponent, { width: '440px', maxWidth: '94vw' });
  }

  get sugestoesVisiveis(): Sugestao[] {
    return this.todasSugestoes ? this.sugestoes : this.sugestoes.slice(0, 3);
  }

  parametrosAgenda(s: Sugestao) {
    const hoje = paraIso(new Date());
    return {
      veiculoId: s.veiculoId,
      tipoId: s.tipoManutencaoId,
      data: s.dataPrevista ? (s.dataPrevista < hoje ? hoje : s.dataPrevista) : null,
      km: s.quilometragemPrevista
    };
  }

  atualizarKm(veiculo: Veiculo): void {
    this.quilometragem.abrir(veiculo).subscribe(() => this.carregar());
  }

  editar(m: Manutencao): void {
    this.router.navigate(['/veiculos', m.veiculoId, 'manutencoes', m.id, 'editar'],
      { queryParams: { origem: 'inicio' } });
  }
}
