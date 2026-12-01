import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { forkJoin } from 'rxjs';
import { Manutencao } from '../core/models/manutencao.model';
import { Veiculo } from '../core/models/veiculo.model';
import { CompartilhamentoService } from '../core/services/compartilhamento.service';
import { ManutencaoService } from '../core/services/manutencao.service';
import { VeiculoService } from '../core/services/veiculo.service';
import { mensagemErro } from '../core/utils/erro';

/** Valor da opção "Todos os Veículos" (nenhum veículo tem id 0). */
const TODOS = 0;

/**
 * Janela de compartilhamento: escolhe o veículo, gera o PDF e envia ou baixa.
 * Aberta pelo menu (todos selecionados) ou pelo detalhe do veículo (veículo já selecionado).
 */
@Component({
  selector: 'app-compartilhar-dialog',
  standalone: true,
  imports: [FormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>Compartilhar Histórico</h2>

    <mat-dialog-content>
      @if (carregando) {
        <p>Carregando...</p>
      } @else if (veiculos.length) {
        <mat-form-field class="campo">
          <mat-label>Veículo</mat-label>
          <mat-select name="veiculo" [(ngModel)]="veiculoId" (selectionChange)="limpar()" [disabled]="gerando">
            <mat-option [value]="todos">Todos os Veículos</mat-option>
            @for (v of veiculos; track v.id) {
              <mat-option [value]="v.id">{{ v.nome }} - {{ v.placa }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        @if (arquivo) {
          <p role="status">PDF pronto: {{ arquivo.name }}</p>
        }
      } @else if (!erro) {
        <p>Cadastre um veículo antes de compartilhar o histórico.</p>
      }
      @if (erro) { <p class="mensagem-erro" role="alert">{{ erro }}</p> }
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button class="cancelar" mat-dialog-close>Cancelar</button>
      @if (arquivo) {
        <button mat-button (click)="baixar()"><mat-icon>download</mat-icon>Baixar</button>
        @if (podeCompartilhar) {
          <button mat-flat-button (click)="compartilhar()"><mat-icon>share</mat-icon>Compartilhar</button>
        }
      } @else if (veiculos.length) {
        <button mat-flat-button (click)="gerar()" [disabled]="gerando">
          {{ gerando ? 'Gerando...' : 'Gerar PDF' }}
        </button>
      }
    </mat-dialog-actions>
  `,
  styles: `.campo { width: 100%; padding-top: 8px; }`
})
export class CompartilharDialogComponent implements OnInit {
  private dados = inject<{ veiculoId?: number } | null>(MAT_DIALOG_DATA, { optional: true });
  private veiculoService = inject(VeiculoService);
  private manutencaoService = inject(ManutencaoService);
  private compartilhamento = inject(CompartilhamentoService);

  readonly todos = TODOS;
  veiculos: Veiculo[] = [];
  manutencoes: Manutencao[] = [];
  veiculoId = this.dados?.veiculoId ?? TODOS;
  arquivo?: File;
  podeCompartilhar = false;
  carregando = true;
  gerando = false;
  erro = '';

  ngOnInit(): void {
    forkJoin([this.veiculoService.listar(), this.manutencaoService.listarTodas()]).subscribe({
      next: ([veiculos, manutencoes]) => {
        this.veiculos = veiculos;
        this.manutencoes = manutencoes;
        this.carregando = false;
      },
      error: (e: HttpErrorResponse) => {
        this.erro = mensagemErro(e, 'Não foi possível carregar o histórico.');
        this.carregando = false;
      }
    });
  }

  /** Ao trocar de veículo, o PDF anterior não vale mais. */
  limpar(): void {
    this.arquivo = undefined;
    this.erro = '';
  }

  async gerar(): Promise<void> {
    this.limpar();
    this.gerando = true;
    const escolhidos = this.veiculos.filter(v => this.veiculoId === TODOS || v.id === this.veiculoId);
    try {
      this.arquivo = await this.compartilhamento.gerarPdf(escolhidos, this.manutencoes);
      this.podeCompartilhar = this.compartilhamento.podeCompartilhar(this.arquivo);
    } catch {
      this.erro = 'Não foi possível gerar o PDF. Tente novamente.';
    }
    this.gerando = false;
  }

  async compartilhar(): Promise<void> {
    this.erro = '';
    try {
      await this.compartilhamento.compartilhar(this.arquivo!);
    } catch (e) {
      // AbortError: o usuário apenas fechou o menu de compartilhamento.
      if ((e as DOMException).name !== 'AbortError') {
        this.erro = 'Não foi possível compartilhar. Baixe o PDF e anexe no WhatsApp.';
      }
    }
  }

  baixar(): void {
    this.compartilhamento.baixar(this.arquivo!);
  }
}
