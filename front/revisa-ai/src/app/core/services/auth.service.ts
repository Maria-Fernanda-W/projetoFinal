import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';

interface Usuario {
  id: number;
  nome: string;
  email: string;
}

interface LoginResposta {
  usuario: Usuario;
  token: string;
}

const CHAVES = ['token', 'usuarioId', 'usuarioNome', 'usuarioEmail', 'demonstracao'];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  /** Verdadeiro na visão de demonstração: dados de exemplo e nenhuma gravação. */
  readonly demonstracao = signal(localStorage.getItem('demonstracao') === 'sim');

  cadastrar(nome: string, email: string, senha: string): Observable<Usuario> {
    return this.http.post<Usuario>(`${API_BASE_URL}/api/usuarios`, { nome, email, senha });
  }

  login(email: string, senha: string): Observable<LoginResposta> {
    return this.http.post<LoginResposta>(`${API_BASE_URL}/api/usuarios/login`, { email, senha })
      .pipe(tap(({ token, usuario }) => {
        localStorage.removeItem('demonstracao');
        this.demonstracao.set(false);
        localStorage.setItem('token', token);
        localStorage.setItem('usuarioId', String(usuario.id));
        localStorage.setItem('usuarioNome', usuario.nome);
        localStorage.setItem('usuarioEmail', usuario.email);
      }));
  }

  /** Entra sem conta: o token é só um marcador, o servidor nunca é consultado. */
  entrarDemonstracao(): void {
    localStorage.setItem('token', 'demonstracao');
    localStorage.setItem('usuarioId', '0');
    localStorage.setItem('usuarioNome', 'Visitante');
    localStorage.setItem('usuarioEmail', 'Modo demonstração');
    localStorage.setItem('demonstracao', 'sim');
    this.demonstracao.set(true);
  }

  logout(): void {
    CHAVES.forEach(chave => localStorage.removeItem(chave));
    this.demonstracao.set(false);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUsuarioId(): number {
    return Number(localStorage.getItem('usuarioId'));
  }

  getUsuarioNome(): string {
    return localStorage.getItem('usuarioNome') ?? '';
  }

  getUsuarioEmail(): string {
    return localStorage.getItem('usuarioEmail') ?? '';
  }
}
