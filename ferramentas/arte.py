#!/usr/bin/env python3
"""Transforma os SVGs chapados de img/ em bordado (patch) e em pin esmaltado, em img/pecas/*.webp.

Uso: python3 ferramentas/arte.py [nome ...]      (precisa de numpy, scipy, opencv, pillow, node e playwright)
As cores e as medidas vêm do SVG. Cada imagem sai com MARGEM unidades de sobra em volta, para a sombra.
"""
import glob, os, re, subprocess, sys, tempfile
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARGEM = 8
PINS = ['barreta-*', 'classe-*', 'pin-*']
PATCHES = ['emblema-*', 'tarja-*', 'divisa-*', 'globo-*', 'tempo-servico']
SARJA = {(255, 255, 255), (205, 161, 118)}          # fundos de tecido: não são bordados
OURO, PRATA = np.array([255, 205, 60.]), np.array([206, 208, 212.])
LUZ = np.array([-.5, -.62, .6]); LUZ /= np.linalg.norm(LUZ)
suave = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), max(s, .3))


def rotulos(rgba):
    """Separa as cores chapadas do desenho; cores com quase nenhum pixel vão para a vizinha."""
    a = rgba[..., 3] > 127
    cod = (rgba[..., 0].astype(int) << 16) | (rgba[..., 1].astype(int) << 8) | rgba[..., 2]
    cores, n = np.unique(cod[a], return_counts=True)
    cores = cores[n > max(30, a.sum() * .0004)]
    pal = np.array([[c >> 16, c >> 8 & 255, c & 255] for c in cores], float)
    d = ((rgba[..., None, :3].astype(np.float32) - pal[None, None].astype(np.float32)) ** 2).sum(-1)
    return a, np.where(a, d.argmin(-1), -1), pal


def borda(lab):
    """Distância de cada pixel até a divisa mais próxima entre duas cores."""
    dif = np.zeros(lab.shape, bool)
    dif[:, 1:] |= lab[:, 1:] != lab[:, :-1]; dif[1:] |= lab[1:] != lab[:-1]
    return nd.distance_transform_edt(~dif)


