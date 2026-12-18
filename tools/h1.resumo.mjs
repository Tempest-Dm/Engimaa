// Resumo público reutilizável para desenvolvimento. Não seleciona limiares.
import { identify } from '../core/h1.identificador.mjs';

export function resumirObservacao({ observations, samplingTimes, publicCatalog }) {
  const result = identify({ observations, samplingTimes, publicCatalog,
    calibration: { tauFit: Number.MAX_VALUE, tauMargin: 0 } });
  // Em empate a classe é apenas ordenação interna; nenhuma margem não negativa a aceita.
  return { melhor: result.bestResidual, margem: result.margin, classe: Object.keys(result.residuals)[0] };
}
