import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { delay, of, throwError } from 'rxjs';
import { respostaDemonstracao } from '../demo/dados-demo';
import { AuthService } from '../services/auth.service';

export const MENSAGEM_DEMONSTRACAO =
  'Você está em uma visão de simulação. Crie sua conta para utilizar o sistema.';

/** Login e criação de conta nunca são bloqueados: é assim que a pessoa sai da demonstração. */
function ehEntradaOuCadastro(metodo: string, url: string): boolean {
  return metodo === 'POST' && /\/api\/usuarios(\/login)?\/?$/.test(url.split('?')[0]);
}

/**
 * Modo demonstração: nenhuma chamada chega ao servidor.
 * Consultas (GET) recebem os dados de exemplo; qualquer gravação é recusada com um aviso.
 * Precisa ser o primeiro da lista de interceptors.
 */
export const demoInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  if (!auth.demonstracao() || ehEntradaOuCadastro(req.method, req.url)) {
    return next(req);
  }

  if (req.method === 'GET') {
    const caminho = req.url.replace(/^https?:\/\/[^/]+/, '');
    const corpo = respostaDemonstracao(caminho, req.params.get('incluirConcluidas') === 'true');
    if (corpo === undefined) {
      return throwError(() => new HttpErrorResponse({ status: 404, url: req.url }));
    }
    // Uma pequena espera deixa a tela com o mesmo comportamento de quando há servidor.
    return of(new HttpResponse({ status: 200, body: corpo })).pipe(delay(150));
  }

  const avisos = inject(MatSnackBar);
  const router = inject(Router);
  avisos.open(MENSAGEM_DEMONSTRACAO, 'Criar Conta', { duration: 8000 }).onAction().subscribe(() => {
    auth.logout();
    router.navigate(['/cadastro']);
  });
  return throwError(() => new HttpErrorResponse({
    status: 403, url: req.url, error: { erro: MENSAGEM_DEMONSTRACAO }
  }));
};
