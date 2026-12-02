import { Injectable } from '@angular/core';
import { Manutencao } from '../models/manutencao.model';
import { Veiculo } from '../models/veiculo.model';
import { formatarData, formatarKm, formatarValor, paraIso } from '../utils/formato';

/** Linhas da tabela do PDF: manutenções de um veículo, da mais recente para a mais antiga. */
export function linhasDoVeiculo(veiculo: Veiculo, manutencoes: Manutencao[]): string[][] {
  return manutencoes
    .filter(m => m.veiculoId === veiculo.id)
    .sort((a, b) => b.dataRealizacao.localeCompare(a.dataRealizacao))
    .map(m => [
      formatarData(m.dataRealizacao),
      [m.tipoManutencaoNome, m.nome].filter(Boolean).join('\n'), // tipo primeiro; o nome é opcional
      m.quilometragem != null ? formatarKm(m.quilometragem) : '-',
      formatarValor(m.valor),
      m.localRealizado || '-',
      m.observacoes || '-'
    ]);
}

/** Linha abaixo do nome do veículo: placa, quilometragem atual e quando ela foi atualizada. */
export function textoDoVeiculo(veiculo: Veiculo): string {
  const atualizada = veiculo.dataUltimaQuilometragem
    ? ` (atualizada em ${formatarData(veiculo.dataUltimaQuilometragem)})`
    : '';
  return `Placa: ${veiculo.placa}   Quilometragem Atual: ${formatarKm(veiculo.quilometragemAtual)}${atualizada}`;
}

/** RF13: gera o histórico em PDF e envia pelo menu de compartilhamento do aparelho. */
@Injectable({ providedIn: 'root' })
export class CompartilhamentoService {

  async gerarPdf(veiculos: Veiculo[], manutencoes: Manutencao[]): Promise<File> {
    // As bibliotecas de PDF só são carregadas quando o usuário pede o arquivo.
    const { jsPDF } = await import('jspdf');
    const { autoTable } = await import('jspdf-autotable');

    const pdf = new jsPDF(); // folha A4, medidas em milímetros
    pdf.setFontSize(18);
    pdf.text('RevisaAi - Histórico de Manutenções', 14, 18);
    pdf.setFontSize(10);
    pdf.text(`Gerado em ${formatarData(paraIso(new Date()))}`, 14, 25);

    let y = 36; // posição vertical do próximo texto
    for (const v of veiculos) {
      // Sem espaço para o título e o começo da tabela: passa para a próxima página.
      if (y > 250) {
        pdf.addPage();
        y = 18;
      }
      pdf.setFontSize(13);
      pdf.text(`${v.nome} - ${v.marca} ${v.modelo} ${v.ano}`, 14, y);
      pdf.setFontSize(10);
      pdf.text(textoDoVeiculo(v), 14, y + 6);

      const linhas = linhasDoVeiculo(v, manutencoes);
      if (linhas.length) {
        autoTable(pdf, {
          startY: y + 10,
          head: [['Data', 'Tipo / Manutenção', 'Km', 'Valor', 'Local', 'Observação']],
          body: linhas,
          styles: { fontSize: 8, cellPadding: 2, overflow: 'linebreak', valign: 'top' },
          headStyles: { fillColor: [0, 92, 187] },
          rowPageBreak: 'avoid', // não corta uma linha entre duas páginas
          // A coluna Observação (sem largura fixa) recebe o espaço que sobra.
          columnStyles: { 0: { cellWidth: 20 }, 1: { cellWidth: 36 }, 2: { cellWidth: 22 }, 3: { cellWidth: 22 }, 4: { cellWidth: 30 } }
        });
        // A biblioteca informa onde a tabela terminou.
        y = (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 14;
      } else {
        pdf.text('Nenhuma manutenção registrada.', 14, y + 13);
        y += 26;
      }
    }

    const nome = veiculos.length === 1 ? `historico-${veiculos[0].placa}.pdf` : 'historico-veiculos.pdf';
    return new File([pdf.output('blob')], nome, { type: 'application/pdf' });
  }

  /** Alguns navegadores não permitem compartilhar arquivos. */
  podeCompartilhar(arquivo: File): boolean {
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [arquivo] });
  }

  /** Precisa ser chamado direto no clique de um botão (exigência do navegador). */
  compartilhar(arquivo: File): Promise<void> {
    return navigator.share({ files: [arquivo], title: 'Histórico de Manutenções' });
  }

  baixar(arquivo: File): void {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(arquivo);
    link.download = arquivo.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
}
