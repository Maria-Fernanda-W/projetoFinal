package com.mariafernanda.revisa_ai.service;

import com.mariafernanda.revisa_ai.dto.*;
import com.mariafernanda.revisa_ai.exception.*;
import com.mariafernanda.revisa_ai.model.*;
import com.mariafernanda.revisa_ai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VeiculoService {

    private final VeiculoRepository veiculoRepository;
    private final UsuarioRepository usuarioRepository;
    private final HistoricoQuilometragemRepository historicoRepository;
    private final ManutencaoRepository manutencaoRepository;
    private final AgendaRepository agendaRepository;

    @Transactional
    public VeiculoRespostaDTO cadastrar(Long usuarioId, VeiculoCadastroDTO dto) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new UsuarioNaoEncontradoException(usuarioId));

        String placa = normalizarPlaca(dto.placa());
        if (veiculoRepository.findByPlaca(placa).isPresent()) {
            throw new PlacaJaCadastradaException(placa);
        }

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

        String placa = normalizarPlaca(dto.placa());
        veiculoRepository.findByPlaca(placa)
                .filter(outro -> !outro.getId().equals(id))
                .ifPresent(outro -> {
                    throw new PlacaJaCadastradaException(placa);
                });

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
        return veiculoRepository.findByUsuarioId(usuarioIdConsultado).stream()
                .map(this::paraDTO)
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

    /** RF14: histórico de quilometragem, do registro mais recente para o mais antigo. */
    public List<QuilometragemRespostaDTO> listarQuilometragem(Long usuarioId, Long id) {
        buscarDoUsuario(usuarioId, id);
        return historicoRepository.findByVeiculoIdOrderByDataRegistroDesc(id).stream()
                .map(h -> new QuilometragemRespostaDTO(h.getId(), h.getQuilometragem(), h.getDataRegistro()))
                .toList();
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

    private String normalizarPlaca(String placa) {
        return placa.trim().toUpperCase();
    }

    private void registrarQuilometragem(Veiculo veiculo, Integer quilometragem) {
        HistoricoQuilometragem historico = new HistoricoQuilometragem();
        historico.setVeiculo(veiculo);
        historico.setQuilometragem(quilometragem);
        historico.setDataRegistro(LocalDateTime.now());
        historicoRepository.save(historico);
    }

    private VeiculoRespostaDTO paraDTO(Veiculo v) {
        var ultimo = historicoRepository.findTopByVeiculoIdOrderByDataRegistroDesc(v.getId());
        return new VeiculoRespostaDTO(v.getId(), v.getNome(), v.getPlaca(), v.getMarca(), v.getModelo(), v.getAno(),
                ultimo.map(HistoricoQuilometragem::getQuilometragem).orElse(0),
                ultimo.map(HistoricoQuilometragem::getDataRegistro).orElse(null));
    }
}
