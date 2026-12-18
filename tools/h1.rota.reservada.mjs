// Rota local experimental de INTEGRAÇÃO, não sandbox nem autorização de H1-A.
// A origem independente e anterior das âncoras deve ser verificada pelo sistema de custódia.
import { criarContextoPareado } from './h1.contexto.pareado.mjs';
import { indiceCandidato } from './h1.pareamento.mjs';
import { relatarEstratos } from './h1.relatorio.mjs';

// Vínculo apenas nesta instância do módulo/processo: não é autenticação ou custódia.
const resultadosConcluidos = new WeakMap();

export function relatarResultadoReservado(resultado) {
  const n = resultadosConcluidos.get(resultado);
  if (!n) throw new Error('Resultado não pertence a uma rota reservada concluída nesta instância.');
  return relatarEstratos(resultado, n);
}

export function criarRotaReservada({ ancora, parametros }) {
  if (!ancora || !parametros || !['calibracao', 'teste'].includes(parametros.partition) ||
      typeof ancora.plano !== 'string' || !/^[0-9a-f]{64}$/.test(ancora.plano) ||
      typeof ancora.selecao !== 'string' || !/^[0-9a-f]{64}$/.test(ancora.selecao) ||
      Object.hasOwn(parametros, 'registroHash') || Object.hasOwn(parametros, 'congelamentoHash')) {
    throw new RangeError('Conjunto reservado e âncoras separadas são obrigatórios.');
  }
  const { phase, partition } = parametros;
  const manifest = Buffer.from(parametros.manifestoBytes);
  const context = criarContextoPareado({ ...parametros, manifestoBytes: manifest,
    registroHash: ancora.plano, congelamentoHash: ancora.selecao });
  const registros = JSON.parse(manifest.toString('utf8')).executions
    .filter(e => e.phase === phase && e.partition === partition);
  const porPosicao = new Map(registros.map(r => [r.position, r]));
  if (porPosicao.size !== registros.length || registros.length !== context.total) throw new Error('Manifesto divergente.');
  const counts = Array.from({ length: 65 }, (_, i) => ({ candidato: Math.floor(i / 5), nivel: i % 5 + 1,
    aceitos: 0, erros: 0, ambiguos: 0, semModelo: 0, discordantes: 0,
    discordantesGerador: 0, discordantesConjunto: 0 }));
  const expectedClass = ['C0', ...Array(4).fill('C1'), ...Array(4).fill('C2'), ...Array(4).fill('C3')];
  let finalizado = false;
  function executar(position) {
    if (arguments.length !== 1) throw new RangeError('Forneça somente a posição.');
    if (finalizado) throw new Error('Rota já finalizada.');
    const record = porPosicao.get(position);
    if (!record) throw new RangeError('Posição ausente do manifesto.');
    const candidate = indiceCandidato(record);
    const count = counts[candidate * 5 + record.level - 1];
    if (!count) throw new Error('Estrato inválido.');
    const pair = context.gerar(position);
    // Diagnóstico usa apenas contexto validado e seus limiares congelados, sem aceitar resposta externa.
    const diagnostic = context.diagnosticar(position, pair);
    const prediction = diagnostic.catalogo.canonical;
    context.consumir(position, pair);
    if (prediction.status === 'IDENTIFIED') {
      count.aceitos++;
      if (prediction.mechanism !== expectedClass[candidate]) count.erros++;
    } else if (prediction.status === 'AMBIGUOUS') count.ambiguos++;
    else if (prediction.status === 'NO_COMPATIBLE_MODEL') count.semModelo++;
    else throw new Error('Predição inválida.');
    if (diagnostic.catalogo.discordant) count.discordantes++;
    if (diagnostic.gerador.discordant) count.discordantesGerador++;
    if (diagnostic.conjunto.discordant) count.discordantesConjunto++;
    // Nem verdade, observação nem previsão são devolvidas ao chamador por execução.
  }
  function finalizar() {
    if (finalizado) throw new Error('Rota já finalizada.');
    context.verificarCompleto();
    const n = partition === 'calibracao' ? 200 : 500;
    if (counts.some(s => s.aceitos + s.ambiguos + s.semModelo !== n)) throw new Error('Estrato incompleto.');
    const resultado = Object.freeze(counts.map(x => Object.freeze({ ...x })));
    resultadosConcluidos.set(resultado, n);
    finalizado = true;
    return resultado;
  }
  return Object.freeze({ executar, finalizar });
}
