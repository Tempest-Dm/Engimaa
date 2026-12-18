"""Sequência racional da SPEC §13.14; não integra nem autoriza execução de H1.

Entrada JSON por stdin: {"n":200|500,"estratos":[65 contagens]}.
Limite cumulativo de 15 minutos; sequências e estados não são limiares científicos.
"""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

BITS = (8, 16, 32, 64)
LIMITE_SEGUNDOS = 15 * 60
SCRIPT = Path(__file__).resolve().with_name('08_intervalos_racionais.py')
ESTADOS = {'NAO_POSITIVO_COM_COBERTURA_POSITIVA', 'POSITIVO', 'COBERTURA_ZERO_EXATA', 'INCONCLUSIVO'}


def entrada_publica(dados):
    if not isinstance(dados, dict):
        raise ValueError('Entrada inválida.')
    n, estratos = dados.get('n'), dados.get('estratos')
    if type(n) is not int or n not in (200, 500) or not isinstance(estratos, list) or len(estratos) != 65:
        raise ValueError('Exigem-se 65 estratos e n=200 ou n=500.')
    seen, result = set(), []
    for s in estratos:
        if not isinstance(s, dict):
            raise ValueError('Estrato inválido.')
        j, level, a, e = (s.get(k) for k in ('candidato', 'nivel', 'aceitos', 'erros'))
        if any(type(x) is not int for x in (j, level, a, e)) or not (0 <= j <= 12 and 1 <= level <= 5 and 0 <= e <= a <= n):
            raise ValueError('Contagem inválida.')
        if (j, level) in seen:
            raise ValueError('Estrato duplicado.')
        seen.add((j, level))
        result.append({'candidato': j, 'nivel': level, 'aceitos': a, 'erros': e})
    return {'n': n, 'estratos': result}


def verificar_resultado(result, bits, public):
    if not isinstance(result, dict) or result.get('sinal') not in ESTADOS or type(result.get('bits')) is not int or result['bits'] != bits:
        raise ValueError('Resposta racional inválida.')
    names = ('d_min_numerador', 'd_max_numerador', 'denominador')
    if any(not isinstance(result.get(k), str) for k in names):
        raise ValueError('Cotas racionais inválidas.')
    lo, hi, den = (int(result[k]) for k in names)
    if den != 65 * (1 << bits) or lo > hi:
        raise ValueError('Cotas racionais inconsistentes.')
    state = result['sinal']
    if ((state == 'POSITIVO' and lo <= 0) or
        (state == 'NAO_POSITIVO_COM_COBERTURA_POSITIVA' and hi > 0) or
        (state == 'COBERTURA_ZERO_EXATA' and any(s['aceitos'] for s in public['estratos']))):
        raise ValueError('Sinal não corresponde às cotas.')
    return {k: result[k] for k in ('sinal', 'd_min_numerador', 'd_max_numerador', 'denominador', 'bits')}


def verificar(dados, *, _run=subprocess.run, _clock=time.monotonic):
    started = _clock()
    public = entrada_publica(dados)
    deadline = started + LIMITE_SEGUNDOS
    tentativas = []
    for bits in BITS:
        remaining = deadline - _clock()
        if remaining <= 0:
            return {'status': 'INCONCLUSIVO', 'motivo': 'TEMPO_ESGOTADO', 'tentativas': tentativas}
        try:
            process = _run([sys.executable, '-I', str(SCRIPT)], input=json.dumps({**public, 'bits': bits}),
                           text=True, encoding='utf-8', capture_output=True, timeout=remaining, check=False,
                           env={'PATH': os.defpath, 'LANG': 'C.UTF-8'})
        except subprocess.TimeoutExpired:
            return {'status': 'INCONCLUSIVO', 'motivo': 'TEMPO_ESGOTADO', 'tentativas': tentativas}
        except OSError:
            return {'status': 'FALHA_EXECUCAO', 'tentativas': tentativas}
        if _clock() >= deadline:
            return {'status': 'INCONCLUSIVO', 'motivo': 'TEMPO_ESGOTADO', 'tentativas': tentativas}
        if process.returncode != 0:
            return {'status': 'FALHA_EXECUCAO', 'tentativas': tentativas}
        try:
            result = verificar_resultado(json.loads(process.stdout), bits, public)
        except (ValueError, TypeError, KeyError):
            return {'status': 'FALHA_EXECUCAO', 'tentativas': tentativas}
        tentativas.append(result)
        if result['sinal'] != 'INCONCLUSIVO':
            return {'status': result['sinal'], 'tentativas': tentativas}
    return {'status': 'INCONCLUSIVO', 'motivo': 'PRECISAO_ESGOTADA', 'tentativas': tentativas}


if __name__ == '__main__':
    try:
        print(json.dumps(verificar(json.load(sys.stdin)), ensure_ascii=False))
    except (ValueError, TypeError):
        print(json.dumps({'status': 'ENTRADA_INVALIDA'}))
        sys.exit(1)
