package com.mariafernanda.revisa_ai.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record QuilometragemDTO(@NotNull @PositiveOrZero Integer quilometragem) {}
