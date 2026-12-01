package com.mariafernanda.revisa_ai.service;

import com.mariafernanda.revisa_ai.dto.*;
import com.mariafernanda.revisa_ai.exception.*;
import com.mariafernanda.revisa_ai.model.*;
import com.mariafernanda.revisa_ai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ManutencaoService {

    private final ManutencaoRepository manutencaoRepository;
    private final VeiculoRepository veiculoRepository;
    private final TipoManutencaoService tipoManutencaoService;
    private final HistoricoQuilometragemRepository historicoRepository;
    private final VeiculoService veiculoService;
    private final AgendaRepository agendaRepository;

    @Transactional
    public ManutencaoRespostaDTO cadastrar(Long usuarioId, ManutencaoCadastroDTO dto) {
        Veiculo veiculo = veiculoRepository.findById(dto.veiculoId())
                .orElseThrow(() -> new VeiculoNaoEncontradoException(dto.veiculoId()));

        veiculoService.validarPropriedade(veiculo, usuarioId);

        TipoManutencao tipo = tipoManutencaoService.buscarDisponivel(dto.tipoManutencaoId(), usuarioId);

        Manutencao salva = registrar(veiculo, tipo, dto.nome(), dto.dataRealizacao(),
                dto.valor(), dto.quilometragem(), dto.localRealizado(), dto.observacoes());
        return paraDTO(salva);
    }

    @Transactional
    public Manutencao registrar(Veiculo veiculo, TipoManutencao tipo, String nome, LocalDate dataRealizacao,
                                BigDecimal valor, Integer quilometragem, String localRealizado, String observacoes) {
        // Manutenção antiga (data anterior a hoje) pode ter a quilometragem da época, menor que a atual.
        boolean atualizaKm = false;
        if (quilometragem != null) {
            int kmAtual = historicoRepository.findTopByVeiculoIdOrderByDataRegistroDesc(veiculo.getId())
                    .map(HistoricoQuilometragem::getQuilometragem)
                    .orElse(0);
            boolean antiga = dataRealizacao.isBefore(LocalDate.now());

            if (quilometragem < kmAtual && !antiga) {
                throw new QuilometragemInvalidaException(quilometragem, kmAtual);
            }
            // O veículo só é atualizado se a quilometragem for maior (ou igual, quando a manutenção é de hoje).
            atualizaKm = quilometragem > kmAtual || (!antiga && quilometragem == kmAtual);
        }

        Manutencao manutencao = new Manutencao();
        manutencao.setVeiculo(veiculo);
        manutencao.setTipoManutencao(tipo);
        manutencao.setNome(texto(nome));
        manutencao.setDataRealizacao(dataRealizacao);
        manutencao.setValor(valor);
        manutencao.setQuilometragem(quilometragem);
        manutencao.setLocalRealizado(localRealizado);
        manutencao.setObservacoes(observacoes);
        Manutencao salva = manutencaoRepository.save(manutencao);

        if (atualizaKm) {
            HistoricoQuilometragem historico = new HistoricoQuilometragem();
            historico.setVeiculo(veiculo);
            historico.setQuilometragem(quilometragem);
            historico.setDataRegistro(LocalDateTime.now());
            historico.setManutencaoId(salva.getId());
            historicoRepository.save(historico);
        }

        return salva;
    }

    @Transactional
    public ManutencaoRespostaDTO alterar(Long usuarioId, Long id, ManutencaoAlteracaoDTO dto) {
        Manutencao manutencao = manutencaoRepository.findById(id)
                .orElseThrow(() -> new ManutencaoNaoEncontradaException(id));

        veiculoService.validarPropriedade(manutencao.getVeiculo(), usuarioId);

        TipoManutencao tipo = tipoManutencaoService.buscarDisponivel(dto.tipoManutencaoId(), usuarioId);

        manutencao.setTipoManutencao(tipo);
        manutencao.setNome(texto(dto.nome()));
        manutencao.setDataRealizacao(dto.dataRealizacao());
        manutencao.setValor(dto.valor());
        manutencao.setLocalRealizado(dto.localRealizado());
        manutencao.setObservacoes(dto.observacoes());

        return paraDTO(manutencaoRepository.save(manutencao));
    }

    @Transactional
    public void deletar(Long usuarioId, Long id) {
        Manutencao manutencao = manutencaoRepository.findById(id)
                .orElseThrow(() -> new ManutencaoNaoEncontradaException(id));

        veiculoService.validarPropriedade(manutencao.getVeiculo(), usuarioId);

        // Se veio da agenda, o item volta a ficar pendente.
        agendaRepository.findByManutencaoId(id).ifPresent(agenda -> {
            agenda.setManutencao(null);
            agenda.setStatus(StatusAgenda.PENDENTE);
            agendaRepository.saveAndFlush(agenda);
        });
        // A quilometragem continua no histórico do veículo, mas sem a ligação com a manutenção excluída.
        historicoRepository.findByManutencaoId(id).forEach(registro -> {
            registro.setManutencaoId(null);
            historicoRepository.save(registro);
        });
        manutencaoRepository.delete(manutencao);
    }

    public List<ManutencaoRespostaDTO> listarPorVeiculo(Long usuarioId, Long veiculoId) {
        Veiculo veiculo = veiculoRepository.findById(veiculoId)
                .orElseThrow(() -> new VeiculoNaoEncontradoException(veiculoId));

        veiculoService.validarPropriedade(veiculo, usuarioId);

        return manutencaoRepository.findByVeiculoIdOrderByDataRealizacaoDesc(veiculoId).stream()
                .map(this::paraDTO)
                .toList();
    }

    public List<ManutencaoRespostaDTO> listarPorUsuario(Long usuarioIdAutenticado, Long usuarioIdConsultado) {
        if (!usuarioIdAutenticado.equals(usuarioIdConsultado)) {
            throw new AcessoNegadoException();
        }

        return manutencaoRepository.findByVeiculoUsuarioIdOrderByDataRealizacaoDesc(usuarioIdConsultado).stream()
                .map(this::paraDTO)
                .toList();
    }

    /** O nome é opcional: sem nome fica vazio e a tela mostra o tipo. */
    private String texto(String valor) {
        return valor == null ? "" : valor.trim();
    }

    public ManutencaoRespostaDTO paraDTO(Manutencao m) {
        return new ManutencaoRespostaDTO(
                m.getId(),
                m.getVeiculo().getId(),
                m.getVeiculo().getNome(),
                m.getTipoManutencao().getId(),
                m.getTipoManutencao().getNome(),
                m.getNome(),
                m.getDataRealizacao(),
                m.getValor(),
                m.getQuilometragem(),
                m.getLocalRealizado(),
                m.getObservacoes()
        );
    }
}