def luz(h, forca):
    gy, gx = np.gradient(h)
    n = np.dstack([-gx * forca, -gy * forca, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n, np.clip(n @ LUZ, 0, 1)


def fios(ang, u, comp, semente):
    """Fios que acompanham a direção 'ang' em cada ponto (convolução de ruído ao longo da linha)."""
    H, W = ang.shape
    r = suave(np.random.default_rng(semente).random((H, W)), u * .27)
    r = (r - r.mean()) / r.std()
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    vx, vy = np.cos(ang).astype(np.float32), np.sin(ang).astype(np.float32)
    soma, passo, voltas = r.copy(), u * .22, int(comp / .22)
    for lado in (1, -1):
        x, y, dx, dy = xx.copy(), yy.copy(), vx * lado, vy * lado
        for _ in range(voltas):
            x += dx * passo; y += dy * passo
            soma += cv2.remap(r, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            nx, ny = cv2.remap(vx, x, y, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REFLECT), cv2.remap(vy, x, y, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REFLECT)
            s = np.where(nx * dx + ny * dy < 0, -1, 1)
            dx, dy = nx * s, ny * s
    return np.clip(soma / soma.std(), -2.2, 2.2)


def direcao(d, s):
    """Direção que atravessa a forma: a do ponto cheio, de uma margem à outra."""
    gy, gx = np.gradient(suave(d, s * .25))
    c, q = suave(gx * gx - gy * gy, s), suave(2 * gx * gy, s)
    return np.arctan2(q, c) / 2


def patch(rgba, u, semente=1, aro=3.1, cheio=False, volume=1.9):
    a, lab, pal = rotulos(rgba)
    d, fora = borda(lab), nd.distance_transform_edt(a)
    cor = pal[np.maximum(lab, 0)]
    # largura local de cada cor: estreito vira ponto cheio, largo vira enchimento reto
    largo = suave(nd.grey_dilation(np.minimum(d, 9 * u)[::4, ::4], size=(int(3 * u),) * 2).repeat(4, 0).repeat(4, 1)[:a.shape[0], :a.shape[1]], u) > (1e9 if cheio else 6.2 * u)
    fixo = np.radians(np.array([18, -24, 62, -58, 38, -8])[np.maximum(lab, 0) % 6])
    ang = np.where(largo, fixo, direcao(d, (5 if cheio else 1.6) * u))
    sarja = np.isin(lab, [i for i, c in enumerate(pal) if min(np.abs(c - np.array(t)).sum() for t in SARJA) < 12]) & (d > .1 * u)
    # borda costurada (overloque): fios em pé, na cor da beirada
    no_aro = a & (fora < aro * u)
    dentro = a & (fora > .7 * u) & (fora < 1.3 * u)
    iy, ix = nd.distance_transform_edt(~dentro, return_distances=False, return_indices=True)
    cor = np.where(no_aro[..., None], cor[iy, ix], cor)
    ang = np.where(no_aro, direcao(np.where(a, fora, 0), 1.2 * u), ang)
    f = fios(ang, u, 3.2, semente)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]] / u
    trama = np.sin((xx + yy * .9) * 2 * np.pi / 1.7) * .75 + np.sin((xx - yy) * 2 * np.pi / .85) * .3
    tec = sarja & ~no_aro
    f = np.where(tec, trama, f)
    alto = np.where(tec, 0, np.sqrt(np.clip(np.minimum(d, volume * u) / (volume * u), 0, 1)) * (.6 * volume) * u)
    x = np.clip(fora / max(aro * u, 1e-3), 0, 1)
    alto = np.where(no_aro, np.sqrt(np.clip(1 - (2 * x - 1) ** 2, 0, 1)) * 1.75 * u, alto)
    h = suave(alto, .22 * u) + f * np.where(tec, .055, .12) * u
    n, dif = luz(h, 1.15)
    lum = .50 + .72 * dif + .045 * f
    brilho = np.clip(n @ np.array([-.27, -.36, .893]), 0, 1) ** 26 * np.where(tec, .02, .13)
    vao = 1 - .42 * np.exp(-d / (.42 * u)) * ~no_aro - .5 * np.exp(-np.abs(fora - aro * u) / (.4 * u)) * a
    # o preto precisa de um pouco de luz para mostrar os fios
    base = cor + (30 * (1 - cor.max(-1, keepdims=True) / 255) ** 3)
    luzcor = np.clip(lum * vao, .05, None)[..., None] ** np.array([.88, 1.0, 1.1])   # sombra quente
    out = base * luzcor + 255 * brilho[..., None]
    return out, a, dict(alt=1.6, turvo=1.7, forca=.5)


def pin(rgba, u, metal=OURO, metais=(), aro=1.9, filete=.55, brilho=1.):
    a, lab, pal = rotulos(rgba)
    d, fora = borda(lab), nd.distance_transform_edt(a)
    cor = pal[np.maximum(lab, 0)]
    em_metal = np.isin(lab, [i for i, c in enumerate(pal) if any(np.abs(c - np.array(m)).sum() < 14 for m in metais)])
    met = a & (em_metal | (fora < aro * u) | (d < filete * u))
    dm, de = nd.distance_transform_edt(met), nd.distance_transform_edt(a & ~met)
    # metal: relevo arredondado e reflexo em faixas, como peça polida
    hm = np.sqrt(np.clip(np.minimum(dm, 1.3 * u) / (1.3 * u), 0, 1)) * 1.5 * u
    n, dif = luz(suave(hm, .22 * u), 1.2)
    H, W = a.shape; yy, xx = np.mgrid[0:H, 0:W]
    t = (xx / W + yy / H) / 2
    faixa = .5 + .5 * np.sin(t * 15 + n[..., 0] * 2.2 + n[..., 1] * 2.6 + 1.1)
    m = .46 + .5 * dif + .3 * faixa
    # mantém o tom do desenho dentro do metal (ex.: linhas escuras sobre a prata)
    tom = np.where(em_metal[..., None] & (fora >= aro * u)[..., None], .68 * cor * 1.06 + .32 * metal * (cor.mean(-1, keepdims=True) / 175).clip(.42, 1.05), metal)
    ouro = tom * m[..., None] + 255 * (np.clip(n @ np.array([-.35, -.45, .82]), 0, 1) ** 40 * .5)[..., None]
    # esmalte: cor funda, escurece junto ao metal e tem brilho de vidro
    p = np.clip(de / (1.5 * u), 0, 1)
    he = np.sqrt(np.clip(np.minimum(de, 2.4 * u) / (2.4 * u), 0, 1)) * .8 * u
    ne, de_ = luz(suave(he, .5 * u), 1.)
    esm = cor * (.62 + .30 * p + .22 * de_)[..., None] * (1.1 - .24 * t)[..., None]
    esm += 255 * (np.clip(ne @ np.array([-.42, -.5, .757]), 0, 1) ** 34 * .42)[..., None]
    out = np.where(met[..., None], ouro, esm)
    # reflexo de janela sobre a peça toda: um arco claro no alto, à esquerda
    ys, xs = np.nonzero(a); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    X, Y = (xx - x0) / (x1 - x0) * 2 - 1, (yy - y0) / (y1 - y0) * 2 - 1
    curva = 1 / (1 + np.exp((Y + .12 + .32 * X * X + .28 * X) * 26))
    out += (255 - out) * (curva * (.27 - .13 * (Y + 1)) * brilho * np.where(met, .4, 1) * np.clip((fora / u - aro) / .6, 0, 1))[..., None]
    out *= (1 - .45 * np.exp(-fora / (.3 * u)))[..., None]
    return out, a, dict(alt=2.3, turvo=1.9, forca=.55)


PANO, VIES = (240, 200, 0), {'lenco-lider': (229, 39, 19), 'lenco-desbravador': (240, 200, 0)}
ALTURA_LENCO = 1363.68                              # inteiro: as pontas aparecem quando ele desce


def pano(m, v, u, semente, cor_pano, cor_vies, vinco=0):
    """Uma dobra de tecido: 'm' é a dobra inteira e 'v' a parte coberta pelo viés. Devolve a cor já iluminada.
    'vinco' em 0 é tecido bem passado; em 1, franzido (só a letra A do logo usa)."""
    H, W = m.shape; q = 4
    dentro = nd.distance_transform_edt(m)
    # vincos (opcionais): ruído largo esticado no sentido da dobra
    f = np.zeros((H, W), np.float32)
    if vinco:
        d4 = dentro[::q, ::q]
        ang = direcao(d4, 9 * u / q) + np.pi / 2
        f = fios(ang, 9.5 * u / q, 6, semente)
        f = suave(cv2.resize(f.astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC), 1.2 * u)
    larg = max(np.percentile(dentro[m], 97), 1)
    curvo = np.sqrt(np.clip(1 - (1 - np.clip(dentro / larg, 0, 1)) ** 2, 0, 1)) * larg * .34
    n, dif = luz(suave(curvo, (1.5 if vinco else 7) * u) + f * 1.0 * u, 1. if vinco else .8)
    yy, xx = np.mgrid[0:H, 0:W] / u
    trama = np.sin((xx + yy) * 2 * np.pi / 1.9) * .6 + np.sin((xx - yy) * 2 * np.pi / .95) * .25 + suave(np.random.default_rng(semente).normal(size=(H, W)), .5 * u) * .9
    lum = .46 + .87 * dif + .036 * trama
    # viés: fita dobrada, mais alta que o pano, com trama atravessada e costura junto à beirada de dentro
    dv, dp = nd.distance_transform_edt(v), nd.distance_transform_edt(~v)
    lv = max(np.percentile(dv[v], 90), 1) if v.any() else 1
    hv = np.sqrt(np.clip(1 - (1 - np.clip(dv / lv, 0, 1)) ** 2, 0, 1)) * 2.4 * u
    _, dif_v = luz(suave(hv, .5 * u) + f * .35 * u, 1.)
    lum_v = .47 + .85 * dif_v + .035 * np.sin((xx - yy * 1.6) * 2 * np.pi / 2.1)
    miolo = m & ~v
    ate_pano = nd.distance_transform_edt(~miolo)
    gy, gx = np.gradient(suave(ate_pano, 2 * u)); s = xx * -gy + yy * gx      # caminho ao longo da fita
    linha = v & (np.abs(ate_pano - 1.9 * u) < .55 * u)
    lum_v = np.where(linha, lum_v * np.where(np.sin(s * 2 * np.pi / 5.2) > -.35, 1.17, .72), lum_v)
    lum = np.where(v, lum_v, lum * (1 - .34 * np.exp(-dp / (1.5 * u))))
    lum *= 1 - .22 * np.exp(-dentro / (.7 * u))
    base = np.where(v[..., None], np.array(cor_vies, float), np.array(cor_pano, float))
    return base * np.clip(lum, .05, 1.5)[..., None] ** np.array([.72, 1.06, 1.2])


def lenco(nome, u=3):
    """Monta o lenço dobra por dobra, na ordem do desenho, e prende com o pin esmaltado."""
    s = open(os.path.join(RAIZ, 'img', nome + '.svg'), encoding='utf8').read()
    estilo = re.search(r'<style>.*?</style>', s, re.S)[0]
    formas = re.findall(r'<(?:path|polygon|rect)\b[^>]*?/>', s)
    formas = [f for f in formas if 'cls-1"' not in f or 'fill: none' not in estilo.split('.cls-1 {')[1][:30]]
    folha = lambda miolo: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 802.2 {ALTURA_LENCO}">{estilo}{miolo}</svg>'
    with tempfile.TemporaryDirectory() as t:
        for i in range(24): open(f'{t}/{i:02}.svg', 'w').write(folha(formas[i]))
        open(f'{t}/no.svg', 'w').write(folha(''.join(formas[24:])))
        im = rasterizar(sorted(glob.glob(t + '/*.svg')), u)
    H, W = im['no'].shape[:2]
    cor, tudo = np.zeros((H, W, 3)), np.zeros((H, W), bool)
    for k in range(12):
        v, m = im[f'{2 * k:02}'][..., 3] > 127, im[f'{2 * k + 1:02}'][..., 3] > 127
        m = nd.binary_closing(m | v, iterations=3) | m | v; v = m & ~nd.binary_opening(im[f'{2 * k + 1:02}'][..., 3] > 127, iterations=1)
        if m.sum() < 200: continue
        sombra = suave(np.roll(m, (int(3 * u), int(1.5 * u)), (0, 1)).astype(np.float32), 5 * u)
        cor *= (1 - .55 * sombra)[..., None]
        cor = np.where(m[..., None], pano(m, v, u, k + 1, PANO, VIES[nome]), cor); tudo |= m
    base = acabar(cor, tudo, dict(alt=4, turvo=4.5, forca=.42), u, 1.6)
    # o nó, embaixo do pin, fica mais escuro
    no = im['no']; mn = no[..., 3] > 127
    sob = suave(np.roll(mn, int(5 * u), 0).astype(np.float32), 4 * u) * .55 * tudo
    esc = Image.fromarray((cv2.resize(sob, base.size, interpolation=cv2.INTER_AREA) * 255).astype(np.uint8))
    base.alpha_composite(Image.merge('RGBA', [Image.new('L', base.size, c) for c in (40, 22, 0)] + [esc]))
    e = 2.6                                         # o pin é maior que os da bandeja: relevo mais largo
    alta = cv2.resize(no, None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST)
    metais = [(176, 151, 0)] if nome == 'lenco-lider' else [(255, 211, 0)]
    ys, xs = np.nonzero(alta[..., 3] > 127); f = 40; y0, x0 = ys.min() - f, xs.min() - f
    y0 -= y0 % 16; x0 -= x0 % 16
    rec = alta[y0:ys.max() + 90, x0:xs.max() + 90]
    joia = acabar(*pin(rec, 2 * u * e / 2, metais=metais, filete=0, aro=1.5), u * e, 3.2)
    base.alpha_composite(joia, (round(x0 / 3.2), round(y0 / 3.2)))
    return base


def acabar(out, a, s, u, reduz=2):
    """Junta a sombra e reduz, o que alisa as beiradas."""
    al = suave(a.astype(np.float32), .35)
    M = np.float32([[1, 0, s['alt'] * u * .55], [0, 1, s['alt'] * u]])
    som = suave(cv2.warpAffine(al, M, (a.shape[1], a.shape[0])), s['turvo'] * u) * s['forca']
    alfa = al + som * (1 - al)
    rgb = np.clip(out, 0, 255) * al[..., None] + np.array([18, 10, 4]) * (som * (1 - al))[..., None]
    pre = np.dstack([rgb, alfa * 255]).astype(np.float32)
    H, W = a.shape
    pre = cv2.resize(pre, (round(W / reduz), round(H / reduz)), interpolation=cv2.INTER_AREA)
    A = np.maximum(pre[..., 3:] / 255, 1e-4)
    return Image.fromarray(np.dstack([np.clip(pre[..., :3] / A, 0, 255), pre[..., 3]]).round().astype(np.uint8))


def rasterizar(arqs, u, margem=MARGEM):
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['node', os.path.join(RAIZ, 'ferramentas/raster.js'), str(u), str(margem), t, *arqs], check=True)
        return {os.path.basename(f)[:-4]: np.array(Image.open(f).convert('RGBA')) for f in glob.glob(t + '/*.png')}


