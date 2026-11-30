import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Manutencao } from '../models/manutencao.model';
import { Veiculo } from '../models/veiculo.model';
import { formatarData, formatarKm, formatarValor } from '../utils/formato';

export function textoHistorico(veiculos: Veiculo[], manutencoes: Manutencao[]): string {
  const blocos = veiculos.map(v => {
    const linhas = manutencoes
      .filter(m => m.veiculoId === v.id)
      .map(m => [
        formatarData(m.dataRealizacao),
        `${m.nome} (${m.tipoManutencaoNome})`,
        m.quilometragem != null ? formatarKm(m.quilometragem) : null,
        formatarValor(m.valor),
        m.localRealizado
      ].filter(Boolean).join(' · '))
      .map(linha => `- ${linha}`);

    return [
      `${v.nome} (${v.marca} ${v.modelo} ${v.ano}, placa ${v.placa})`,
      `Quilometragem atual: ${formatarKm(v.quilometragemAtual)}`,
      ...(linhas.length ? linhas : ['Nenhuma manutenção registrada.'])
    ].join('\n');
  });

  return ['RevisaAi - Histórico de manutenções', ...blocos].join('\n\n');
}

/** RF13: compartilha pelo menu do aparelho; sem esse recurso, copia ou baixa o texto. */
@Injectable({ providedIn: 'root' })
export class CompartilhamentoService {
  private avisos = inject(MatSnackBar);

  async compartilhar(veiculos: Veiculo[], manutencoes: Manutencao[]): Promise<void> {
    if (!veiculos.length) {
      this.avisar('Cadastre um veículo antes de compartilhar o histórico.');
      return;
    }
    const texto = textoHistorico(veiculos, manutencoes);

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Histórico de manutenções', text: texto });
        return;
      } catch (e) {
        if ((e as DOMException).name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(texto);
      this.avisar('Histórico copiado. Cole onde quiser enviar.');
    } catch {
      this.baixar(texto);
      this.avisar('Histórico salvo em um arquivo de texto.');
    }
  }

  private baixar(texto: string): void {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([texto], { type: 'text/plain;charset=utf-8' }));
    link.download = 'historico-manutencoes.txt';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  private avisar(mensagem: string): void {
    this.avisos.open(mensagem, 'OK', { duration: 5000 });
  }
}
