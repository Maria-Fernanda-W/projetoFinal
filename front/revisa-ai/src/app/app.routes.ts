import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

const manutencaoForm = () =>
  import('./features/manutencoes/form/manutencao-form.component').then(m => m.ManutencaoFormComponent);
const veiculoForm = () =>
  import('./features/veiculos/form/veiculo-form.component').then(m => m.VeiculoFormComponent);

/**
 * data.nav: item destacado na navegação.
 * data.principal: tela com barra inferior no celular.
 */
export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent) },
  {
    path: 'cadastro',
    loadComponent: () =>
      import('./features/cadastro-usuario/cadastro-usuario.component').then(m => m.CadastroUsuarioComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/shell/shell.component').then(m => m.ShellComponent),
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        data: { nav: 'inicio', principal: true },
        loadComponent: () => import('./features/inicio/inicio.component').then(m => m.InicioComponent)
      },
      {
        path: 'veiculos',
        data: { nav: 'veiculos', principal: true },
        loadComponent: () =>
          import('./features/veiculos/list/veiculo-list.component').then(m => m.VeiculoListComponent)
      },
      {
        path: 'agenda',
        data: { nav: 'agenda', principal: true },
        loadComponent: () => import('./features/agenda/agenda.component').then(m => m.AgendaComponent)
      },
      { path: 'veiculos/novo', data: { nav: 'veiculos' }, loadComponent: veiculoForm },
      { path: 'veiculos/:id/editar', data: { nav: 'veiculos' }, loadComponent: veiculoForm },
      { path: 'manutencoes/novo', data: { nav: 'veiculos' }, loadComponent: manutencaoForm },
      { path: 'veiculos/:veiculoId/manutencoes/novo', data: { nav: 'veiculos' }, loadComponent: manutencaoForm },
      { path: 'veiculos/:veiculoId/manutencoes/:id/editar', data: { nav: 'veiculos' }, loadComponent: manutencaoForm },
      {
        path: 'veiculos/:id',
        data: { nav: 'veiculos', principal: true },
        loadComponent: () =>
          import('./features/veiculos/detalhe/veiculo-detalhe.component').then(m => m.VeiculoDetalheComponent)
      },
      {
        path: 'agenda/novo',
        data: { nav: 'agenda' },
        loadComponent: () =>
          import('./features/agenda/form/agenda-form.component').then(m => m.AgendaFormComponent)
      },
      {
        path: 'agenda/:id/concluir',
        data: { nav: 'agenda' },
        loadComponent: () =>
          import('./features/agenda/concluir/agenda-concluir.component').then(m => m.AgendaConcluirComponent)
      },
      {
        path: 'agenda/:id/editar',
        data: { nav: 'agenda' },
        loadComponent: () =>
          import('./features/agenda/form/agenda-form.component').then(m => m.AgendaFormComponent)
      },
      {
        path: 'agenda/:id',
        data: { nav: 'agenda' },
        loadComponent: () =>
          import('./features/agenda/detalhe/agenda-detalhe.component').then(m => m.AgendaDetalheComponent)
      },
      {
        path: 'tipos',
        data: { nav: 'tipos' },
        loadComponent: () => import('./features/tipos/tipos.component').then(m => m.TiposComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
