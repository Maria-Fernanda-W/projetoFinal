package com.mariafernanda.revisa_ai.repository;

import com.mariafernanda.revisa_ai.model.Agenda;
import com.mariafernanda.revisa_ai.model.StatusAgenda;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AgendaRepository extends JpaRepository<Agenda, Long> {
    List<Agenda> findByVeiculoId(Long veiculoId);

    // @EntityGraph: traz veículo, tipo e manutenção na mesma consulta (menos idas ao banco).
    @EntityGraph(attributePaths = {"veiculo", "tipoManutencao", "manutencao"})
    List<Agenda> findByVeiculoIdAndStatus(Long veiculoId, StatusAgenda status);
    @EntityGraph(attributePaths = {"veiculo", "tipoManutencao", "manutencao"})
    List<Agenda> findByVeiculoUsuarioIdAndStatus(Long usuarioId, StatusAgenda status);
    Optional<Agenda> findByManutencaoId(Long manutencaoId);
    @EntityGraph(attributePaths = {"veiculo", "tipoManutencao", "manutencao"})
    List<Agenda> findByVeiculoUsuarioId(Long usuarioId);

    List<Agenda> findByTipoManutencaoId(Long tipoManutencaoId);
}
