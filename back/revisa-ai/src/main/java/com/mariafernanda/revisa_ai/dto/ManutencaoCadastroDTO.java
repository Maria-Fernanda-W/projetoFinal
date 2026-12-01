package com.mariafernanda.revisa_ai.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ManutencaoCadastroDTO(
        @NotNull Long veiculoId,
        @NotNull Long tipoManutencaoId,
        @Size(max = 150, message = Limites.MSG_TEXTO) String nome, // opcional
        @NotNull @PastOrPresent(message = "A data da manutenção não pode ser futura.") LocalDate dataRealizacao,
        @NotNull @PositiveOrZero @DecimalMax(value = Limites.VALOR_MAXIMO, message = Limites.MSG_VALOR)
        @Digits(integer = 7, fraction = 2, message = Limites.MSG_VALOR) BigDecimal valor,
        @PositiveOrZero @Max(value = Limites.KM_MAXIMO, message = Limites.MSG_KM) Integer quilometragem,
        @Size(max = 150, message = Limites.MSG_TEXTO) String localRealizado,
        @Size(max = 255, message = Limites.MSG_TEXTO) String observacoes
) {}
