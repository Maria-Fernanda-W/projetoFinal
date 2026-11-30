import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { RegistroQuilometragem, Veiculo } from '../core/models/veiculo.model';
import { VeiculoService } from '../core/services/veiculo.service';
import { mensagemErro } from '../core/utils/erro';
import { formatarData, formatarKm } from '../core/utils/formato';
import { NumeroDirective } from './numero.directive';

/** RF08/RF14. Aberto como painel inferior no celular e como diálogo no notebook. */
@Component({
  selector: 'app-quilometragem',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, NumeroDirective],
  templateUrl: './quilometragem.component.html',
  styleUrl: './quilometragem.component.scss'
})
export class QuilometragemComponent implements OnInit {
  private service = inject(VeiculoService);
  private dialogo = inject<MatDialogRef<QuilometragemComponent, boolean>>(MatDialogRef, { optional: true });
  private painel = inject<MatBottomSheetRef<QuilometragemComponent, boolean>>(MatBottomSheetRef, { optional: true });
  veiculo: Veiculo = inject<Veiculo>(MAT_DIALOG_DATA, { optional: true })
    ?? inject<Veiculo>(MAT_BOTTOM_SHEET_DATA);

  campo = new FormControl<number | null>(null, [Validators.required, Validators.min(this.veiculo.quilometragemAtual)]);
  historico: RegistroQuilometragem[] = [];
  erro = '';
  salvando = false;
  data = formatarData;
  km = formatarKm;

  ngOnInit(): void {
    this.service.historicoQuilometragem(this.veiculo.id).subscribe(historico => this.historico = historico);
  }

  salvar(): void {
    if (this.campo.invalid || this.salvando) {
      this.campo.markAsTouched();
      return;
    }
    this.salvando = true;
    this.erro = '';
    this.service.atualizarQuilometragem(this.veiculo.id, this.campo.value!).subscribe({
      next: () => this.fechar(true),
      error: (e: HttpErrorResponse) => {
        this.salvando = false;
        this.erro = mensagemErro(e, 'Não foi possível atualizar a quilometragem.');
      }
    });
  }

  fechar(atualizou = false): void {
    this.dialogo?.close(atualizou);
    this.painel?.dismiss(atualizou);
  }
}
