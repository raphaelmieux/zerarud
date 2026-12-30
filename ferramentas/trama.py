#!/usr/bin/env python3
"""Gera img/pecas/sarja.webp: trama de sarja 2x2, repetível, transparente (serve para a camisa branca e a caqui)."""
import os
import numpy as np
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N, C = 256, 4                                   # pixels do quadro e largura de cada fio
r = np.random.default_rng(8); n = N // C
y, x = np.mgrid[0:N, 0:N]; i, j = x // C, y // C
urdume = (i + j) % 4 < 2                        # o fio vertical passa por cima
perfil = lambda p: 1 - ((p % C + .5) / C * 2 - 1) ** 2
fio_v, fio_h = r.normal(0, .07, n)[i], r.normal(0, .07, n)[j]
v = np.where(urdume, perfil(x) * .75 + fio_v + .12, perfil(y) * .75 + fio_h - .22) + r.normal(0, .05, (N, N))
v = np.clip((v - v.mean()) / .62, -1, 1)
im = np.zeros((N, N, 4), np.uint8)
im[..., :3] = np.where(v[..., None] > 0, 255, np.array([58, 38, 20]))
im[..., 3] = np.where(v > 0, v * 70, -v * 58)
Image.fromarray(im).save(os.path.join(RAIZ, 'img/pecas/sarja.webp'), lossless=True)
