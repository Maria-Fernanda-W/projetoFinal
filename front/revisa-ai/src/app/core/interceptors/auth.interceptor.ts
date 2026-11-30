import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const avisos = inject(MatSnackBar);
  const token = auth.getToken();

  if (token) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  return next(req).pipe(catchError((erro: HttpErrorResponse) => {
    // 401 fora do login = token expirado ou inválido.
    if (erro.status === 401 && !req.url.endsWith('/api/usuarios/login') && auth.isLoggedIn()) {
      auth.logout();
      avisos.open('Sua sessão expirou. Entre novamente.', 'OK', { duration: 6000 });
      router.navigate(['/login']);
    }
    return throwError(() => erro);
  }));
};
