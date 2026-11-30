import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { TipoManutencao, TipoManutencaoDados } from '../models/tipo-manutencao.model';

@Injectable({ providedIn: 'root' })
export class TipoManutencaoService {
  private http = inject(HttpClient);
  private url = `${API_BASE_URL}/api/tipos-manutencao`;

  listar(): Observable<TipoManutencao[]> {
    return this.http.get<TipoManutencao[]>(this.url);
  }

  cadastrar(dados: TipoManutencaoDados): Observable<TipoManutencao> {
    return this.http.post<TipoManutencao>(this.url, dados);
  }

  alterar(id: number, dados: TipoManutencaoDados): Observable<TipoManutencao> {
    return this.http.put<TipoManutencao>(`${this.url}/${id}`, dados);
  }
}
