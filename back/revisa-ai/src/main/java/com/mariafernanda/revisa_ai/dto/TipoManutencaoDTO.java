package com.mariafernanda.revisa_ai.dto;

import jakarta.validation.constraints.*;

public record TipoManutencaoDTO(
        @NotBlank @Size(max = 100, message = Limites.MSG_TEXTO) String nome,
        @Positive @Max(value = Limites.KM_MAXIMO, message = Limites.MSG_KM) Integer periodicidadeKm,
        @Positive @Max(value = 600, message = "O intervalo deve ser no máximo 600 meses.") Integer periodicidadeMeses
) {}
