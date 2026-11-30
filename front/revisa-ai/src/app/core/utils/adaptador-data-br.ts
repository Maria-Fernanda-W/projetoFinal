import { Injectable } from '@angular/core';
import { NativeDateAdapter } from '@angular/material/core';

/** Permite digitar datas como dd/mm/aaaa (o adaptador nativo entende apenas o formato americano). */
@Injectable()
export class AdaptadorDataBr extends NativeDateAdapter {
  override parse(valor: unknown): Date | null {
    if (typeof valor !== 'string') {
      return valor instanceof Date ? valor : null;
    }
    if (!valor.trim()) return null;

    const partes = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(valor.trim());
    if (!partes) return this.invalid();

    const [dia, mes, ano] = [Number(partes[1]), Number(partes[2]), Number(partes[3])];
    const data = new Date(ano, mes - 1, dia);
    return data.getDate() === dia && data.getMonth() === mes - 1 ? data : this.invalid();
  }
}
