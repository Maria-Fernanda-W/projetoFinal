package com.mariafernanda.revisa_ai.dto;

import jakarta.validation.constraints.*;

public record VeiculoAlteracaoDTO(
        @NotBlank @Size(max = 100, message = Limites.MSG_TEXTO) String nome,
        @NotBlank @Size(max = 8, message = Limites.MSG_TEXTO) String placa,
        @NotBlank @Size(max = 100, message = Limites.MSG_TEXTO) String marca,
        @NotBlank @Size(max = 100, message = Limites.MSG_TEXTO) String modelo,
        @NotNull @Min(1950) @Max(2100) Integer ano
) {}
