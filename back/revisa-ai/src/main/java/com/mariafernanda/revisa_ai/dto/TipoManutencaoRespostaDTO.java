package com.mariafernanda.revisa_ai.dto;

/** origemPadraoId vem preenchido quando o tipo é a versão personalizada de um tipo padrão. */
public record TipoManutencaoRespostaDTO(
        Long id,
        String nome,
        Integer periodicidadeKm,
        Integer periodicidadeMeses,
        boolean padrao,
        Long origemPadraoId
) {}
