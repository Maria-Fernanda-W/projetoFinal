import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { filter, forkJoin, of, switchMap } from 'rxjs';
import { ItemAgenda } from '../../../core/models/agenda.model';
import { TipoManutencao } from '../../../core/models/tipo-manutencao.model';
import { Veiculo } from '../../../core/models/veiculo.model';
import { AgendaService } from '../../../core/services/agenda.service';
import { TabMemoryService } from '../../../core/services/tab-memory.service';
import { TipoManutencaoService } from '../../../core/services/tipo-manutencao.service';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { mensagemErro } from '../../../core/utils/erro';
import { deIso, paraIso } from '../../../core/utils/formato';
import { KM_MAXIMO } from '../../../core/utils/limites';
import { incluirTipo, rotuloTipo } from '../../../core/utils/tipos';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog.component';
import { NumeroDirective } from '../../../shared/numero.directive';
import { PageHeaderComponent } from '../../../shared/page-header.component';

/**
 * RF10: cria ou edita um agendamento.
 * Um novo pode vir de uma sugestão (parâmetros veiculoId, tipoId, data e km).
 */
@Component({
  selector: 'app-agenda-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatDatepickerModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, NumeroDirective, PageHeaderComponent],
  templateUrl: './agenda-form.component.html'
})
export class AgendaFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(AgendaService);
  private veiculoService = inject(VeiculoService);
  private tipoService = inject(TipoManutencaoService);
  private tabMemory = inject(TabMemoryService);
  private dialogo = inject(MatDialog);
  private avisos = inject(MatSnackBar);

  private readonly parametros = this.route.snapshot.queryParamMap;
  readonly id = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly voltar: unknown[] = this.destinoDeVolta();
  readonly hoje = new Date();
  /** Data já gravada: um item atrasado pode ser editado sem precisar trocar a data. */
  private dataOriginal: string | null = null;

  form = this.fb.group({
    veiculoId: [this.numero('veiculoId'), Validators.required],
    tipoManutencaoId: [this.numero('tipoId'), Validators.required],
    nome: [''],
    dataAlvo: [this.parametros.get('data') ? deIso(this.parametros.get('data')!) : null as Date | null],
    quilometragemAlvo: [this.numero('km'), [Validators.min(1), Validators.max(KM_MAXIMO)]]
  });
  veiculos: Veiculo[] = [];
  tipos: TipoManutencao[] = [];
  rotuloTipo = rotuloTipo;
  item?: ItemAgenda;
  erro = '';
  salvando = false;
  tentouSalvar = false;

  /** O aviso "data ou quilometragem" fica vermelho só enquanto as duas estiverem vazias. */
  get faltaAlvo(): boolean {
    const v = this.form.getRawValue();
    return this.tentouSalvar && !v.dataAlvo && v.quilometragemAlvo == null;
  }

  readonly dataPermitida = (data: Date | null): boolean =>
    !data || paraIso(data) >= paraIso(this.hoje) || paraIso(data) === this.dataOriginal;

  ngOnInit(): void {
    forkJoin({
      veiculos: this.veiculoService.listar(),
      tipos: this.tipoService.listar(),
      itens: this.id ? this.service.listarPendentes() : of([] as ItemAgenda[])
    }).subscribe({
      next: ({ veiculos, tipos, itens }) => {
        this.veiculos = veiculos;
        this.tipos = tipos;
        if (this.id) {
          this.preencher(itens.find(i => i.id === this.id));
        } else if (veiculos.length === 1) {
          this.form.controls.veiculoId.setValue(veiculos[0].id);
        }
      },
      error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível carregar o formulário.')
    });
  }

  salvar(): void {
    this.tentouSalvar = true;
    if (this.form.invalid || this.salvando || this.faltaAlvo || (this.id && !this.item)) {
      this.form.markAllAsTouched();
      return;
    }
    this.salvando = true;
    this.erro = '';
    const v = this.form.getRawValue();
    const dados = {
      veiculoId: v.veiculoId!,
      tipoManutencaoId: v.tipoManutencaoId!,
      nome: v.nome?.trim() || undefined,
      dataAlvo: v.dataAlvo ? paraIso(v.dataAlvo) : undefined,
      quilometragemAlvo: v.quilometragemAlvo ?? undefined
    };
    const envio = this.id ? this.service.alterar(this.id, dados) : this.service.planejar(dados);

    envio.subscribe({
      next: () => this.concluir(this.id ? 'Agendamento atualizado.' : 'Manutenção agendada.'),
      error: (e: HttpErrorResponse) => {
        this.salvando = false;
        this.erro = mensagemErro(e, 'Não foi possível salvar o agendamento.');
      }
    });
  }

  excluir(): void {
    const data: ConfirmDialogData = {
      titulo: 'Excluir Agendamento?',
      mensagem: `${this.item!.nome || this.item!.tipoManutencaoNome} (${this.item!.veiculoNome}) sairá da agenda.`
    };
    this.dialogo.open(ConfirmDialogComponent, { data, width: '440px' }).afterClosed().pipe(
      filter(Boolean),
      switchMap(() => this.service.excluir(this.id!))
    ).subscribe({
      next: () => this.concluir('Agendamento excluído.'),
      error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível excluir o agendamento.')
    });
  }

  private preencher(item: ItemAgenda | undefined): void {
    // Concluídos não podem ser editados.
    if (!item) {
      this.router.navigate(['/agenda']);
      return;
    }
    this.item = item;
    this.dataOriginal = item.dataAlvo;
    this.tipos = incluirTipo(this.tipos, item.tipoManutencaoId, item.tipoManutencaoNome);
    this.form.patchValue({
      ...item,
      nome: item.nome ?? '',
      dataAlvo: item.dataAlvo ? deIso(item.dataAlvo) : null
    });
  }

  private concluir(mensagem: string): void {
    this.avisos.open(mensagem, 'OK', { duration: 4000 });
    this.router.navigate(this.parametros.get('origem') === 'veiculo' ? this.voltar : ['/agenda']);
  }

  private destinoDeVolta(): unknown[] {
    const veiculoId = this.numero('veiculoId');
    if (this.parametros.get('origem') === 'veiculo' && veiculoId) return ['/veiculos', veiculoId];
    if (this.id) return ['/agenda'];
    return this.tabMemory.obterUltimaTab();
  }

  private numero(parametro: string): number | null {
    return Number(this.route.snapshot.queryParamMap.get(parametro)) || null;
  }
}
