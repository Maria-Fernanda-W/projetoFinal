package com.mariafernanda.revisa_ai.dto;

import jakarta.validation.constraints.*;

public record QuilometragemDTO(
        @NotNull @PositiveOrZero @Max(value = Limites.KM_MAXIMO, message = Limites.MSG_KM) Integer quilometragem
) {}
