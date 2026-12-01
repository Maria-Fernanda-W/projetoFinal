package com.mariafernanda.revisa_ai.dto;

import java.time.LocalDateTime;

/** manutencaoId e manutencaoDescricao vêm preenchidos quando o registro veio de uma manutenção. */
public record QuilometragemRespostaDTO(
        Long id,
        Integer quilometragem,
        LocalDateTime dataRegistro,
        Long manutencaoId,
        String manutencaoDescricao
) {}
