import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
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
import { PageHeaderComponent } from '../../../shared/page-header.component';
import { SemVeiculosComponent } from '../../../shared/sem-veiculos.component';

@Component({
  selector: 'app-veiculo-list',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, EstadoComponent, PageHeaderComponent, SemVeiculosComponent],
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
  private avisos?: { sugestoes: Sugestao[]; itens: ItemAgenda[] };

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro = '';
    this.service.listar().subscribe({
      next: veiculos => {
        this.veiculos = veiculos;
        this.carregando = false;
        this.contar();
      },
      error: () => this.erro = 'Não foi possível carregar os veículos.'
    });
    // Busca os avisos ao mesmo tempo que os veículos, para aparecerem mais rápido.
    this.carregarPendencias();
  }

  /** Informação extra: se falhar, os cartões aparecem sem os avisos. */
  private carregarPendencias(): void {
    forkJoin([
      this.sugestaoService.listar().pipe(catchError(() => of([] as Sugestao[]))),
      this.agendaService.listarPendentes().pipe(catchError(() => of([] as ItemAgenda[])))
    ]).subscribe(([sugestoes, itens]) => {
      this.avisos = { sugestoes, itens };
      this.contar();
    });
  }

  /** A contagem precisa dos veículos e dos avisos: é feita quando chega cada um deles. */
  private contar(): void {
    if (!this.avisos) return;
    this.pendencias = contarPendencias(this.veiculos, this.avisos.sugestoes, this.avisos.itens, paraIso(new Date()));
  }
}
