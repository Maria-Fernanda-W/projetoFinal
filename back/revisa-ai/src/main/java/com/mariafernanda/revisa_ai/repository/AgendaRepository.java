package com.mariafernanda.revisa_ai.repository;

import com.mariafernanda.revisa_ai.model.Agenda;
import com.mariafernanda.revisa_ai.model.StatusAgenda;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AgendaRepository extends JpaRepository<Agenda, Long> {
    List<Agenda> findByVeiculoId(Long veiculoId);
    List<Agenda> findByVeiculoIdAndStatus(Long veiculoId, StatusAgenda status);
    List<Agenda> findByVeiculoUsuarioIdAndStatus(Long usuarioId, StatusAgenda status);
    Optional<Agenda> findByManutencaoId(Long manutencaoId);
    List<Agenda> findByVeiculoUsuarioId(Long usuarioId);
    List<Agenda> findByTipoManutencaoId(Long tipoManutencaoId);
}
