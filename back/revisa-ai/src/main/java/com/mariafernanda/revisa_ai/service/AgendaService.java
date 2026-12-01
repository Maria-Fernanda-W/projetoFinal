package com.mariafernanda.revisa_ai.service;

import com.mariafernanda.revisa_ai.dto.*;
import com.mariafernanda.revisa_ai.exception.*;
import com.mariafernanda.revisa_ai.model.*;
import com.mariafernanda.revisa_ai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AgendaService {

    private final AgendaRepository agendaRepository;
    private final VeiculoRepository veiculoRepository;
    private final TipoManutencaoService tipoManutencaoService;
    private final ManutencaoService manutencaoService;
    private final VeiculoService veiculoService;

    @Transactional
    public AgendaRespostaDTO planejar(Long usuarioId, AgendaCadastroDTO dto) {
        Agenda agenda = new Agenda();
        agenda.setStatus(StatusAgenda.PENDENTE);
        preencher(agenda, usuarioId, dto);
        return paraDTO(agendaRepository.save(agenda));
    }

    /** Edita um agendamento ainda não concluído. */
    @Transactional
    public AgendaRespostaDTO alterar(Long usuarioId, Long id, AgendaCadastroDTO dto) {
        Agenda agenda = buscarPendente(usuarioId, id);
        preencher(agenda, usuarioId, dto);
        return paraDTO(agendaRepository.save(agenda));
    }

    @Transactional
    public AgendaRespostaDTO converter(Long usuarioId, Long id, AgendaConversaoDTO dto) {
        Agenda agenda = agendaRepository.findById(id)
                .orElseThrow(() -> new AgendaNaoEncontradaException(id));

        veiculoService.validarPropriedade(agenda.getVeiculo(), usuarioId);

        if (agenda.getStatus() == StatusAgenda.CONCLUIDA) {
            throw new AgendaJaConcluidaException(id);
        }

        Manutencao manutencao = manutencaoService.registrar(
                agenda.getVeiculo(), agenda.getTipoManutencao(), dto.nome(), dto.dataRealizacao(),
                dto.valor(), dto.quilometragem(), dto.localRealizado(), dto.observacoes());

        agenda.setManutencao(manutencao);
        agenda.setStatus(StatusAgenda.CONCLUIDA);

        return paraDTO(agendaRepository.save(agenda));
    }

    public List<AgendaRespostaDTO> listarPendentesPorVeiculo(Long usuarioId, Long veiculoId) {
        Veiculo veiculo = veiculoRepository.findById(veiculoId)
                .orElseThrow(() -> new VeiculoNaoEncontradoException(veiculoId));

        veiculoService.validarPropriedade(veiculo, usuarioId);

        return agendaRepository.findByVeiculoIdAndStatus(veiculoId, StatusAgenda.PENDENTE).stream()
                .map(this::paraDTO)
                .toList();
    }

    /** A tela inicial e as notificações usam só as pendentes; a tela da agenda mostra também as concluídas. */
    public List<AgendaRespostaDTO> listarPorUsuario(Long usuarioId, boolean incluirConcluidas) {
        List<Agenda> itens = incluirConcluidas
                ? agendaRepository.findByVeiculoUsuarioId(usuarioId)
                : agendaRepository.findByVeiculoUsuarioIdAndStatus(usuarioId, StatusAgenda.PENDENTE);
        return itens.stream().map(this::paraDTO).toList();
    }

    /** Exclui um agendamento ainda não concluído. */
    public void excluir(Long usuarioId, Long id) {
        agendaRepository.delete(buscarPendente(usuarioId, id));
    }

    private Agenda buscarPendente(Long usuarioId, Long id) {
        Agenda agenda = agendaRepository.findById(id)
                .orElseThrow(() -> new AgendaNaoEncontradaException(id));
        veiculoService.validarPropriedade(agenda.getVeiculo(), usuarioId);
        if (agenda.getStatus() == StatusAgenda.CONCLUIDA) {
            throw new AgendaJaConcluidaException(id);
        }
        return agenda;
    }

    private void preencher(Agenda agenda, Long usuarioId, AgendaCadastroDTO dto) {
        if (dto.dataAlvo() == null && dto.quilometragemAlvo() == null) {
            throw new AlvoAgendaObrigatorioException();
        }
        // Data passada só é aceita se já era a data do item (editar um agendamento atrasado).
        boolean dataNova = dto.dataAlvo() != null && !dto.dataAlvo().equals(agenda.getDataAlvo());
        if (dataNova && dto.dataAlvo().isBefore(LocalDate.now())) {
            throw new DataInvalidaException("A data planejada não pode ser anterior a hoje.");
        }

        Veiculo veiculo = veiculoRepository.findById(dto.veiculoId())
                .orElseThrow(() -> new VeiculoNaoEncontradoException(dto.veiculoId()));
        veiculoService.validarPropriedade(veiculo, usuarioId);

        agenda.setVeiculo(veiculo);
        agenda.setTipoManutencao(tipoManutencaoService.buscarDisponivel(dto.tipoManutencaoId(), usuarioId));
        agenda.setNome(dto.nome() == null || dto.nome().isBlank() ? null : dto.nome().trim());
        agenda.setDataAlvo(dto.dataAlvo());
        agenda.setQuilometragemAlvo(dto.quilometragemAlvo());
    }

    private AgendaRespostaDTO paraDTO(Agenda a) {
        Manutencao manutencao = a.getManutencao();
        return new AgendaRespostaDTO(
                a.getId(),
                a.getVeiculo().getId(),
                a.getVeiculo().getNome(),
                a.getTipoManutencao().getId(),
                a.getTipoManutencao().getNome(),
                a.getNome(),
                a.getDataAlvo(),
                a.getQuilometragemAlvo(),
                a.getStatus().name(),
                manutencao != null ? manutencao.getId() : null,
                manutencao != null ? manutencao.getDataRealizacao() : null
        );
    }
}
