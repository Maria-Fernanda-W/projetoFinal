import { Injectable } from '@angular/core';

/** Lembra a última aba visitada para os botões de voltar. */
@Injectable({ providedIn: 'root' })
export class TabMemoryService {
  private ultimaTab: string[] = ['/inicio'];

  registrar(url: string): void {
    const caminho = url.split('?')[0];
    if (caminho === '/inicio' || caminho === '/veiculos' || caminho === '/agenda') {
      this.ultimaTab = [caminho];
    }
  }

  obterUltimaTab(): string[] {
    return this.ultimaTab;
  }
}
