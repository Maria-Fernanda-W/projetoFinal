package com.mariafernanda.revisa_ai.dto;

/** Limites usados nas validações dos DTOs, para o banco nunca receber um valor grande demais. */
public final class Limites {

    public static final int KM_MAXIMO = 9_999_999;
    public static final String VALOR_MAXIMO = "9999999.99";

    public static final String MSG_KM = "A quilometragem deve ser no máximo 9.999.999.";
    public static final String MSG_VALOR = "O valor deve ser no máximo R$ 9.999.999,99, com até 2 casas decimais.";
    public static final String MSG_TEXTO = "Texto muito longo (máximo de {max} caracteres).";

    private Limites() {
    }
}
