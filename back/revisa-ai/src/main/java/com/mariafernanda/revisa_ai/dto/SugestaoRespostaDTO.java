package com.mariafernanda.revisa_ai.dto;

import java.time.LocalDate;

/** Sugestão calculada na hora (RF09). Não é gravada no banco. */
public record SugestaoRespostaDTO(
        Long veiculoId,
        String veiculoNome,
        Long tipoManutencaoId,
        String tipoManutencaoNome,
        LocalDate ultimaData,
        LocalDate dataPrevista,
        Integer quilometragemPrevista,
        Long diasRestantes,
        Integer quilometrosRestantes,
        boolean atrasada
) {}
