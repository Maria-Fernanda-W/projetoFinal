package com.mariafernanda.revisa_ai.exception;

public class EmailNaoCadastradoException extends RuntimeException {
    public EmailNaoCadastradoException() {
        super("E-mail não cadastrado. Crie uma conta para entrar.");
    }

}
