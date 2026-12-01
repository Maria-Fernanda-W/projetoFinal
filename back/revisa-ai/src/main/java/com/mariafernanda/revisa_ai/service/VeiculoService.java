package com.mariafernanda.revisa_ai.service;

import com.mariafernanda.revisa_ai.dto.*;
import com.mariafernanda.revisa_ai.exception.*;
import com.mariafernanda.revisa_ai.model.*;
import com.mariafernanda.revisa_ai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class VeiculoService {

    /** Padrão antigo (ABC1234) e Mercosul (ABC1D23). */
    private static final Pattern FORMATO_PLACA = Pattern.compile("[A-Z]{3}[0-9][A-Z0-9][0-9]{2}");
    private static final DateTimeFormatter DATA_BR = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final VeiculoRepository veiculoRepository;
    private final UsuarioRepository usuarioRepository;
    private final HistoricoQuilometragemRepository historicoRepository;
    private final ManutencaoRepository manutencaoRepository;
    private final AgendaRepository agendaRepository;

    @Transactional
    public VeiculoRespostaDTO cadastrar(Long usuarioId, VeiculoCadastroDTO dto) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new UsuarioNaoEncontradoException(usuarioId));

        String placa = validarPlaca(usuarioId, dto.placa(), null);

        Veiculo veiculo = new Veiculo();
        veiculo.setUsuario(usuario);
        preencher(veiculo, dto.nome(), placa, dto.marca(), dto.modelo(), dto.ano());
        Veiculo salvo = veiculoRepository.save(veiculo);

        registrarQuilometragem(salvo, dto.quilometragemInicial());

        return paraDTO(salvo);
    }

    @Transactional
    public VeiculoRespostaDTO alterar(Long usuarioId, Long id, VeiculoAlteracaoDTO dto) {
        Veiculo veiculo = buscarDoUsuario(usuarioId, id);

        String placa = validarPlaca(usuarioId, dto.placa(), id);

        preencher(veiculo, dto.nome(), placa, dto.marca(), dto.modelo(), dto.ano());
        return paraDTO(veiculoRepository.save(veiculo));
    }

    /** Remove o veículo junto com a agenda, as manutenções e o histórico de quilometragem dele. */
    @Transactional
    public void deletar(Long usuarioId, Long id) {
        Veiculo veiculo = buscarDoUsuario(usuarioId, id);

        // A ordem importa: a agenda referencia manutenções, e todos referenciam o veículo.
        agendaRepository.deleteAll(agendaRepository.findByVeiculoId(id));
        agendaRepository.flush();
        manutencaoRepository.deleteAll(manutencaoRepository.findByVeiculoIdOrderByDataRealizacaoDesc(id));
        manutencaoRepository.flush();
        historicoRepository.deleteAll(historicoRepository.findByVeiculoIdOrderByDataRegistroDesc(id));
        historicoRepository.flush();
        veiculoRepository.delete(veiculo);
    }

    public List<VeiculoRespostaDTO> listarPorUsuario(Long usuarioIdAutenticado, Long usuarioIdConsultado) {
        if (!usuarioIdAutenticado.equals(usuarioIdConsultado)) {
            throw new AcessoNegadoException();
        }
        // Último registro de quilometragem de cada veículo, com uma única consulta.
        Map<Long, HistoricoQuilometragem> ultimos = new HashMap<>();
        for (HistoricoQuilometragem h
                : historicoRepository.findByVeiculoUsuarioIdOrderByDataRegistroDesc(usuarioIdConsultado)) {
            ultimos.putIfAbsent(h.getVeiculo().getId(), h);
        }

        return veiculoRepository.findByUsuarioId(usuarioIdConsultado).stream()
                .map(v -> paraDTO(v, Optional.ofNullable(ultimos.get(v.getId()))))
                .toList();
    }

    /** RF08: atualização da quilometragem informada pelo usuário. */
    @Transactional
    public VeiculoRespostaDTO atualizarQuilometragem(Long usuarioId, Long id, Integer quilometragem) {
        Veiculo veiculo = buscarDoUsuario(usuarioId, id);

        int atual = historicoRepository.findTopByVeiculoIdOrderByDataRegistroDesc(id)
                .map(HistoricoQuilometragem::getQuilometragem)
                .orElse(0);
        if (quilometragem < atual) {
            throw new QuilometragemInvalidaException(quilometragem, atual);
        }

        registrarQuilometragem(veiculo, quilometragem);
        return paraDTO(veiculo);
    }

    /** Corrige o último registro de quilometragem. Se ele veio de uma manutenção, ela é corrigida junto. */
    @Transactional
    public VeiculoRespostaDTO corrigirQuilometragem(Long usuarioId, Long id, Long registroId, Integer quilometragem) {
        Veiculo veiculo = buscarDoUsuario(usuarioId, id);
        List<HistoricoQuilometragem> historico = historicoRepository.findByVeiculoIdOrderByDataRegistroDesc(id);
        HistoricoQuilometragem ultimo = ultimoRegistro(historico, registroId);

        if (historico.size() > 1 && quilometragem < historico.get(1).getQuilometragem()) {
            throw new QuilometragemInvalidaException(quilometragem, historico.get(1).getQuilometragem());
        }

        manutencaoDoRegistro(historico, 0).ifPresent(manutencao -> {
            manutencao.setQuilometragem(quilometragem);
            manutencaoRepository.save(manutencao);
            ultimo.setManutencaoId(manutencao.getId());
        });
        ultimo.setQuilometragem(quilometragem);
        historicoRepository.save(ultimo);
        return paraDTO(veiculo);
    }

    /** Exclui o último registro. O primeiro (quilometragem inicial) não pode ser excluído. */
    @Transactional
    public void excluirQuilometragem(Long usuarioId, Long id, Long registroId) {
        buscarDoUsuario(usuarioId, id);
        List<HistoricoQuilometragem> historico = historicoRepository.findByVeiculoIdOrderByDataRegistroDesc(id);
        HistoricoQuilometragem ultimo = ultimoRegistro(historico, registroId);

        if (historico.size() == 1) {
            throw new OperacaoNaoPermitidaException(
                    "A quilometragem inicial do veículo não pode ser excluída, apenas corrigida.");
        }

        manutencaoDoRegistro(historico, 0).ifPresent(manutencao -> {
            manutencao.setQuilometragem(null);
            manutencaoRepository.save(manutencao);
        });
        historicoRepository.delete(ultimo);
    }

    /** RF14: histórico de quilometragem, do registro mais recente para o mais antigo. */
    public List<QuilometragemRespostaDTO> listarQuilometragem(Long usuarioId, Long id) {
        buscarDoUsuario(usuarioId, id);
        List<HistoricoQuilometragem> historico = historicoRepository.findByVeiculoIdOrderByDataRegistroDesc(id);
        List<QuilometragemRespostaDTO> resposta = new ArrayList<>();
        for (int i = 0; i < historico.size(); i++) {
            HistoricoQuilometragem h = historico.get(i);
            // Só o último registro pode ser alterado, então só ele precisa informar a manutenção.
            Optional<Manutencao> manutencao = i == 0 ? manutencaoDoRegistro(historico, i) : Optional.empty();
            resposta.add(new QuilometragemRespostaDTO(h.getId(), h.getQuilometragem(), h.getDataRegistro(),
                    manutencao.map(Manutencao::getId).orElse(null),
                    manutencao.map(this::descrever).orElse(null)));
        }
        return resposta;
    }

    public void validarPropriedade(Veiculo veiculo, Long usuarioId) {
        if (!veiculo.getUsuario().getId().equals(usuarioId)) {
            throw new AcessoNegadoException();
        }
    }

    private Veiculo buscarDoUsuario(Long usuarioId, Long id) {
        Veiculo veiculo = veiculoRepository.findById(id)
                .orElseThrow(() -> new VeiculoNaoEncontradoException(id));
        validarPropriedade(veiculo, usuarioId);
        return veiculo;
    }

    private void preencher(Veiculo veiculo, String nome, String placa, String marca, String modelo, Integer ano) {
        veiculo.setNome(nome.trim());
        veiculo.setPlaca(placa);
        veiculo.setMarca(marca.trim());
        veiculo.setModelo(modelo.trim());
        veiculo.setAno(ano);
    }

    /** Confere o formato e se o próprio usuário já usa a placa em outro veículo. Retorna sem hífen. */
    private String validarPlaca(Long usuarioId, String informada, Long veiculoId) {
        String placa = normalizarPlaca(informada);
        if (!FORMATO_PLACA.matcher(placa).matches()) {
            throw new PlacaInvalidaException();
        }
        boolean repetida = veiculoRepository.findByUsuarioId(usuarioId).stream()
                .anyMatch(v -> !v.getId().equals(veiculoId) && normalizarPlaca(v.getPlaca()).equals(placa));
        if (repetida) {
            throw new PlacaJaCadastradaException(placa);
        }
        return placa;
    }

    private String normalizarPlaca(String placa) {
        return placa.trim().toUpperCase().replace("-", "").replace(" ", "");
    }

    private HistoricoQuilometragem ultimoRegistro(List<HistoricoQuilometragem> historico, Long registroId) {
        if (historico.isEmpty() || !historico.get(0).getId().equals(registroId)) {
            throw new OperacaoNaoPermitidaException(
                    "Só o último registro de quilometragem pode ser alterado ou excluído.");
        }
        return historico.get(0);
    }

    /**
     * Manutenção que gerou o registro. Registros antigos não guardavam essa ligação: nesse caso procura uma
     * manutenção do veículo com a mesma quilometragem (a quilometragem inicial nunca vem de manutenção).
     */
    private Optional<Manutencao> manutencaoDoRegistro(List<HistoricoQuilometragem> historico, int posicao) {
        HistoricoQuilometragem registro = historico.get(posicao);
        if (registro.getManutencaoId() != null) {
            return manutencaoRepository.findById(registro.getManutencaoId());
        }
        if (posicao == historico.size() - 1) {
            return Optional.empty();
        }
        return manutencaoRepository.findByVeiculoIdOrderByDataRealizacaoDesc(registro.getVeiculo().getId()).stream()
                .filter(m -> registro.getQuilometragem().equals(m.getQuilometragem()))
                .findFirst();
    }

    private String descrever(Manutencao m) {
        String nome = m.getNome().isBlank() ? m.getTipoManutencao().getNome() : m.getNome();
        return nome + " (" + m.getDataRealizacao().format(DATA_BR) + ")";
    }

    private void registrarQuilometragem(Veiculo veiculo, Integer quilometragem) {
        HistoricoQuilometragem historico = new HistoricoQuilometragem();
        historico.setVeiculo(veiculo);
        historico.setQuilometragem(quilometragem);
        historico.setDataRegistro(LocalDateTime.now());
        historicoRepository.save(historico);
    }

    private VeiculoRespostaDTO paraDTO(Veiculo v) {
        return paraDTO(v, historicoRepository.findTopByVeiculoIdOrderByDataRegistroDesc(v.getId()));
    }

    private VeiculoRespostaDTO paraDTO(Veiculo v, Optional<HistoricoQuilometragem> ultimo) {
        return new VeiculoRespostaDTO(v.getId(), v.getNome(), v.getPlaca(), v.getMarca(), v.getModelo(), v.getAno(),
                ultimo.map(HistoricoQuilometragem::getQuilometragem).orElse(0),
                ultimo.map(HistoricoQuilometragem::getDataRegistro).orElse(null));
    }
}
