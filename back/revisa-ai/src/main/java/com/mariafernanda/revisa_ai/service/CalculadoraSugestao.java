package com.mariafernanda.revisa_ai.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

/**
 * Regra de cálculo da próxima manutenção (RF09): última realização + periodicidade.
 * Classe sem dependências do Spring para poder ser testada isoladamente.
 */
public final class CalculadoraSugestao {

    /** Usado somente para comparar prazos em dias com prazos em quilômetros na ordenação. */
    private static final int KM_POR_DIA = 35;

    /** A sugestão só aparece quando está atrasada ou perto: até 15 dias ou até 1.000 km do vencimento. */
    private static final int DIAS_DE_AVISO = 15;
    private static final int KM_DE_AVISO = 1000;

    private CalculadoraSugestao() {
    }

    public record Previsao(
            LocalDate dataPrevista,
            Integer quilometragemPrevista,
            Long diasRestantes,
            Integer quilometrosRestantes,
            boolean atrasada,
            long urgencia
    ) {
        public boolean deveAparecer() {
            return atrasada
                    || (diasRestantes != null && diasRestantes <= DIAS_DE_AVISO)
                    || (quilometrosRestantes != null && quilometrosRestantes <= KM_DE_AVISO);
        }
    }

    public static Optional<Previsao> calcular(LocalDate ultimaData, Integer ultimaQuilometragem,
                                              Integer periodicidadeMeses, Integer periodicidadeKm,
                                              int quilometragemAtual, LocalDate hoje) {
        LocalDate dataPrevista = periodicidadeMeses == null ? null : ultimaData.plusMonths(periodicidadeMeses);
        Integer kmPrevista = periodicidadeKm == null || ultimaQuilometragem == null
                ? null : ultimaQuilometragem + periodicidadeKm;

        if (dataPrevista == null && kmPrevista == null) {
            return Optional.empty();
        }

        Long dias = dataPrevista == null ? null : ChronoUnit.DAYS.between(hoje, dataPrevista);
        Integer km = kmPrevista == null ? null : kmPrevista - quilometragemAtual;
        boolean atrasada = (dias != null && dias < 0) || (km != null && km <= 0);

        long urgencia = Long.MAX_VALUE;
        if (dias != null) {
            urgencia = dias;
        }
        if (km != null) {
            urgencia = Math.min(urgencia, km / KM_POR_DIA);
        }
        if (atrasada) {
            urgencia = Math.min(urgencia, -1);
        }

        return Optional.of(new Previsao(dataPrevista, kmPrevista, dias, km, atrasada, urgencia));
    }
}
