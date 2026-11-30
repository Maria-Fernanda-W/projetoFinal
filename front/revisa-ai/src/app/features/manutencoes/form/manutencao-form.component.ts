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
import { Manutencao } from '../../../core/models/manutencao.model';
import { TipoManutencao } from '../../../core/models/tipo-manutencao.model';
import { Veiculo } from '../../../core/models/veiculo.model';
import { ManutencaoService } from '../../../core/services/manutencao.service';
import { TabMemoryService } from '../../../core/services/tab-memory.service';
import { TipoManutencaoService } from '../../../core/services/tipo-manutencao.service';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { mensagemErro } from '../../../core/utils/erro';
import { deIso, paraIso } from '../../../core/utils/formato';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog.component';
import { NumeroDirective } from '../../../shared/numero.directive';
import { PageHeaderComponent } from '../../../shared/page-header.component';

@Component({
  selector: 'app-manutencao-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatDatepickerModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, NumeroDirective, PageHeaderComponent],
  templateUrl: './manutencao-form.component.html'
})
export class ManutencaoFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(ManutencaoService);
  private veiculoService = inject(VeiculoService);
  private tipoService = inject(TipoManutencaoService);
  private tabMemory = inject(TabMemoryService);
  private dialogo = inject(MatDialog);
  private avisos = inject(MatSnackBar);

  readonly veiculoDaRota = Number(this.route.snapshot.paramMap.get('veiculoId')) || null;
  readonly id = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly hoje = new Date();
  readonly voltar: unknown[] = this.destinoDeVolta();

  form = this.fb.group({
    veiculoId: [this.veiculoDaRota, Validators.required],
    tipoManutencaoId: [null as number | null, Validators.required],
    nome: ['', [Validators.required, Validators.pattern(/.*\S.*/)]],
    dataRealizacao: [this.hoje as Date | null, Validators.required],
    valor: [null as number | null, Validators.required],
    quilometragem: [null as number | null],
    localRealizado: [''],
    observacoes: ['']
  });
  veiculos: Veiculo[] = [];
  tipos: TipoManutencao[] = [];
  erro = '';
  salvando = false;

  ngOnInit(): void {
    if (this.id) {
      this.form.controls.veiculoId.disable();
      this.form.controls.quilometragem.disable();
    }

    forkJoin({
      veiculos: this.veiculoService.listar(),
      tipos: this.tipoService.listar(),
      manutencoes: this.id ? this.service.listarPorVeiculo(this.veiculoDaRota!) : of([] as Manutencao[])
    }).subscribe({
      next: ({ veiculos, tipos, manutencoes }) => {
        this.veiculos = veiculos;
        this.tipos = tipos;
        if (this.id) {
          this.preencher(manutencoes.find(m => m.id === this.id));
        } else if (veiculos.length === 1) {
          this.form.controls.veiculoId.setValue(veiculos[0].id);
        }
      },
      error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível carregar o formulário.')
    });
  }

  salvar(): void {
    if (this.form.invalid || this.salvando) {
      this.form.markAllAsTouched();
      return;
    }
    this.salvando = true;
    this.erro = '';
    const v = this.form.getRawValue();
    const dados = {
      tipoManutencaoId: v.tipoManutencaoId!,
      nome: v.nome!.trim(),
      dataRealizacao: paraIso(v.dataRealizacao!),
      valor: v.valor!,
      localRealizado: v.localRealizado?.trim() || undefined,
      observacoes: v.observacoes?.trim() || undefined
    };
    const envio = this.id
      ? this.service.alterar(this.id, dados)
      : this.service.cadastrar({ ...dados, veiculoId: v.veiculoId!, quilometragem: v.quilometragem ?? undefined });

    envio.subscribe({
      next: () => this.concluir(this.id ? 'Manutenção atualizada.' : 'Manutenção registrada.'),
      error: (e: HttpErrorResponse) => {
        this.salvando = false;
        const mensagem = mensagemErro(e, 'Não foi possível salvar a manutenção.');
        if (!this.id && /quilometragem/i.test(mensagem)) {
          this.form.controls.quilometragem.setErrors({ servidor: mensagem });
          this.form.controls.quilometragem.markAsTouched();
        } else {
          this.erro = mensagem;
        }
      }
    });
  }

  excluir(): void {
    const data: ConfirmDialogData = {
      titulo: 'Excluir manutenção?',
      mensagem: 'Ela sairá do histórico. Se veio da agenda, o item volta a ficar pendente.'
    };
    this.dialogo.open(ConfirmDialogComponent, { data, width: '440px' }).afterClosed().pipe(
      filter(Boolean),
      switchMap(() => this.service.deletar(this.id!))
    ).subscribe({
      next: () => this.concluir('Manutenção excluída.'),
      error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível excluir a manutenção.')
    });
  }

  private preencher(m: Manutencao | undefined): void {
    if (!m) {
      this.router.navigate(['/veiculos', this.veiculoDaRota]);
      return;
    }
    // O tipo usado pode ter sido substituído por uma versão personalizada: continua selecionável.
    if (!this.tipos.some(t => t.id === m.tipoManutencaoId)) {
      this.tipos = [...this.tipos, {
        id: m.tipoManutencaoId, nome: m.tipoManutencaoNome,
        periodicidadeKm: null, periodicidadeMeses: null, padrao: true
      }];
    }
    this.form.patchValue({ ...m, dataRealizacao: deIso(m.dataRealizacao) });
  }

  private concluir(mensagem: string): void {
    this.avisos.open(mensagem, 'OK', { duration: 4000 });
    const veiculoId = this.form.getRawValue().veiculoId;
    this.router.navigate(this.veiculoDaRota || this.id ? this.voltar as string[] : ['/veiculos', veiculoId]);
  }

  private destinoDeVolta(): unknown[] {
    if (this.route.snapshot.queryParamMap.get('origem') === 'inicio') return ['/inicio'];
    return this.veiculoDaRota ? ['/veiculos', this.veiculoDaRota] : this.tabMemory.obterUltimaTab();
  }
}
