import { Injectable, inject, signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { paraIso } from '../utils/formato';
import { prazoSugestao, situarAgenda } from '../utils/prazos';
import { AgendaService } from './agenda.service';
import { AuthService } from './auth.service';
import { SugestaoService } from './sugestao.service';
import { VeiculoService } from './veiculo.service';

/**
 * RF12 / RNF03: notificações do navegador, somente após permissão explícita.
 * São verificadas enquanto o aplicativo está aberto, no máximo uma vez por dia.
 */
@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private auth = inject(AuthService);
  private sugestoes = inject(SugestaoService);
  private agenda = inject(AgendaService);
  private veiculos = inject(VeiculoService);
  private avisos = inject(MatSnackBar);

  readonly ativas = signal(false);

  sincronizar(): void {
    this.ativas.set(this.suportadas && Notification.permission === 'granted'
      && localStorage.getItem(this.chave('notificacoes')) === 'sim');
  }

  async definir(ligar: boolean): Promise<boolean> {
    if (ligar && this.auth.demonstracao()) {
      this.avisar('As notificações ficam disponíveis depois que você criar sua conta.');
      return false;
    }
    if (!ligar) {
      localStorage.removeItem(this.chave('notificacoes'));
      this.ativas.set(false);
      return false;
    }
    if (!this.suportadas) {
      this.avisar('Este navegador não permite notificações neste endereço (use localhost ou HTTPS).');
      return false;
    }
    const permissao = await Notification.requestPermission();
    if (permissao !== 'granted') {
      this.avisar('Permissão negada. Libere as notificações nas configurações do navegador.');
      return false;
    }
    localStorage.setItem(this.chave('notificacoes'), 'sim');
    localStorage.removeItem(this.chave('ultimaNotificacao'));
    this.ativas.set(true);
    this.verificar();
    return true;
  }

  verificar(): void {
    this.sincronizar();
    if (this.auth.demonstracao()) return;
    const hoje = paraIso(new Date());
    if (!this.ativas() || localStorage.getItem(this.chave('ultimaNotificacao')) === hoje) return;

    forkJoin([this.sugestoes.listar(), this.agenda.listarPendentes(), this.veiculos.listar()])
      .subscribe(([sugestoes, itens, veiculos]) => {
        const emSeteDias = new Date();
        emSeteDias.setDate(emSeteDias.getDate() + 7);
        const limite = paraIso(emSeteDias);

        const daAgenda = itens
          .map(item => situarAgenda(item, veiculos.find(v => v.id === item.veiculoId)?.quilometragemAtual ?? 0, hoje))
          .filter(item => item.atrasada || (!!item.dataAlvo && item.dataAlvo <= limite))
          .map(item => `${item.nome || item.tipoManutencaoNome} · ${item.veiculoNome}: ${item.prazo}`);

        const dasSugestoes = sugestoes
          .filter(s => s.atrasada
            || (s.diasRestantes != null && s.diasRestantes <= 7)
            || (s.quilometrosRestantes != null && s.quilometrosRestantes <= 500))
          .map(s => `${s.tipoManutencaoNome} · ${s.veiculoNome}: ${prazoSugestao(s)}`);

        const linhas = [...daAgenda, ...dasSugestoes];
        if (!linhas.length) return;

        const resto = linhas.length > 3 ? `\n+${linhas.length - 3} outras` : '';
        this.mostrar('RevisaAi: Manutenções Próximas', linhas.slice(0, 3).join('\n') + resto);
        localStorage.setItem(this.chave('ultimaNotificacao'), hoje);
      });
  }

  private get suportadas(): boolean {
    return typeof Notification !== 'undefined' && window.isSecureContext;
  }

  private async mostrar(titulo: string, corpo: string): Promise<void> {
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.register('sw.js');
      const registro = await navigator.serviceWorker.ready;
      await registro.showNotification(titulo, { body: corpo, icon: 'favicon.ico', tag: 'revisaai' });
    } else {
      new Notification(titulo, { body: corpo });
    }
  }

  private chave(nome: string): string {
    return `${nome}:${this.auth.getUsuarioId()}`;
  }

  private avisar(mensagem: string): void {
    this.avisos.open(mensagem, 'OK', { duration: 6000 });
  }
}
