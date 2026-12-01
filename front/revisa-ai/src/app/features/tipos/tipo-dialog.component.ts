import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TipoManutencao } from '../../core/models/tipo-manutencao.model';
import { TipoManutencaoService } from '../../core/services/tipo-manutencao.service';
import { mensagemErro } from '../../core/utils/erro';
import { KM_MAXIMO } from '../../core/utils/limites';
import { NumeroDirective } from '../../shared/numero.directive';

@Component({
  selector: 'app-tipo-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    NumeroDirective],
  templateUrl: './tipo-dialog.component.html',
  styles: `
    .explicacao { margin-bottom: 20px; }
    mat-dialog-actions .mdc-button { height: 48px; }
    /* Botões mais justos para os três caberem na mesma linha. */
    mat-dialog-actions .mdc-button { min-width: 0; padding: 0 12px; }
    mat-dialog-actions .principal { min-width: 96px; }
    @media (max-width: 599.98px) {
      mat-dialog-actions { padding-inline: 12px; }
      mat-dialog-actions .mdc-button { padding: 0 10px; }
      mat-dialog-actions .principal { min-width: 76px; }
    }
  `
})
export class TipoDialogComponent {
  private service = inject(TipoManutencaoService);
  private dialogo = inject<MatDialogRef<TipoDialogComponent, boolean | 'excluir'>>(MatDialogRef);
  tipo = inject<TipoManutencao | null>(MAT_DIALOG_DATA);

  form = inject(FormBuilder).group({
    nome: [this.tipo?.nome ?? '', [Validators.required, Validators.pattern(/.*\S.*/)]],
    periodicidadeKm: [this.tipo?.periodicidadeKm ?? null, [Validators.min(1), Validators.max(KM_MAXIMO)]],
    periodicidadeMeses: [this.tipo?.periodicidadeMeses ?? null, [Validators.min(1), Validators.max(600)]]
  });
  erro = '';
  salvando = false;

  /** A tela de tipos pede a confirmação e faz a exclusão. */
  excluir(): void {
    this.dialogo.close('excluir');
  }

  salvar(): void {
    if (this.form.invalid || this.salvando) {
      this.form.markAllAsTouched();
      return;
    }
    this.salvando = true;
    this.erro = '';
    const v = this.form.getRawValue();
    if (v.periodicidadeKm == null && v.periodicidadeMeses == null) {
      this.salvando = false;
      this.erro = 'Informe o intervalo em km, em meses ou os dois.';
      return;
    }
    const dados = {
      nome: v.nome!.trim(),
      periodicidadeKm: v.periodicidadeKm,
      periodicidadeMeses: v.periodicidadeMeses
    };
    const envio = this.tipo ? this.service.alterar(this.tipo.id, dados) : this.service.cadastrar(dados);
    envio.subscribe({
      next: () => this.dialogo.close(true),
      error: (e: HttpErrorResponse) => {
        this.salvando = false;
        this.erro = mensagemErro(e, 'Não foi possível salvar o tipo.');
      }
    });
  }
}
