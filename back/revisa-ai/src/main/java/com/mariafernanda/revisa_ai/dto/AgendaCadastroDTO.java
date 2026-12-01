package com.mariafernanda.revisa_ai.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

/** Usado para criar e para editar um agendamento. A regra "não pode ser data passada" fica no AgendaService. */
public record AgendaCadastroDTO(
        @NotNull Long veiculoId,
        @NotNull Long tipoManutencaoId,
        @Size(max = 150, message = Limites.MSG_TEXTO) String nome, // opcional
        LocalDate dataAlvo,
        @Positive @Max(value = Limites.KM_MAXIMO, message = Limites.MSG_KM) Integer quilometragemAlvo
) {}
