import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin } from 'rxjs';
import { AgendaService } from '../../core/services/agenda.service';
import { VeiculoService } from '../../core/services/veiculo.service';
import { mensagemErro } from '../../core/utils/erro';
import { paraIso } from '../../core/utils/formato';
import { ItemAgendaSituacao, situarAgenda } from '../../core/utils/prazos';
import { EstadoComponent } from '../../shared/estado.component';
import { ItemAgendaComponent } from '../../shared/item-agenda.component';
import { MenuAdicionarComponent } from '../../shared/menu-adicionar.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { CalendarioComponent } from './calendario.component';

interface Grupo {
  titulo: string;
  itens: ItemAgendaSituacao[];
}

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatButtonToggleModule, MatIconModule, EstadoComponent, ItemAgendaComponent,
    MenuAdicionarComponent, PageHeaderComponent, CalendarioComponent],
  templateUrl: './agenda.component.html',
  styleUrl: './agenda.component.scss'
})
export class AgendaComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private agendaService = inject(AgendaService);
  private veiculoService = inject(VeiculoService);

  readonly hoje = paraIso(new Date());
  visao: 'calendario' | 'lista' =
    this.route.snapshot.queryParamMap.get('visao') === 'lista' ? 'lista' : 'calendario';
  selecionado = this.hoje;
  itens: ItemAgendaSituacao[] = [];
  itensDoDia: ItemAgendaSituacao[] = [];
  grupos: Grupo[] = [];
  carregando = true;
  erro = '';

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro = '';
    forkJoin([this.agendaService.listarPendentes(), this.veiculoService.listar()]).subscribe({
      next: ([itens, veiculos]) => {
        this.itens = itens
          .map(item => situarAgenda(
            item, veiculos.find(v => v.id === item.veiculoId)?.quilometragemAtual ?? 0, this.hoje))
          .sort((a, b) => (a.dataAlvo ?? '9999').localeCompare(b.dataAlvo ?? '9999')
            || (a.quilometragemAlvo ?? Infinity) - (b.quilometragemAlvo ?? Infinity));
        this.grupos = [
          { titulo: 'Atrasadas', itens: this.itens.filter(i => i.atrasada) },
          { titulo: 'Próximas', itens: this.itens.filter(i => !i.atrasada && !!i.dataAlvo) },
          { titulo: 'Por quilometragem', itens: this.itens.filter(i => !i.atrasada && !i.dataAlvo) }
        ];
        this.selecionar(this.selecionado);
        this.carregando = false;
      },
      error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível carregar a agenda.')
    });
  }

  selecionar(dia: string): void {
    this.selecionado = dia;
    this.itensDoDia = this.itens.filter(i => i.dataAlvo === dia);
  }

  trocarVisao(visao: 'calendario' | 'lista'): void {
    this.visao = visao;
    this.router.navigate([], { queryParams: { visao: visao === 'lista' ? 'lista' : null }, replaceUrl: true });
  }

  get tituloDia(): string {
    const [ano, mes, dia] = this.selecionado.split('-').map(Number);
    const texto = new Date(ano, mes - 1, dia).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
    const quantidade = this.itensDoDia.length;
    return quantidade ? `${texto} · ${quantidade} ${quantidade === 1 ? 'item' : 'itens'}` : texto;
  }
}
