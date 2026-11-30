import { Directive, ElementRef, HostListener, Input, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/** Aceita "1.234,56", "1234,5" ou "1234.56". */
export function interpretarNumero(texto: string, decimal: boolean): number | null {
  if (!decimal) {
    const digitos = texto.replace(/\D/g, '');
    return digitos ? Number(digitos) : null;
  }
  let limpo = texto.replace(/[^\d.,]/g, '');
  if (limpo.includes(',')) {
    limpo = limpo.replace(/\./g, '').replace(',', '.');
  } else if (!/^\d*\.\d{1,2}$/.test(limpo)) {
    limpo = limpo.replace(/\./g, '');
  }
  const valor = Number(limpo);
  return limpo && Number.isFinite(valor) ? Math.round(valor * 100) / 100 : null;
}

/** Campo numérico com formatação brasileira: "moeda" (R$), "km" ou "numero" (inteiro sem unidade). */
@Directive({
  selector: 'input[appNumero]',
  standalone: true,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NumeroDirective), multi: true }]
})
export class NumeroDirective implements ControlValueAccessor {
  @Input('appNumero') formato: 'moeda' | 'km' | 'numero' = 'numero';

  private input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private valor: number | null = null;
  private alterar: (v: number | null) => void = () => {};
  private tocar: () => void = () => {};

  writeValue(valor: number | null): void {
    this.valor = valor ?? null;
    this.formatar();
  }

  registerOnChange(fn: (v: number | null) => void): void {
    this.alterar = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.tocar = fn;
  }

  setDisabledState(desabilitado: boolean): void {
    this.input.disabled = desabilitado;
  }

  @HostListener('input')
  aoDigitar(): void {
    this.valor = interpretarNumero(this.input.value, this.formato === 'moeda');
    this.alterar(this.valor);
  }

  /** Durante a edição o campo mostra só o número, já selecionado para ser substituído. */
  @HostListener('focus')
  aoEntrar(): void {
    this.formatar(false);
    this.input.select();
  }

  @HostListener('blur')
  aoSair(): void {
    this.formatar(true);
    this.tocar();
  }

  private formatar(comUnidade = document.activeElement !== this.input): void {
    if (this.valor == null) {
      this.input.value = '';
      return;
    }
    const casas = this.formato === 'moeda' ? 2 : 0;
    const numero = this.valor.toLocaleString('pt-BR', {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas
    });
    this.input.value = !comUnidade || this.formato === 'numero' ? numero
      : this.formato === 'moeda' ? `R$ ${numero}` : `${numero} km`;
  }
}
