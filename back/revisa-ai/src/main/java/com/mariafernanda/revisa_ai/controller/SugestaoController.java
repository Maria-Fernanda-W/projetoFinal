package com.mariafernanda.revisa_ai.controller;

import com.mariafernanda.revisa_ai.dto.SugestaoRespostaDTO;
import com.mariafernanda.revisa_ai.service.SugestaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/sugestoes")
@RequiredArgsConstructor
public class SugestaoController {

    private final SugestaoService service;

    @GetMapping
    public ResponseEntity<List<SugestaoRespostaDTO>> listar(Authentication authentication) {
        Long usuarioId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(service.listar(usuarioId));
    }
}
