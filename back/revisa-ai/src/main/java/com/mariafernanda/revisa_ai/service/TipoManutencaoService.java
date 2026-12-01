package com.mariafernanda.revisa_ai.service;

import com.mariafernanda.revisa_ai.dto.*;
import com.mariafernanda.revisa_ai.exception.*;
import com.mariafernanda.revisa_ai.model.*;
import com.mariafernanda.revisa_ai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TipoManutencaoService {

    private final TipoManutencaoRepository repository;
    private final UsuarioRepository usuarioRepository;
    private final ManutencaoRepository manutencaoRepository;
    private final AgendaRepository agendaRepository;

    public TipoManutencaoRespostaDTO cadastrar(Long usuarioId, TipoManutencaoDTO dto) {
        validarPeriodicidade(dto);

        // Pode repetir o nome de um tipo padrão, mas não o de outro tipo do próprio usuário.
        if (repository.existsByUsuarioIdAndNomeIgnoreCase(usuarioId, dto.nome().trim())) {
            throw new TipoManutencaoJaCadastradoException(dto.nome());
        }

        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new UsuarioNaoEncontradoException(usuarioId));

        TipoManutencao tipo = new TipoManutencao();
        tipo.setUsuario(usuario);
        preencher(tipo, dto);
        return paraDTO(repository.save(tipo));
    }

    public TipoManutencaoRespostaDTO alterar(Long usuarioId, Long id, TipoManutencaoDTO dto) {
        validarPeriodicidade(dto);
        TipoManutencao tipo = repository.findById(id)
                .orElseThrow(() -> new TipoManutencaoNaoEncontradoException(id));

        boolean ehPadrao = tipo.getUsuario() == null;

        if (ehPadrao) {
            return repository.findByOrigemPadraoIdAndUsuarioId(id, usuarioId)
                    .map(copiaExistente -> {
                        preencher(copiaExistente, dto);
                        return paraDTO(repository.save(copiaExistente));
                    })
                    .orElseGet(() -> criarCopiaPersonalizada(id, usuarioId, dto));
        }

        if (!tipo.getUsuario().getId().equals(usuarioId)) {
            throw new TipoManutencaoNaoPertenceAoUsuarioException(id);
        }

        boolean mudouNome = !tipo.getNome().equalsIgnoreCase(dto.nome().trim());
        if (mudouNome && repository.existsByUsuarioIdAndNomeIgnoreCase(usuarioId, dto.nome().trim())) {
            throw new TipoManutencaoJaCadastradoException(dto.nome());
        }
        preencher(tipo, dto);
        return paraDTO(repository.save(tipo));
    }

    /**
     * Exclui um tipo criado pelo usuário, desde que não esteja em uso.
     * Na versão personalizada de um tipo padrão a exclusão "restaura o padrão": os registros voltam para ele.
     */
    @Transactional
    public void excluir(Long usuarioId, Long id) {
        TipoManutencao tipo = repository.findById(id)
                .orElseThrow(() -> new TipoManutencaoNaoEncontradoException(id));

        if (tipo.getUsuario() == null) {
            throw new OperacaoNaoPermitidaException("Tipos padrão não podem ser excluídos.");
        }
        if (!tipo.getUsuario().getId().equals(usuarioId)) {
            throw new TipoManutencaoNaoPertenceAoUsuarioException(id);
        }

        List<Manutencao> manutencoes = manutencaoRepository.findByTipoManutencaoId(id);
        List<Agenda> agendamentos = agendaRepository.findByTipoManutencaoId(id);

        if (tipo.getOrigemPadraoId() != null) {
            TipoManutencao padrao = repository.findById(tipo.getOrigemPadraoId())
                    .orElseThrow(() -> new TipoManutencaoNaoEncontradoException(tipo.getOrigemPadraoId()));
            manutencoes.forEach(m -> m.setTipoManutencao(padrao));
            agendamentos.forEach(a -> a.setTipoManutencao(padrao));
            manutencaoRepository.saveAll(manutencoes);
            agendaRepository.saveAll(agendamentos);
        } else if (!manutencoes.isEmpty() || !agendamentos.isEmpty()) {
            throw new OperacaoNaoPermitidaException("Este tipo está em uso (manutenções: " + manutencoes.size()
                    + ", agendamentos: " + agendamentos.size() + "). Troque o tipo desses registros antes de excluir.");
        }

        repository.delete(tipo);
    }

    public List<TipoManutencaoRespostaDTO> listarDisponiveisParaUsuario(Long usuarioId) {
        return repository.findDisponiveisParaUsuario(usuarioId).stream()
                .sorted(Comparator.comparing(TipoManutencao::getNome, String.CASE_INSENSITIVE_ORDER))
                .map(this::paraDTO)
                .toList();
    }

    public TipoManutencao buscarDisponivel(Long id, Long usuarioId) {
        TipoManutencao tipo = repository.findById(id)
                .orElseThrow(() -> new TipoManutencaoNaoEncontradoException(id));

        boolean ehPadrao = tipo.getUsuario() == null;
        boolean ehDoUsuario = !ehPadrao && tipo.getUsuario().getId().equals(usuarioId);

        if (!ehPadrao && !ehDoUsuario) {
            throw new TipoManutencaoNaoPertenceAoUsuarioException(id);
        }
        return tipo;
    }

    private TipoManutencaoRespostaDTO criarCopiaPersonalizada(Long origemPadraoId, Long usuarioId, TipoManutencaoDTO dto) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new UsuarioNaoEncontradoException(usuarioId));

        TipoManutencao copia = new TipoManutencao();
        copia.setUsuario(usuario);
        copia.setOrigemPadraoId(origemPadraoId);
        preencher(copia, dto);
        return paraDTO(repository.save(copia));
    }

    private void validarPeriodicidade(TipoManutencaoDTO dto) {
        if (dto.periodicidadeKm() == null && dto.periodicidadeMeses() == null) {
            throw new PeriodicidadeObrigatoriaException();
        }
    }

    private void preencher(TipoManutencao tipo, TipoManutencaoDTO dto) {
        tipo.setNome(dto.nome().trim());
        tipo.setPeriodicidadeKm(dto.periodicidadeKm());
        tipo.setPeriodicidadeMeses(dto.periodicidadeMeses());
    }

    private TipoManutencaoRespostaDTO paraDTO(TipoManutencao t) {
        return new TipoManutencaoRespostaDTO(t.getId(), t.getNome(), t.getPeriodicidadeKm(),
                t.getPeriodicidadeMeses(), t.getUsuario() == null, t.getOrigemPadraoId());
    }
}