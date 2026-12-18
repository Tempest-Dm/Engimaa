// Diagnóstico pareado: não altera as decisões, não calcula inferência nem reabre a busca.
// O chamador deve garantir identidade das intensidades e estado inicial dos catálogos.
import { identify } from './h1.identificador.mjs';

export function compararCatalogos({ observations, samplingTimes, calibration, canonical, refined }) {
  if (!canonical || !refined || !Array.isArray(canonical.candidates) || !Array.isArray(refined.candidates) ||
      canonical.candidates.length !== refined.candidates.length ||
      canonical.candidates.some((c, i) => c.mechanism !== refined.candidates[i]?.mechanism)) {
    throw new RangeError('Catálogos devem ter as mesmas classes na mesma ordem.');
  }
  // Escala canônica é usada nas duas chamadas; a escala refinada não entra na comparação.
  const base = { observations, samplingTimes, calibration };
  const first = identify({ ...base, publicCatalog: canonical });
  const second = identify({ ...base, publicCatalog: { referenceScale: canonical.referenceScale,
    candidates: refined.candidates } });
  const annotate = result => ({ ...result,
    fitDistance: result.bestResidual - calibration.tauFit,
    marginDistance: result.margin - calibration.tauMargin });
  const a = annotate(first);
  const b = annotate(second);
  const deltaResiduals = Object.fromEntries(['C0', 'C1', 'C2', 'C3'].map(c => [c, b.residuals[c] - a.residuals[c]]));
  return { canonical: a, refined: b, deltaResiduals,
    deltaBestResidual: b.bestResidual - a.bestResidual, deltaMargin: b.margin - a.margin,
    discordant: a.status !== b.status ||
      (a.status === 'IDENTIFIED' && b.status === 'IDENTIFIED' && a.mechanism !== b.mechanism) };
}

// Diagnósticos pareados; o chamador deve produzir y_h e y_h/2 com o MESMO ruído
// padronizado e escala canônica. Esta função não valida a origem desse pareamento.
export function compararGeradorECatalogo({ observations, refinedObservations, samplingTimes, calibration, canonical, refined }) {
  const catalogo = compararCatalogos({ observations, samplingTimes, calibration, canonical, refined });
  const gerador = compararCatalogos({ observations: refinedObservations, samplingTimes, calibration,
    canonical, refined: canonical });
  const bothRefined = compararCatalogos({ observations: refinedObservations, samplingTimes, calibration,
    canonical, refined });
  const initial = catalogo.canonical;
  const generator = gerador.canonical;
  const joint = bothRefined.refined;
  const differs = (a, b) => a.status !== b.status ||
    (a.status === 'IDENTIFIED' && b.status === 'IDENTIFIED' && a.mechanism !== b.mechanism);
  return { catalogo, gerador: { canonical: initial, refined: generator, discordant: differs(initial, generator) },
    conjunto: { canonical: initial, refined: joint, discordant: differs(initial, joint) } };
}
