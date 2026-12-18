"""Referência independente de teste para as primeiras posições do manifesto fictício.

Não usa módulo do projeto, não cria chave experimental e não grava arquivos.
"""
import hashlib
import hmac
import json

key = bytes([0x42] * 32)
protocol = 'h1-sementes-hmac-sha256-v1'
candidates = [('C0', 0)] + [(c, k) for c in ('C1', 'C2', 'C3') for k in (0.25, 0.5, 0.75, 1)]
items = [(c, k, level) for c, k in candidates for level in range(1, 6) for _ in range(100)]
counter = 0
buffer = b''


def word32():
    global counter, buffer
    if not buffer:
        fields = [protocol, 'alocacao', 'A', 'desenvolvimento', counter]
        payload = json.dumps(fields, separators=(',', ':')).encode('utf-8')
        counter += 1
        buffer = hmac.new(key, payload, hashlib.sha256).digest()
    result = int.from_bytes(buffer[:4], 'big')
    buffer = buffer[4:]
    return result


for index in range(len(items) - 1, 0, -1):
    size = index + 1
    limit = (2**32 // size) * size
    while True:
        word = word32()
        if word < limit:
            break
    other = word % size
    items[index], items[other] = items[other], items[index]

print(json.dumps(items[:12]))
