package com.mariafernanda.revisa_ai.exception;

public class PlacaInvalidaException extends RuntimeException {
    public PlacaInvalidaException() {
        super("Placa inválida. Use o formato ABC1234 ou ABC1D23.");
    }
}
