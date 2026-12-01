import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { filter, switchMap } from 'rxjs';
import { TabMemoryService } from '../../../core/services/tab-memory.service';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { mensagemErro } from '../../../core/utils/erro';
import { FORMATO_PLACA, KM_MAXIMO } from '../../../core/utils/limites';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog.component';
import { NumeroDirective } from '../../../shared/numero.directive';
import { PageHeaderComponent } from '../../../shared/page-header.component';

const COM_TEXTO = [Validators.required, Validators.pattern(/.*\S.*/)];

@Component({
  selector: 'app-veiculo-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule, NumeroDirective,
    PageHeaderComponent],
  templateUrl: './veiculo-form.component.html'
})
export class VeiculoFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(VeiculoService);
  private avisos = inject(MatSnackBar);
  private tabMemory = inject(TabMemoryService);
  private dialogo = inject(MatDialog);

  readonly id = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly anoMaximo = new Date().getFullYear() + 1;
  readonly voltar: unknown[] = this.id ? ['/veiculos', this.id] : this.tabMemory.obterUltimaTab();

  form = this.fb.group({
    nome: ['', COM_TEXTO],
    marca: ['', COM_TEXTO],
    modelo: ['', COM_TEXTO],
    ano: [null as number | null, [Validators.required, Validators.min(1950), Validators.max(this.anoMaximo)]],
    placa: ['', [Validators.required, Validators.pattern(FORMATO_PLACA)]],
    quilometragemInicial: [null as number | null, [Validators.required, Validators.max(KM_MAXIMO)]]
  });
  erro = '';
  salvando = false;
  /** Nome gravado, usado na confirmação de exclusão. */
  private nomeGravado = '';

  ngOnInit(): void {
    if (!this.id) return;
    // A quilometragem é alterada pela tela do veículo.
    this.form.controls.quilometragemInicial.disable();
    this.service.buscarPorId(this.id).subscribe(veiculo => {
      if (veiculo) {
        this.form.patchValue(veiculo);
        this.nomeGravado = veiculo.nome;
      } else {
        this.router.navigate(['/veiculos']);
      }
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
      nome: v.nome!.trim(),
      marca: v.marca!.trim(),
      modelo: v.modelo!.trim(),
      ano: Number(v.ano),
      placa: v.placa!.trim().toUpperCase().replace('-', '')
    };
    const envio = this.id
      ? this.service.alterar(this.id, dados)
      : this.service.cadastrar({ ...dados, quilometragemInicial: v.quilometragemInicial! });

    envio.subscribe({
      next: veiculo => {
        this.avisos.open(this.id ? 'Veículo atualizado.' : 'Veículo cadastrado.', 'OK', { duration: 4000 });
        this.router.navigate(['/veiculos', veiculo.id]);
      },
      error: (e: HttpErrorResponse) => {
        this.salvando = false;
        const mensagem = mensagemErro(e, 'Não foi possível salvar o veículo.');
        if (/placa/i.test(mensagem)) {
          this.form.controls.placa.setErrors({ servidor: mensagem });
        } else {
          this.erro = mensagem;
        }
      }
    });
  }

  excluir(): void {
    const data: ConfirmDialogData = {
      titulo: 'Excluir Veículo?',
      mensagem: `O histórico, as manutenções e a agenda do ${this.nomeGravado} também serão excluídos.`
    };
    this.dialogo.open(ConfirmDialogComponent, { data, width: '440px' }).afterClosed().pipe(
      filter(Boolean),
      switchMap(() => this.service.deletar(this.id!))
    ).subscribe({
      next: () => {
        this.avisos.open('Veículo excluído.', 'OK', { duration: 4000 });
        this.router.navigate(['/veiculos']);
      },
      error: (e: HttpErrorResponse) => this.erro = mensagemErro(e, 'Não foi possível excluir o veículo.')
    });
  }
}
