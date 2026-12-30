# Zera RUD

Jogo para Desbravadores: o jogador recebe uma tarefa em texto e monta o uniforme de gala, arrastando emblemas, pins, barretas e divisas da bandeja para o lugar certo. É um site estático, sem cadastro, que funciona no computador e no celular deitado, também sem internet depois da primeira visita.

## Como mudar os textos das tarefas

Edite `conteudo/tarefas.txt`. Cada bloco começa com o nome da tela entre colchetes, como `[caqui 11CE]`, e tem `título:` e `texto:`. Não mude o nome entre colchetes.

## Como o jogo funciona

- São 29 tarefas, em ordem de número de itens (de 6 a 25). Concluir uma libera a seguinte.
- A peça encaixa em qualquer lugar que aceite aquele tipo de peça, mesmo que seja o errado. Só a Inspeção diz se está certo.
- Na primeira inspeção com erro, o jogo diz em que região falta item. A partir da segunda, diz qual item falta.
- Estrelas: uma por completar, uma por passar na primeira inspeção, uma por terminar no tempo do bônus.
- Pontos: 100 por item, 500 pela primeira inspeção, 10 por segundo que sobrar no bônus, menos 100 por inspeção com erro (até metade dos pontos dos itens).
- O progresso fica guardado só no aparelho.

## Arquivos

- `js/gabarito.js`: itens, lugares do uniforme e a resposta de cada tarefa
- `js/motor.js`: regras de encaixe, inspeção e pontuação
- `js/app.js`: telas, arraste, tutorial
- `img/`: artes em SVG
- `sw.js`: cópia para funcionar sem internet. Ao criar arquivo novo, inclua na lista e aumente o número em `CACHE`.

## Testar

```bash
node --test tests/*.mjs
```

```bash
python3 -m http.server 8000
```

Fontes Anton e Barlow, sob a licença SIL OFL (em `fonts/`).
