package com.mariafernanda.revisa_ai.dto;

import jakarta.validation.constraints.*;

public record UsuarioCadastroDTO(
        @NotBlank @Size(max = 100, message = Limites.MSG_TEXTO) String nome,
        @NotBlank @Email @Size(max = 150, message = Limites.MSG_TEXTO) String email,
        @NotBlank @Size(min = 6, max = 72, message = "A senha deve ter de 6 a 72 caracteres") String senha
) {}
