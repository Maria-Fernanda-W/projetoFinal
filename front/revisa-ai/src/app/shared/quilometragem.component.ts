import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Observable, filter } from 'rxjs';
import { RegistroQuilometragem, Veiculo } from '../core/models/veiculo.model';
import { VeiculoService } from '../core/services/veiculo.service';
import { mensagemErro } from '../core/utils/erro';
import { formatarData, formatarKm } from '../core/utils/formato';
import { KM_MAXIMO } from '../core/utils/limites';
import { ConfirmDialogComponent, ConfirmDialogData } from './confirm-dialog.component';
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
  @ViewChild('entrada') private entrada?: ElementRef<HTMLInputElement>;

  private service = inject(VeiculoService);
  private janelas = inject(MatDialog);
  private dialogo = inject<MatDialogRef<QuilometragemComponent, boolean>>(MatDialogRef, { optional: true });
  private painel = inject<MatBottomSheetRef<QuilometragemComponent, boolean>>(MatBottomSheetRef, { optional: true });
  veiculo: Veiculo = inject<Veiculo>(MAT_DIALOG_DATA, { optional: true })
    ?? inject<Veiculo>(MAT_BOTTOM_SHEET_DATA);

  campo = new FormControl<number | null>(null, this.regras(this.veiculo.quilometragemAtual));
  historico: RegistroQuilometragem[] = [];
  /** Preenchido enquanto o último registro está sendo corrigido. */
  corrigindo?: RegistroQuilometragem;
  erro = '';
  salvando = false;
  data = formatarData;
  km = formatarKm;

  ngOnInit(): void {
    this.service.historicoQuilometragem(this.veiculo.id).subscribe(historico => this.historico = historico);
  }

  corrigir(registro: RegistroQuilometragem): void {
    this.corrigindo = registro;
    this.erro = '';
    // A correção não pode ficar abaixo do registro anterior.
    this.campo.setValidators(this.regras(this.historico[1]?.quilometragem ?? 0));
    this.campo.reset(registro.quilometragem);
    setTimeout(() => this.entrada?.nativeElement.focus());
  }

  cancelarCorrecao(): void {
    this.corrigindo = undefined;
    this.erro = '';
    this.campo.setValidators(this.regras(this.veiculo.quilometragemAtual));
    this.campo.reset(null);
  }

  salvar(): void {
    if (this.campo.invalid || this.salvando) {
      this.campo.markAsTouched();
      return;
    }
    const km = this.campo.value!;
    const registro = this.corrigindo;

    if (!registro) {
      this.enviar(this.service.atualizarQuilometragem(this.veiculo.id, km));
      return;
    }
    const envio = this.service.corrigirQuilometragem(this.veiculo.id, registro.id, km);
    if (!registro.manutencaoId) {
      this.enviar(envio);
      return;
    }
    this.confirmar({
      titulo: 'Alterar Também a Manutenção?',
      mensagem: `Este valor veio da manutenção ${registro.manutencaoDescricao}. `
        + `A quilometragem dela também passará a ser ${formatarKm(km)}.`,
      confirmar: 'Alterar'
    }, envio);
  }

  excluir(registro: RegistroQuilometragem): void {
    this.campo.markAsUntouched(); // o campo vazio não deve aparecer como erro durante a exclusão
    let mensagem = `O veículo volta para ${formatarKm(this.historico[1].quilometragem)}.`;
    if (registro.manutencaoId) {
      mensagem = `Este valor veio da manutenção ${registro.manutencaoDescricao}, que ficará sem quilometragem. `
        + mensagem;
    }
    this.confirmar({ titulo: `Excluir o Registro de ${formatarKm(registro.quilometragem)}?`, mensagem },
      this.service.excluirQuilometragem(this.veiculo.id, registro.id));
  }

  fechar(atualizou = false): void {
    this.dialogo?.close(atualizou);
    this.painel?.dismiss(atualizou);
  }

  private confirmar(data: ConfirmDialogData, acao: Observable<unknown>): void {
    this.janelas.open(ConfirmDialogComponent, { data, width: '440px' }).afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => this.enviar(acao));
  }

  private enviar(acao: Observable<unknown>): void {
    this.salvando = true;
    this.erro = '';
    acao.subscribe({
      next: () => this.fechar(true),
      error: (e: HttpErrorResponse) => {
        this.salvando = false;
        this.erro = mensagemErro(e, 'Não foi possível salvar a quilometragem.');
      }
    });
  }

  private regras(minimo: number) {
    return [Validators.required, Validators.min(minimo), Validators.max(KM_MAXIMO)];
  }
}
