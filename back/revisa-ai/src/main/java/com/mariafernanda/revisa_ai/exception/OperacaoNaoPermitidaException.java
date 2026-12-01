package com.mariafernanda.revisa_ai.exception;

/** Regra de negócio que impede a operação (ex.: excluir um tipo em uso). */
public class OperacaoNaoPermitidaException extends RuntimeException {
    public OperacaoNaoPermitidaException(String mensagem) {
        super(mensagem);
    }
}
