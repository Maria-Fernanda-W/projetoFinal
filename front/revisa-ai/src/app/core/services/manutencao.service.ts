import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Manutencao, ManutencaoAlteracao, ManutencaoCadastro } from '../models/manutencao.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ManutencaoService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private url = `${API_BASE_URL}/api/manutencoes`;

  listarPorVeiculo(veiculoId: number): Observable<Manutencao[]> {
    return this.http.get<Manutencao[]>(`${this.url}/veiculo/${veiculoId}`);
  }

  listarTodas(): Observable<Manutencao[]> {
    return this.http.get<Manutencao[]>(`${this.url}/usuario/${this.auth.getUsuarioId()}`);
  }

  cadastrar(dto: ManutencaoCadastro): Observable<Manutencao> {
    return this.http.post<Manutencao>(this.url, dto);
  }

  alterar(id: number, dto: ManutencaoAlteracao): Observable<Manutencao> {
    return this.http.put<Manutencao>(`${this.url}/${id}`, dto);
  }

  deletar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
