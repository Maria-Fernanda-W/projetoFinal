import { HttpErrorResponse } from '@angular/common/http';

/** Extrai a mensagem devolvida pela API: { erro } nas regras de negócio ou { campo: mensagem } na validação. */
export function mensagemErro(e: HttpErrorResponse, padrao: string): string {
  if (e.status === 0 || e.status >= 500) {
    return 'Não foi possível falar com o servidor. Tente novamente.';
  }
  const corpo = e.error;
  if (corpo?.erro) return corpo.erro;
  // Respostas automáticas do servidor trazem "timestamp": não são mensagens para o usuário.
  if (e.status === 400 && corpo && typeof corpo === 'object' && !corpo.timestamp) {
    const primeira = Object.values(corpo)[0];
    if (typeof primeira === 'string') return primeira;
  }
  return padrao;
}
