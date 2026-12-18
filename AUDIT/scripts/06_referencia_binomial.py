"""Referência para testes: inversão binomial com Decimal, sem dependências externas.

Valores são exemplos numéricos, não resultados de H1. Executar: python3 este_arquivo.
"""
from decimal import Decimal, getcontext
from math import comb

getcontext().prec = 60
alpha = Decimal(1) / Decimal(2600)


def tail(n, k, p, lower):
    indices = range(0, k + 1) if lower else range(k, n + 1)
    return sum(Decimal(comb(n, i)) * p**i * (1-p)**(n-i) for i in indices)


def bound(n, k, upper):
    if not upper and k == 0:
        return Decimal(0)
    if upper and k == n:
        return Decimal(1)
    lo, hi = Decimal(0), Decimal(1)
    for _ in range(180):
        m = (lo + hi) / 2
        value = tail(n, k, m, upper)
        if (value > alpha) if upper else (value < alpha):
            lo = m
        else:
            hi = m
    return hi if upper else lo


for n, k in [(200, 0), (200, 1), (200, 100), (200, 199), (200, 200), (500, 0), (500, 1), (500, 250), (500, 499), (500, 500)]:
    print(n, k, format(bound(n, k, False), '.16g'), format(bound(n, k, True), '.16g'))
