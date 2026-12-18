"""Diagnóstico independente de agregação de Clopper–Pearson com Decimal.

Entrada JSON via stdin: {"n":200|500,"estratos":[{"candidato":0..12,"nivel":1..5,
"aceitos":0..n,"erros":0..aceitos}, ...]} — exatamente 65 estratos.
Saída: aproximações em precisões 50 e 80, sem decisão automática ou intervalo validado.
Não use com dados reais antes de resolver custódia, fluxo e autorização de execução.
"""
import json
import sys
from decimal import Decimal, localcontext
from functools import lru_cache


def validar(input_data):
    n = input_data.get('n')
    strata = input_data.get('estratos')
    if type(n) is not int or n not in (200, 500) or not isinstance(strata, list) or len(strata) != 65:
        raise ValueError('Exigem-se 65 estratos e n=200 ou n=500.')
    seen = set()
    counts = []
    for s in strata:
        if not isinstance(s, dict):
            raise ValueError('Estrato inválido.')
        j, level, a, e = (s.get(k) for k in ('candidato', 'nivel', 'aceitos', 'erros'))
        if any(type(x) is not int for x in (j, level, a, e)) or not (0 <= j <= 12 and 1 <= level <= 5 and 0 <= e <= a <= n):
            raise ValueError('Contagem inválida.')
        if (j, level) in seen:
            raise ValueError('Estrato duplicado.')
        seen.add((j, level))
        counts.append((a, e))
    return n, counts


def calcular(input_data, precision):
    n, counts = validar(input_data)
    with localcontext() as ctx:
        ctx.prec = precision
        alpha = Decimal(1) / Decimal(2600)

        def prob(n, k, p, lower):
            if not p:
                return Decimal(1) if lower else Decimal(0)
            if p == 1:
                return Decimal(0) if lower else Decimal(1)
            term = (1 - p) ** n
            total = Decimal(0)
            ratio = p / (1 - p)
            for i in range(n + 1):
                if (i <= k) if lower else (i >= k):
                    total += term
                if i < n:
                    term *= Decimal(n - i) / Decimal(i + 1) * ratio
            return total

        @lru_cache(maxsize=None)
        def bound(k, upper):
            if not upper and k == 0:
                return Decimal(0)
            if upper and k == n:
                return Decimal(1)
            lo, hi = Decimal(0), Decimal(1)
            for _ in range(precision * 4):
                mid = (lo + hi) / 2
                value = prob(n, k, mid, upper)
                if (value > alpha) if upper else (value < alpha):
                    lo = mid
                else:
                    hi = mid
            return (hi + lo) / 2

        lower = sum((bound(a, False) for a, _ in counts), Decimal(0)) / Decimal(65)
        upper = sum((bound(e, True) for _, e in counts), Decimal(0)) / Decimal(65)
        risk = upper / lower if lower else None
        return {'precision': precision, 'lower': str(lower), 'upper': str(upper),
                'ratio': None if risk is None else str(risk),
                'ratio_minus_0_05': None if risk is None else str(risk - Decimal('0.05'))}


def main():
    data = json.load(sys.stdin)
    print(json.dumps({'diagnostico': [calcular(data, 50), calcular(data, 80)],
                      'aviso': 'aproximações decimais; não são aritmética intervalar nem decisão automática'}, ensure_ascii=False))


if __name__ == '__main__':
    main()
