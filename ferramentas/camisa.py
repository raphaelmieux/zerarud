#!/usr/bin/env python3
"""Gera img/pecas/camisa-*.webp: mangas e bolsos como peças de tecido costuradas por cima da camisa.
Só tem cor, volume, costura e sombra. A trama entra pelo CSS (#sarja), virada em cada peça."""
import os
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np
from PIL import Image
from arte import RAIZ, luz

U, REDUZ, L, A, CORTE = 3, 2, 2020, 1210, 1180       # pixels por unidade, redução, tamanho e altura final
CORES = {                                          # manga, bolso, prega, aba, linha
    'caqui': [(197, 154, 114), (199, 156, 116), (194, 151, 113), (201, 158, 118), (231, 197, 154)],
    'branca': [(244, 244, 243), (248, 248, 247), (244, 244, 243), (250, 250, 249), (255, 255, 255)],
}


def manga(x):
    t = np.linspace(np.pi, 2 * np.pi, 160); r = 137.7
    e, d, y = x - 156.1, x + 156.1, 98.7 + r
    arco = [(e + r + r * np.cos(a), y + r * np.sin(a)) for a in t[:80]] + [(d - r + r * np.cos(a), y + r * np.sin(a)) for a in t[80:]]
    return [(e, 1300)] + arco + [(d, 1300)]


def bolso(x):
    e, d = x - 178.4, x + 178.4
    return [(e, 300), (d, 300), (d, 643.6), (d - 39.8, 683.4), (e + 39.8, 683.4), (e, 643.6)]


def aba(x):
    e, d = x - 178.4, x + 178.4                    # cantos de baixo levemente arredondados
    q = [(d - 9 + 9 * np.cos(a), 426.8 + 9 * np.sin(a)) for a in np.linspace(0, np.pi / 2, 12)] + [(e + 9 + 9 * np.cos(a), 426.8 + 9 * np.sin(a)) for a in np.linspace(np.pi / 2, np.pi, 12)]
    return [(e, 304.4), (d, 304.4)] + q


def retangulo(x, y0, y1, meia): return [(x - meia, y0), (x + meia, y0), (x + meia, y1), (x - meia, y1)]


def suave(a, s): return cv2.GaussianBlur(a, (0, 0), s * U)


def costura(forma, m, recuo):
    """Pesponto: tracinhos de linha ao longo da beirada, a 'recuo' unidades dela. Devolve linha e furinhos."""
    d = cv2.distanceTransform(m, cv2.DIST_L2, 5)
    cs, _ = cv2.findContours((d > recuo * U).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    lin = np.zeros(m.shape, np.uint8)
    for c in cs:
        p = c[:, 0].astype(float); p = np.vstack([p, p[:1]])
        k = 9; p = np.column_stack([np.convolve(np.pad(p[:, i], k // 2, 'edge'), np.ones(k) / k, 'valid') for i in (0, 1)])
        s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]); passo = 10.5 * U
        for i in range(int(s[-1] // passo)):
            q = np.linspace(i * passo, i * passo + 7.2 * U, 6)
            pts = np.column_stack([np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])]).round().astype(np.int32)
            cv2.polylines(lin, [pts], False, 255, round(1.9 * U), cv2.LINE_AA)
    return lin.astype(np.float32) / 255, d


def peca(tela, forma, cor, linha, recuos, sombra):
    """Costura uma peça por cima do que já está na tela (cor pré-multiplicada + alfa)."""
    H, W = tela.shape[:2]
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.array(forma) * U * 16).astype(np.int32)], 1, shift=4)
    mf = suave(m.astype(np.float32), .22)
    # sombra em duas camadas: uma colada na beirada e outra larga
    for desl, turvo, forca in ((1.6, 1.6, .34 * sombra), (5, 7, .26 * sombra)):
        s = suave(cv2.warpAffine(m.astype(np.float32), np.float32([[1, 0, desl * .5 * U], [0, 1, desl * U]]), (W, H)), turvo) * forca
        tela[..., :3] = tela[..., :3] * (1 - s[..., None]) + np.array([46, 28, 14]) * s[..., None]; tela[..., 3] = tela[..., 3] + s * (1 - tela[..., 3])
    d = cv2.distanceTransform(m, cv2.DIST_L2, 5) / U
    h = np.sqrt(np.clip(1 - (1 - np.clip(d / 3.2, 0, 1)) ** 2, 0, 1)) * 2.4       # dobra da beirada
    lin = np.zeros((H, W), np.float32)
    for r in recuos:
        l, _ = costura(forma, m, r); lin = np.maximum(lin, l)
        h -= .95 * np.exp(-((d - r) / 2.1) ** 2)                                    # a linha puxa o tecido
    h = suave(h.astype(np.float32), .5) + suave(lin, .3) * .8
    _, dif = luz(h * U, .62); plano = luz(np.zeros((3, 3)), 1)[1][1, 1]
    lum = 1 + (dif / plano - 1) * .8
    furo = suave(lin, 1.3) * .3 * (1 - lin)
    c = np.array(cor, float) * (1 - lin[..., None] * .8) + np.array(linha, float) * lin[..., None] * .8
    c = c * (np.clip(lum * (1 - furo), .3, 1.25)[..., None] ** np.array([.85, 1, 1.1]))
    tela[..., :3] = tela[..., :3] * (1 - mf[..., None]) + np.clip(c, 0, 255) * mf[..., None]
    tela[..., 3] = tela[..., 3] * (1 - mf) + mf


def camisa(nome):
    c_manga, c_bolso, c_prega, c_aba, linha = CORES[nome]
    tela = np.zeros((A * U, L * U, 4), np.float32); f = 1 if nome == 'caqui' else .72
    for x in (284.4, 1735.6): peca(tela, manga(x), c_manga, linha, (9, 17), f)
    for x in (647.2, 1372.8):
        peca(tela, bolso(x), c_bolso, linha, (7, 14), f)
        peca(tela, retangulo(x, 380, 676, 51), c_prega, linha, (6,), f * .8)   # prega do meio
        peca(tela, aba(x), c_aba, linha, (7, 14), f * 1.15)
    p = cv2.resize(tela[:CORTE * U], (L * U // REDUZ, CORTE * U // REDUZ), interpolation=cv2.INTER_AREA)
    rgb = p[..., :3] / np.maximum(p[..., 3:], 1e-3)
    Image.fromarray(np.dstack([np.clip(rgb, 0, 255), p[..., 3] * 255]).round().astype(np.uint8)).save(os.path.join(RAIZ, f'img/pecas/camisa-{nome}.webp'), quality=88, method=5)
    print(nome, p.shape)


if __name__ == '__main__':
    with ProcessPoolExecutor(2) as ex: list(ex.map(camisa, CORES))
