import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { TipoManutencao } from '../../../core/models/tipo-manutencao.model';
import { Veiculo } from '../../../core/models/veiculo.model';
import { AgendaService } from '../../../core/services/agenda.service';
import { TabMemoryService } from '../../../core/services/tab-memory.service';
import { TipoManutencaoService } from '../../../core/services/tipo-manutencao.service';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { mensagemErro } from '../../../core/utils/erro';
import { deIso, paraIso } from '../../../core/utils/formato';
import { NumeroDirective } from '../../../shared/numero.directive';
import { PageHeaderComponent } from '../../../shared/page-header.component';

/** RF10: planejamento manual ou a partir de uma sugestão (parâmetros veiculoId, tipoId, data e km). */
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
  private avisos = inject(MatSnackBar);

  private readonly parametros = this.route.snapshot.queryParamMap;
  readonly voltar: unknown[] = this.tabMemory.obterUltimaTab();
  readonly hoje = new Date();

  form = this.fb.group({
    veiculoId: [this.numero('veiculoId'), Validators.required],
    tipoManutencaoId: [this.numero('tipoId'), Validators.required],
    dataAlvo: [this.parametros.get('data') ? deIso(this.parametros.get('data')!) : null as Date | null],
    quilometragemAlvo: [this.numero('km'), Validators.min(1)]
  });
  veiculos: Veiculo[] = [];
  tipos: TipoManutencao[] = [];
  erro = '';
  salvando = false;

  ngOnInit(): void {
    forkJoin([this.veiculoService.listar(), this.tipoService.listar()]).subscribe({
      next: ([veiculos, tipos]) => {
        this.veiculos = veiculos;
        this.tipos = tipos;
        if (veiculos.length === 1) this.form.controls.veiculoId.setValue(veiculos[0].id);
      },
      error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível carregar o formulário.')
    });
  }

  salvar(): void {
    if (this.form.invalid || this.salvando) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    if (!v.dataAlvo && v.quilometragemAlvo == null) {
      this.erro = 'Preencha a data, a quilometragem ou ambas.';
      return;
    }
    this.salvando = true;
    this.erro = '';
    this.service.planejar({
      veiculoId: v.veiculoId!,
      tipoManutencaoId: v.tipoManutencaoId!,
      dataAlvo: v.dataAlvo ? paraIso(v.dataAlvo) : undefined,
      quilometragemAlvo: v.quilometragemAlvo ?? undefined
    }).subscribe({
      next: () => {
        this.avisos.open('Manutenção agendada.', 'OK', { duration: 4000 });
        this.router.navigate(['/agenda']);
      },
      error: (e: HttpErrorResponse) => {
        this.salvando = false;
        this.erro = mensagemErro(e, 'Não foi possível agendar.');
      }
    });
  }

  private numero(parametro: string): number | null {
    return Number(this.route.snapshot.queryParamMap.get(parametro)) || null;
  }
}