def opcoes(n):
    if n == 'pin-master': return dict(metal=PRATA, metais=[(96, 96, 96), (192, 191, 191)], filete=0)
    if n == 'pin-master-avancado': return dict(metais=[(176, 151, 0), (255, 211, 0)], filete=0)
    if n == 'pin-lider': return dict(metais=[(176, 151, 0)], filete=0, aro=1.4)
    if n == 'pin-batismo': return dict(metais=[(234, 198, 0)], filete=0)
    if n.startswith('classe'): return dict(metais=[(255, 211, 0)], filete=.35, aro=2.2)
    return dict(filete=.55, aro=1.9)


def main():
    quer = set(sys.argv[1:]); sai = os.path.join(RAIZ, 'img/pecas'); os.makedirs(sai, exist_ok=True)
    for grupo, u, reduz in ((PINS, 12, 2.4), (PATCHES, 6, 2.4)):
        arqs = sorted(f for g in grupo for f in glob.glob(os.path.join(RAIZ, 'img', g + '.svg')) if not quer or os.path.basename(f)[:-4] in quer)
        if not arqs: continue
        for n, im in sorted(rasterizar(arqs, u).items()):
            r = pin(im, u, **opcoes(n)) if grupo is PINS else patch(im, u, semente=len(n), aro=2.6 if n.startswith('divisa') or n.startswith('globo') else 3.1)
            acabar(*r, u, reduz).save(os.path.join(sai, n + '.webp'), quality=86, method=6)
            print(n)
    for n in VIES:
        if not quer or n in quer: lenco(n).save(os.path.join(sai, n + '.webp'), quality=86, method=6); print(n)


if __name__ == '__main__':
    main()
