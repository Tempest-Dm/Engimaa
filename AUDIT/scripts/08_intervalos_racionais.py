"""Diagnóstico exato para a desigualdade H1 com bisseção racional diádica.

Entrada JSON via stdin: {"n":200|500,"bits":1..128,"estratos":[65 contagens]}.
A resolução é orçamento computacional informado pelo chamador, NÃO tolerância científica.
Saída fornece intervalo racional de D e sinal somente quando demonstrado nesse intervalo.
Não integra execução H1; nenhuma avaliação real está autorizada por este script.
"""
import json
import sys
from functools import lru_cache


def comparar_cauda(n, k, a, b, inferior):
    """Sinal de P(X<=k ou X>=k)-1/2600, usando somente inteiros."""
    if not (0 < a < b):
        raise ValueError('Ponto deve estar dentro de (0,1).')
    q = b - a
    termo = q ** n
    soma = 0
    for i in range(n + 1):
        if (i <= k) if inferior else (i >= k):
            soma += termo
        if i < n:
            numerator = termo * (n - i) * a
            divisor = (i + 1) * q
            termo, resto = divmod(numerator, divisor)
            if resto:
                raise ArithmeticError('Recorrência binomial não exata.')
    delta = 2600 * soma - b ** n
    return (delta > 0) - (delta < 0)


def limites(k, n, bits, superior):
    if type(k) is not int or type(n) is not int or type(bits) is not int or not (1 <= n <= 500 and 0 <= k <= n and 1 <= bits <= 128):
        raise ValueError('Parâmetros inválidos.')
    den = 1 << bits
    if not superior and k == 0:
        return 0, 0
    if superior and k == n:
        return den, den
    lo, hi = 0, den
    while hi - lo > 1:
        mid = (lo + hi) // 2
        sign = comparar_cauda(n, k, mid, den, superior)
        if sign == 0:
            return mid, mid
        # A cauda inferior decresce e a superior cresce em p.
        if (sign > 0) if superior else (sign < 0):
            lo = mid
        else:
            hi = mid
    return lo, hi


def verificar(data):
    n, bits, strata = data.get('n'), data.get('bits'), data.get('estratos')
    if type(n) is not int or n not in (200, 500) or type(bits) is not int or not 1 <= bits <= 128 or not isinstance(strata, list) or len(strata) != 65:
        raise ValueError('Entrada inválida.')
    seen, values = set(), []
    for s in strata:
        if not isinstance(s, dict):
            raise ValueError('Estrato inválido.')
        j, level, a, e = (s.get(x) for x in ('candidato', 'nivel', 'aceitos', 'erros'))
        if any(type(x) is not int for x in (j, level, a, e)) or not (0 <= j <= 12 and 1 <= level <= 5 and 0 <= e <= a <= n):
            raise ValueError('Contagens inválidas.')
        if (j, level) in seen:
            raise ValueError('Estrato duplicado.')
        seen.add((j, level)); values.append((a, e))
    den = 1 << bits
    @lru_cache(maxsize=None)
    def cached(k, upper):
        return limites(k, n, bits, upper)
    lower_pairs = [cached(a, False) for a, _ in values]
    upper_pairs = [cached(e, True) for _, e in values]
    lower_min = sum(lo for lo, _ in lower_pairs)
    lower_max = sum(hi for _, hi in lower_pairs)
    upper_min = sum(lo for lo, _ in upper_pairs)
    upper_max = sum(hi for _, hi in upper_pairs)
    dmin = 20 * upper_min - lower_max
    dmax = 20 * upper_max - lower_min
    if all(a == 0 for a, _ in values):
        sinal = 'COBERTURA_ZERO_EXATA'
    elif lower_min > 0 and dmax <= 0:
        sinal = 'NAO_POSITIVO_COM_COBERTURA_POSITIVA'
    elif dmin > 0:
        sinal = 'POSITIVO'
    else:
        sinal = 'INCONCLUSIVO'
    return {'sinal': sinal, 'd_min_numerador': str(dmin), 'd_max_numerador': str(dmax),
            'denominador': str(65 * den), 'bits': bits}


if __name__ == '__main__':
    print(json.dumps(verificar(json.load(sys.stdin)), ensure_ascii=False))
