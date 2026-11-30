import { Component, DestroyRef, OnInit, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavContent, MatSidenavModule } from '@angular/material/sidenav';
import { MatSlideToggle, MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { filter, forkJoin, startWith } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { CompartilhamentoService } from '../../core/services/compartilhamento.service';
import { LayoutService } from '../../core/services/layout.service';
import { ManutencaoService } from '../../core/services/manutencao.service';
import { NotificacaoService } from '../../core/services/notificacao.service';
import { TabMemoryService } from '../../core/services/tab-memory.service';
import { VeiculoService } from '../../core/services/veiculo.service';
import { iniciais } from '../../core/utils/formato';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, MatButtonModule, MatIconModule, MatSidenavModule, MatSlideToggleModule],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss'
})
export class ShellComponent implements OnInit {
  @ViewChild(MatSidenavContent) private area?: MatSidenavContent;

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);
  private tabMemory = inject(TabMemoryService);
  private veiculoService = inject(VeiculoService);
  private manutencaoService = inject(ManutencaoService);
  private compartilhamento = inject(CompartilhamentoService);
  private destroyRef = inject(DestroyRef);
  layout = inject(LayoutService);
  notificacoes = inject(NotificacaoService);

  nome = this.auth.getUsuarioNome();
  email = this.auth.getUsuarioEmail();
  sigla = iniciais(this.nome);
  navAtivo = '';
  principal = false;

  readonly abas = [
    { id: 'inicio', rotulo: 'Início', icone: 'home', rota: '/inicio' },
    { id: 'veiculos', rotulo: 'Veículos', icone: 'directions_car', rota: '/veiculos' },
    { id: 'agenda', rotulo: 'Agenda', icone: 'event', rota: '/agenda' }
  ];

  ngOnInit(): void {
    this.router.events.pipe(
      filter(evento => evento instanceof NavigationEnd),
      startWith(null),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => {
      this.tabMemory.registrar(this.router.url);
      const dados = this.route.snapshot.firstChild?.data ?? {};
      this.navAtivo = dados['nav'] ?? '';
      this.principal = !!dados['principal'];
      this.layout.menuAberto.set(false);
      this.area?.getElementRef().nativeElement.scrollTo({ top: 0 });
    });
    this.notificacoes.verificar();
  }

  async alternarNotificacoes(evento: MatSlideToggleChange): Promise<void> {
    const botao: MatSlideToggle = evento.source;
    botao.checked = await this.notificacoes.definir(evento.checked);
  }

  compartilhar(): void {
    this.layout.menuAberto.set(false);
    forkJoin([this.veiculoService.listar(), this.manutencaoService.listarTodas()])
      .subscribe(([veiculos, manutencoes]) => this.compartilhamento.compartilhar(veiculos, manutencoes));
  }

  sair(): void {
    this.layout.menuAberto.set(false);
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
