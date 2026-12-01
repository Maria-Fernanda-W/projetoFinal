import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { ItemAgenda } from '../../../core/models/agenda.model';
import { Sugestao } from '../../../core/models/sugestao.model';
import { Veiculo } from '../../../core/models/veiculo.model';
import { AgendaService } from '../../../core/services/agenda.service';
import { SugestaoService } from '../../../core/services/sugestao.service';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { formatarData, formatarKm, paraIso } from '../../../core/utils/formato';
import { Pendencias, contarPendencias } from '../../../core/utils/prazos';
import { EstadoComponent } from '../../../shared/estado.component';
import { MenuAdicionarComponent } from '../../../shared/menu-adicionar.component';
import { PageHeaderComponent } from '../../../shared/page-header.component';
import { SemVeiculosComponent } from '../../../shared/sem-veiculos.component';

@Component({
  selector: 'app-veiculo-list',
  standalone: true,
  imports: [RouterLink, EstadoComponent, MenuAdicionarComponent, PageHeaderComponent, SemVeiculosComponent],
  templateUrl: './veiculo-list.component.html',
  styleUrl: './veiculo-list.component.scss'
})
export class VeiculoListComponent implements OnInit {
  private service = inject(VeiculoService);
  private sugestaoService = inject(SugestaoService);
  private agendaService = inject(AgendaService);

  veiculos: Veiculo[] = [];
  /** Manutenções atrasadas ou próximas de cada veículo (id do veículo -> contagem). */
  pendencias: Record<number, Pendencias> = {};
  carregando = true;
  erro = '';
  km = formatarKm;
  data = formatarData;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro = '';
    this.service.listar().subscribe({
      next: veiculos => {
        this.veiculos = veiculos;
        this.carregando = false;
        this.carregarPendencias();
      },
      error: () => this.erro = 'Não foi possível carregar os veículos.'
    });
  }

  /** Informação extra: se falhar, os cartões aparecem sem os avisos. */
  private carregarPendencias(): void {
    forkJoin([
      this.sugestaoService.listar().pipe(catchError(() => of([] as Sugestao[]))),
      this.agendaService.listarPendentes().pipe(catchError(() => of([] as ItemAgenda[])))
    ]).subscribe(([sugestoes, itens]) =>
      this.pendencias = contarPendencias(this.veiculos, sugestoes, itens, paraIso(new Date())));
  }
}
