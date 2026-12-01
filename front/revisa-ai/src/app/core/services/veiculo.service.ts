import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { RegistroQuilometragem, Veiculo, VeiculoAlteracao, VeiculoCadastro } from '../models/veiculo.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class VeiculoService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private url = `${API_BASE_URL}/api/veiculos`;

  listar(): Observable<Veiculo[]> {
    return this.http.get<Veiculo[]>(`${this.url}/usuario/${this.auth.getUsuarioId()}`);
  }

  buscarPorId(id: number): Observable<Veiculo | undefined> {
    return this.listar().pipe(map(veiculos => veiculos.find(v => v.id === id)));
  }

  cadastrar(dto: VeiculoCadastro): Observable<Veiculo> {
    return this.http.post<Veiculo>(this.url, dto);
  }

  alterar(id: number, dto: VeiculoAlteracao): Observable<Veiculo> {
    return this.http.put<Veiculo>(`${this.url}/${id}`, dto);
  }

  deletar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  historicoQuilometragem(id: number): Observable<RegistroQuilometragem[]> {
    return this.http.get<RegistroQuilometragem[]>(`${this.url}/${id}/quilometragem`);
  }

  corrigirQuilometragem(id: number, registroId: number, quilometragem: number): Observable<Veiculo> {
    return this.http.put<Veiculo>(`${this.url}/${id}/quilometragem/${registroId}`, { quilometragem });
  }

  excluirQuilometragem(id: number, registroId: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}/quilometragem/${registroId}`);
  }

  atualizarQuilometragem(id: number, quilometragem: number): Observable<Veiculo> {
    return this.http.post<Veiculo>(`${this.url}/${id}/quilometragem`, { quilometragem });
  }
}
