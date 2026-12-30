#!/usr/bin/env python3
"""Monta o logo com as peças de ferramentas/logo/ (p- é bordado, b- é pin) em uma linha, sobre um patch retangular de cantos chanfrados."""
import glob, os, sys
import cv2, numpy as np
from PIL import Image
from arte import RAIZ, rasterizar, patch, pin, acabar

K, R = 5, 2.5                     # pixels por unidade ao desenhar e quanto reduzir no fim
FIO, ESM, SOBRA, L, A = 2.0, 2.3, 8, 1154, 296   # espessura do fio e do esmalte, em unidades
DX, DY = 52, 48                    # distância das peças até a beirada da imagem
LUGAR = [(n, x + DX, y + DY) for n, x, y in (
    ('p-z', 0, 0), ('p-haste', 104, 0), ('b-e1', 128, 0), ('b-e2', 128, 75), ('b-e3', 128, 150), ('p-r1', 244, 0), ('p-a', 354, 0), ('b-no', 393, 80),
    ('p-r2', 546, 0), ('p-u', 660, 0), ('b-botao', 665, 20), ('b-botao', 759, 20), ('b-d', 802, 0), ('b-ok', 946, 48))]
CANTO = 40

def main():
    im = rasterizar(sorted(glob.glob(os.path.join(RAIZ, 'ferramentas/logo/*.svg'))), K, SOBRA)
    W, H = L * K, A * K
    el = lambda r: cv2.getStructuringElement(cv2.MORPH_RECT, (2 * r * K + 1,) * 2)
    m, c = 12, CANTO
    pontos = [(m + c, m), (L - m - c, m), (L - m, m + c), (L - m, A - m - c), (L - m - c, A - m), (m + c, A - m), (m, A - m - c), (m, m + c)]
    cheio = cv2.fillPoly(np.zeros((H, W), np.uint8), [np.array(pontos) * K], 255)
    miolo = cv2.erode(cheio, el(8))
    rgba = np.zeros((H, W, 4), np.uint8)
    rgba[cheio > 127] = (255, 211, 0, 255); rgba[miolo > 127] = (12, 72, 50, 255)
    tela = acabar(*patch(rgba, K * FIO, aro=4), K * FIO, R).convert('RGBA')
    for n, x, y in LUGAR:
        if n[0] == 'p': r = (*patch(im[n], K * FIO, semente=x, aro=1.6 if n in ('p-a', 'p-u') else 0), K * FIO)
        else: r = (*pin(im[n], K * ESM, metais=[(255, 211, 0)] if n in ('b-no', 'b-botao', 'b-d') else [], aro=2.2, filete=.5), K * ESM * .8)
        p = acabar(*r, R)
        tela.alpha_composite(p, (round((x - SOBRA) * K / R), round((y - SOBRA) * K / R)))
    tela.crop(tela.getbbox()).save(sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, 'img/logo.webp'), quality=88, method=6)
    print(tela.getbbox())


if __name__ == '__main__':
    main()
