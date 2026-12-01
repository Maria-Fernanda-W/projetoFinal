import { Injectable } from '@angular/core';

export type VisaoAgenda = 'calendario' | 'lista';

/** Lembra a última aba visitada para os botões de voltar e a aba escolhida na agenda. */
@Injectable({ providedIn: 'root' })
export class TabMemoryService {
  private ultimaTab: string[] = ['/inicio'];

  /** Último dia selecionado no calendário (vale enquanto o aplicativo estiver aberto). */
  diaAgenda?: string;

  /** Filtros da lista da agenda (valem enquanto o aplicativo estiver aberto). 0 = todos os veículos. */
  filtroVeiculo = 0;
  filtroSituacao = 'Todas';

  /** Calendário ou Lista: fica guardado no aparelho. */
  get visaoAgenda(): VisaoAgenda {
    return localStorage.getItem('visaoAgenda') === 'lista' ? 'lista' : 'calendario';
  }

  set visaoAgenda(visao: VisaoAgenda) {
    localStorage.setItem('visaoAgenda', visao);
  }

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
