#!/usr/bin/env python3
"""Monta o logo: sete letras feitas com os materiais do uniforme, sobrepostas e levemente giradas, em um patch só."""
import glob, os, sys
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd
from arte import RAIZ, rasterizar, patch, pin, pano, acabar

K, R = 5, 2.5                       # pixels por unidade ao desenhar e quanto reduzir no fim
FIO, ESM = 2.0, 3.0                 # espessura do fio e do esmalte, em unidades
SOBRA = 22                          # margem do SVG (14) + margem para a sombra (8)
FOLGA_X, FOLGA_Y, CANTO = 66, 56, 44
AMARELO, VERDE, VERMELHO, CREME = (255, 211, 0), (0, 98, 65), (229, 39, 19), (247, 240, 224)
# peça, material, cor da borda, giro em graus, deslocamento vertical, quanto entra por baixo/cima da vizinha, camada
LETRAS = [('1-z', 'patch', AMARELO, 3.5, 2, 0, 1), ('2-e', 'pin', None, -2.5, -3, 9, 2), ('3-r', 'patch', VERDE, 2.5, 4, 8, 1), ('4-a', 'pano', VERMELHO, -3.5, -3, 16, 2),
          ('5-r', 'pin', None, -3, 2, -46, 1), ('6-u', 'patch', AMARELO, 3, -3, 10, 2), ('7-d', 'pin', None, -2.5, 3, 9, 1)]


def peca(dados):
    im, material, aro = dados
    a = im[..., 3] > 127
    if material == 'pin':
        r = pin(im, K * ESM, aro=1.7, filete=.45, brilho=.62)
        return acabar(*r[:2], dict(alt=3.4, turvo=2.6, forca=.6), K * 1.6, R)
    el = lambda q: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * round(q * K) + 1,) * 2)
    fora = cv2.dilate(a.astype(np.uint8), el(7)) > 0          # a borda cresce para fora: a letra não emagrece
    cheia = np.zeros_like(im); cheia[fora] = (*aro, 255); cheia[a] = im[a]
    if material == 'pano':
        cor = pano(fora, fora & ~nd.binary_erosion(fora, el(11).astype(bool)), K * 1.15, 5, (240, 200, 0), aro, vinco=1)
        return acabar(cor, fora, dict(alt=4, turvo=3, forca=.55), K * 1.6, R)
    r = patch(cheia, K * FIO, semente=7, aro=3.6, cheio=True, volume=4)
    return acabar(*r[:2], dict(alt=3.4, turvo=2.6, forca=.55), K * 1.6, R)


def main():
    im = rasterizar(sorted(glob.glob(os.path.join(RAIZ, 'ferramentas/logo/*.svg'))), K)
    with ProcessPoolExecutor(4) as ex: prontas = list(ex.map(peca, [(im[n], m, c) for n, m, c, *_ in LETRAS]))
    u = K / R; x = FOLGA_X; lugares = []
    for (n, _, _, giro, dy, entra, camada), p in zip(LETRAS, prontas):
        x -= entra; w, h = p.width / u - 2 * SOBRA, p.height / u - 2 * SOBRA
        g = p.rotate(giro, Image.BICUBIC, expand=True)
        lugares.append((camada, g, round((x + w / 2) * u - g.width / 2), round((FOLGA_Y + 100 + dy) * u - g.height / 2))); x += w
    L, A = round(x + FOLGA_X), 200 + 2 * FOLGA_Y
    W, H, m, c = L * K, A * K, 12, CANTO
    el = cv2.getStructuringElement(cv2.MORPH_RECT, (16 * K + 1,) * 2)
    pontos = [(m + c, m), (L - m - c, m), (L - m, m + c), (L - m, A - m - c), (L - m - c, A - m), (m + c, A - m), (m, A - m - c), (m, m + c)]
    cheio = cv2.fillPoly(np.zeros((H, W), np.uint8), [np.array(pontos) * K], 255)
    rgba = np.zeros((H, W, 4), np.uint8); rgba[cheio > 0] = (*AMARELO, 255); rgba[cv2.erode(cheio, el) > 0] = (10, 62, 44, 255)
    tela = acabar(*patch(rgba, K * FIO, aro=4), K * FIO, R)
    for _, g, px, py in sorted(lugares, key=lambda l: l[0]): tela.alpha_composite(g, (px, py))
    tela.save(sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, 'img/logo.webp'), quality=88, method=6)
    print(tela.size, [(l[2], l[3], l[1].size) for l in lugares])


if __name__ == '__main__':
    main()
