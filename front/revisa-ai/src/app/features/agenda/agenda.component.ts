import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { forkJoin } from 'rxjs';
import { Veiculo } from '../../core/models/veiculo.model';
import { AgendaService } from '../../core/services/agenda.service';
import { TabMemoryService, VisaoAgenda } from '../../core/services/tab-memory.service';
import { VeiculoService } from '../../core/services/veiculo.service';
import { mensagemErro } from '../../core/utils/erro';
import { paraIso } from '../../core/utils/formato';
import { ItemAgendaSituacao, diaNoCalendario, porPrazo, situarAgenda } from '../../core/utils/prazos';
import { EstadoComponent } from '../../shared/estado.component';
import { ItemAgendaComponent } from '../../shared/item-agenda.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { CalendarioComponent } from './calendario.component';

interface Grupo {
  titulo: string;
  itens: ItemAgendaSituacao[];
}

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [FormsModule, RouterLink, MatButtonModule, MatButtonToggleModule, MatFormFieldModule, MatIconModule,
    MatSelectModule, EstadoComponent, ItemAgendaComponent, PageHeaderComponent, CalendarioComponent],
  templateUrl: './agenda.component.html',
  styleUrl: './agenda.component.scss'
})
export class AgendaComponent implements OnInit {
  private memoria = inject(TabMemoryService);
  private agendaService = inject(AgendaService);
  private veiculoService = inject(VeiculoService);

  readonly hoje = paraIso(new Date());
  // Volta para a mesma aba e o mesmo dia em que o usuário estava.
  visao: VisaoAgenda = this.memoria.visaoAgenda;
  selecionado = this.memoria.diaAgenda ?? this.hoje;
  itens: ItemAgendaSituacao[] = [];
  itensDoDia: ItemAgendaSituacao[] = [];
  grupos: Grupo[] = [];
  veiculos: Veiculo[] = [];
  readonly situacoes = ['Todas', 'Atrasadas', 'Próximas', 'Por Quilometragem', 'Concluídas'];
  filtroVeiculo = this.memoria.filtroVeiculo;
  filtroSituacao = this.memoria.filtroSituacao;
  carregando = true;
  erro = '';

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro = '';
    forkJoin([this.agendaService.listarTodos(), this.veiculoService.listar()]).subscribe({
      next: ([itens, veiculos]) => {
        this.itens = itens
          .map(item => situarAgenda(
            item, veiculos.find(v => v.id === item.veiculoId)?.quilometragemAtual ?? 0, this.hoje))
          .sort(porPrazo);
        this.veiculos = veiculos;
        // O veículo filtrado pode ter sido excluído.
        if (!veiculos.some(v => v.id === this.filtroVeiculo)) {
          this.filtroVeiculo = 0;
        }
        this.filtrar();
        this.selecionar(this.selecionado);
        this.carregando = false;
      },
      error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível carregar a agenda.')
    });
  }

  /** Monta as regiões da lista conforme os filtros escolhidos. */
  filtrar(): void {
    this.memoria.filtroVeiculo = this.filtroVeiculo;
    this.memoria.filtroSituacao = this.filtroSituacao;

    const itens = this.itens.filter(i => !this.filtroVeiculo || i.veiculoId === this.filtroVeiculo);
    const pendentes = itens.filter(i => i.status === 'PENDENTE');
    // Concluídas: as feitas mais recentemente primeiro.
    const concluidas = itens.filter(i => i.status === 'CONCLUIDA')
      .sort((a, b) => (b.dataRealizacao ?? '').localeCompare(a.dataRealizacao ?? ''));
    this.grupos = [
      { titulo: 'Atrasadas', itens: pendentes.filter(i => i.atrasada) },
      { titulo: 'Próximas', itens: pendentes.filter(i => !i.atrasada && !!i.dataAlvo) },
      { titulo: 'Por Quilometragem', itens: pendentes.filter(i => !i.atrasada && !i.dataAlvo) },
      { titulo: 'Concluídas', itens: concluidas }
    ].filter(g => g.itens.length && (this.filtroSituacao === 'Todas' || g.titulo === this.filtroSituacao));
  }

  /** Data já preenchida no novo agendamento: o dia escolhido no calendário, se não for passado. */
  get dataNova(): string | null {
    return this.visao === 'calendario' && this.selecionado >= this.hoje ? this.selecionado : null;
  }

  selecionar(dia: string): void {
    this.selecionado = dia;
    this.memoria.diaAgenda = dia;
    this.itensDoDia = this.itens.filter(i => diaNoCalendario(i) === dia);
  }

  trocarVisao(visao: VisaoAgenda): void {
    this.visao = visao;
    this.memoria.visaoAgenda = visao;
  }

  get tituloDia(): string {
    const [ano, mes, dia] = this.selecionado.split('-').map(Number);
    const texto = new Date(ano, mes - 1, dia).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
    const quantidade = this.itensDoDia.length;
    return quantidade ? `${texto} · ${quantidade} ${quantidade === 1 ? 'item' : 'itens'}` : texto;
  }
}
