import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { AgendaCadastro, AgendaConversao, ItemAgenda } from '../models/agenda.model';

@Injectable({ providedIn: 'root' })
export class AgendaService {
  private http = inject(HttpClient);
  private url = `${API_BASE_URL}/api/agenda`;

  listarPendentes(): Observable<ItemAgenda[]> {
    return this.http.get<ItemAgenda[]>(this.url);
  }

  /** Pendentes de um veículo, para a tela dele. */
  listarPendentesDoVeiculo(veiculoId: number): Observable<ItemAgenda[]> {
    return this.http.get<ItemAgenda[]>(`${this.url}/veiculo/${veiculoId}`);
  }

  /** Pendentes e concluídos, para a tela da agenda. */
  listarTodos(): Observable<ItemAgenda[]> {
    return this.http.get<ItemAgenda[]>(this.url, { params: { incluirConcluidas: true } });
  }

  alterar(id: number, dto: AgendaCadastro): Observable<ItemAgenda> {
    return this.http.put<ItemAgenda>(`${this.url}/${id}`, dto);
  }

  planejar(dto: AgendaCadastro): Observable<ItemAgenda> {
    return this.http.post<ItemAgenda>(this.url, dto);
  }

  converter(id: number, dto: AgendaConversao): Observable<ItemAgenda> {
    return this.http.post<ItemAgenda>(`${this.url}/${id}/converter`, dto);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
