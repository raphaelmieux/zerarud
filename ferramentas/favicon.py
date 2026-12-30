#!/usr/bin/env python3
"""Gera icons/favicon.png: só a letra E do logo, com fundo transparente."""
import os
from PIL import Image
from arte import RAIZ, rasterizar
from logo import K, LETRAS, peca

n, material, aro, giro, *_ = next(l for l in LETRAS if l[0] == '2-e')
e = peca((rasterizar([os.path.join(RAIZ, f'ferramentas/logo/{n}.svg')], K)[n], material, aro)).rotate(giro, Image.BICUBIC, expand=True)
e = e.crop(e.getchannel('A').point(lambda a: 255 * (a > 200)).getbbox())
lado = max(e.size); q = Image.new('RGBA', (lado, lado)); q.alpha_composite(e, ((lado - e.width) // 2, (lado - e.height) // 2))
q.resize((96, 96), Image.LANCZOS).save(os.path.join(RAIZ, 'icons/favicon.png'), optimize=True)
