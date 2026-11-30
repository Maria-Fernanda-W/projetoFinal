package com.mariafernanda.revisa_ai.config;

import com.mariafernanda.revisa_ai.model.TipoManutencao;
import com.mariafernanda.revisa_ai.repository.TipoManutencaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * RNF08: cadastra os tipos de manutenção padrão quando o banco ainda não tem nenhum.
 * Os intervalos são valores de referência; o usuário pode personalizá-los.
 */
@Component
@RequiredArgsConstructor
public class TiposPadraoSeeder implements CommandLineRunner {

    private final TipoManutencaoRepository repository;

    private record Padrao(String nome, Integer km, Integer meses) {}

    @Override
    public void run(String... args) {
        if (repository.existsByUsuarioIsNull()) {
            return;
        }
        List<Padrao> padroes = List.of(
                new Padrao("Troca de óleo", 10000, 12),
                new Padrao("Troca do filtro de óleo", 10000, 12),
                new Padrao("Troca do filtro de ar", 10000, 12),
                new Padrao("Troca do filtro de combustível", 10000, 12),
                new Padrao("Troca do filtro de cabine", 15000, 12),
                new Padrao("Revisão de freios", 10000, 12),
                new Padrao("Troca do fluido de freio", 20000, 24),
                new Padrao("Alinhamento", 10000, 6),
                new Padrao("Balanceamento", 10000, 6),
                new Padrao("Rodízio de pneus", 10000, 6),
                new Padrao("Troca das velas de ignição", 40000, 48),
                new Padrao("Correia dentada", 60000, 48),
                new Padrao("Fluido de arrefecimento", 30000, 24),
                new Padrao("Revisão da bateria", null, 12),
                new Padrao("Revisão geral", 10000, 12)
        );
        repository.saveAll(padroes.stream().map(p -> {
            TipoManutencao tipo = new TipoManutencao();
            tipo.setNome(p.nome());
            tipo.setPeriodicidadeKm(p.km());
            tipo.setPeriodicidadeMeses(p.meses());
            return tipo;
        }).toList());
    }
}
