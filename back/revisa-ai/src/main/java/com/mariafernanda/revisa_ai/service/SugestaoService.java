package com.mariafernanda.revisa_ai.service;

import com.mariafernanda.revisa_ai.dto.SugestaoRespostaDTO;
import com.mariafernanda.revisa_ai.model.*;
import com.mariafernanda.revisa_ai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class SugestaoService {

    private final ManutencaoRepository manutencaoRepository;
    private final TipoManutencaoRepository tipoRepository;
    private final AgendaRepository agendaRepository;
    private final HistoricoQuilometragemRepository historicoRepository;

    private record Chave(Long veiculoId, Long tipoId) {}

    private record Sugestao(SugestaoRespostaDTO dto, long urgencia) {}

    @Transactional(readOnly = true)
    public List<SugestaoRespostaDTO> listar(Long usuarioId) {
        // Quem personalizou um tipo padrão passa a usar a periodicidade da própria cópia.
        Map<Long, TipoManutencao> copias = new HashMap<>();
        for (TipoManutencao tipo : tipoRepository.findDisponiveisParaUsuario(usuarioId)) {
            if (tipo.getOrigemPadraoId() != null) {
                copias.put(tipo.getOrigemPadraoId(), tipo);
            }
        }

        // Itens já planejados na agenda não voltam a ser sugeridos.
        Set<Chave> agendados = new HashSet<>();
        for (Agenda agenda : agendaRepository.findByVeiculoUsuarioIdAndStatus(usuarioId, StatusAgenda.PENDENTE)) {
            TipoManutencao tipo = tipoEfetivo(agenda.getTipoManutencao(), copias);
            agendados.add(new Chave(agenda.getVeiculo().getId(), tipo.getId()));
        }

        // Quilometragem atual de cada veículo, com uma única consulta (o primeiro registro é o mais recente).
        Map<Long, Integer> kmAtuais = new HashMap<>();
        for (HistoricoQuilometragem h : historicoRepository.findByVeiculoUsuarioIdOrderByDataRegistroDesc(usuarioId)) {
            kmAtuais.putIfAbsent(h.getVeiculo().getId(), h.getQuilometragem());
        }

        Set<Chave> analisados = new HashSet<>();
        List<Sugestao> sugestoes = new ArrayList<>();
        LocalDate hoje = LocalDate.now();

        // A lista vem da mais recente para a mais antiga: a primeira de cada veículo/tipo é a última realizada.
        for (Manutencao m : manutencaoRepository.findByVeiculoUsuarioIdOrderByDataRealizacaoDesc(usuarioId)) {
            TipoManutencao tipo = tipoEfetivo(m.getTipoManutencao(), copias);
            Veiculo veiculo = m.getVeiculo();
            Chave chave = new Chave(veiculo.getId(), tipo.getId());
            if (!analisados.add(chave) || agendados.contains(chave)) {
                continue;
            }

            int kmAtual = kmAtuais.getOrDefault(veiculo.getId(), 0);

            CalculadoraSugestao.calcular(m.getDataRealizacao(), m.getQuilometragem(),
                            tipo.getPeriodicidadeMeses(), tipo.getPeriodicidadeKm(), kmAtual, hoje)
                    .filter(CalculadoraSugestao.Previsao::deveAparecer)
                    .ifPresent(p -> sugestoes.add(new Sugestao(new SugestaoRespostaDTO(
                            veiculo.getId(), veiculo.getNome(), tipo.getId(), tipo.getNome(),
                            m.getDataRealizacao(), p.dataPrevista(), p.quilometragemPrevista(),
                            p.diasRestantes(), p.quilometrosRestantes(), p.atrasada()), p.urgencia())));
        }

        return sugestoes.stream()
                .sorted(Comparator.comparingLong(Sugestao::urgencia))
                .map(Sugestao::dto)
                .toList();
    }

    private TipoManutencao tipoEfetivo(TipoManutencao tipo, Map<Long, TipoManutencao> copias) {
        return copias.getOrDefault(tipo.getId(), tipo);
    }
}
