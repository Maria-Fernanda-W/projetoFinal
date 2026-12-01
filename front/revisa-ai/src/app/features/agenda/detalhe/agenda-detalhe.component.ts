import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { ItemAgenda } from '../../../core/models/agenda.model';
import { Manutencao } from '../../../core/models/manutencao.model';
import { AgendaService } from '../../../core/services/agenda.service';
import { ManutencaoService } from '../../../core/services/manutencao.service';
import { mensagemErro } from '../../../core/utils/erro';
import { formatarData, formatarKm, formatarValor } from '../../../core/utils/formato';
import { EstadoComponent } from '../../../shared/estado.component';
import { PageHeaderComponent } from '../../../shared/page-header.component';

/** Agendamento já realizado: mostra os dados (sem edição) e a manutenção gerada. */
@Component({
  selector: 'app-agenda-detalhe',
  standalone: true,
  imports: [RouterLink, MatButtonModule, EstadoComponent, PageHeaderComponent],
  templateUrl: './agenda-detalhe.component.html',
  styles: '.cartao-topo .selo { align-self: center; }'
})
export class AgendaDetalheComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private agendaService = inject(AgendaService);
  private manutencaoService = inject(ManutencaoService);

  private readonly id = Number(this.route.snapshot.paramMap.get('id'));
  item?: ItemAgenda;
  manutencao?: Manutencao;
  erro = '';
  data = formatarData;
  km = formatarKm;
  valor = formatarValor;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro = '';
    const falha = (e: HttpErrorResponse) =>
      this.erro = mensagemErro(e, 'Não foi possível carregar o agendamento.');

    this.agendaService.listarTodos().subscribe({
      next: itens => {
        const item = itens.find(i => i.id === this.id && i.status === 'CONCLUIDA');
        if (!item) {
          this.router.navigate(['/agenda']);
          return;
        }
        this.manutencaoService.listarPorVeiculo(item.veiculoId).subscribe({
          next: manutencoes => {
            this.manutencao = manutencoes.find(m => m.id === item.manutencaoId);
            this.item = item;
          },
          error: falha
        });
      },
      error: falha
    });
  }
}
