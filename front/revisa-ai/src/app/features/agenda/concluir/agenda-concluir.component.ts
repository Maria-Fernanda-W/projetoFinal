import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { TextFieldModule } from '@angular/cdk/text-field';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ItemAgenda } from '../../../core/models/agenda.model';
import { AgendaService } from '../../../core/services/agenda.service';
import { mensagemErro } from '../../../core/utils/erro';
import { formatarData, formatarKm, paraIso } from '../../../core/utils/formato';
import { KM_MAXIMO, VALOR_MAXIMO } from '../../../core/utils/limites';
import { EstadoComponent } from '../../../shared/estado.component';
import { NumeroDirective } from '../../../shared/numero.directive';
import { PageHeaderComponent } from '../../../shared/page-header.component';

/** RF11: transforma um item da agenda em manutenção realizada. */
@Component({
  selector: 'app-agenda-concluir',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatDatepickerModule, MatFormFieldModule, MatIconModule,
    MatInputModule, TextFieldModule, EstadoComponent, NumeroDirective, PageHeaderComponent],
  templateUrl: './agenda-concluir.component.html',
  styleUrl: './agenda-concluir.component.scss'
})
export class AgendaConcluirComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(AgendaService);
  private avisos = inject(MatSnackBar);

  private readonly id = Number(this.route.snapshot.paramMap.get('id'));
  readonly hoje = new Date();
  /** Volta para a tela do veículo quando foi aberto por ela; senão, para a agenda. */
  readonly voltar: unknown[] = this.route.snapshot.queryParamMap.get('origem') === 'veiculo'
    ? ['/veiculos', Number(this.route.snapshot.queryParamMap.get('veiculoId'))]
    : ['/agenda'];

  form = this.fb.group({
    nome: [''], // opcional; começa com o nome dado no agendamento
    dataRealizacao: [this.hoje as Date | null, Validators.required],
    valor: [null as number | null, [Validators.required, Validators.max(VALOR_MAXIMO)]],
    quilometragem: [null as number | null, Validators.max(KM_MAXIMO)],
    localRealizado: [''],
    observacoes: ['']
  });
  item?: ItemAgenda;
  planejamento = '';
  erro = '';
  salvando = false;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro = '';
    this.service.listarPendentes().subscribe({
      next: itens => {
        const item = itens.find(i => i.id === this.id);
        if (!item) {
          this.router.navigate(['/agenda']);
          return;
        }
        this.item = item;
        this.planejamento = item.dataAlvo
          ? `Agendada para ${formatarData(item.dataAlvo)}`
          : `Agendada para ${formatarKm(item.quilometragemAlvo!)}`;
        this.form.controls.nome.setValue(item.nome ?? '');
      },
      error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível carregar o agendamento.')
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
    this.service.converter(this.id, {
      nome: v.nome?.trim() || undefined,
      dataRealizacao: paraIso(v.dataRealizacao!),
      valor: v.valor!,
      quilometragem: v.quilometragem ?? undefined,
      localRealizado: v.localRealizado?.trim() || undefined,
      observacoes: v.observacoes?.trim() || undefined
    }).subscribe({
      next: () => this.concluir('Manutenção registrada no histórico.'),
      error: (e: HttpErrorResponse) => {
        this.salvando = false;
        const mensagem = mensagemErro(e, 'Não foi possível concluir.');
        if (/quilometragem/i.test(mensagem)) {
          this.form.controls.quilometragem.setErrors({ servidor: mensagem });
          this.form.controls.quilometragem.markAsTouched();
        } else {
          this.erro = mensagem;
        }
      }
    });
  }

  private concluir(mensagem: string): void {
    this.avisos.open(mensagem, 'OK', { duration: 4000 });
    this.router.navigate(this.voltar);
  }
}
