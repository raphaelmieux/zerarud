# Zera RUD

Jogo para Desbravadores: o jogador recebe uma tarefa em texto e monta o uniforme de gala, arrastando emblemas, pins, barretas e divisas da bandeja para o lugar certo. É um site estático, sem cadastro, que funciona no computador e no celular deitado, também sem internet depois da primeira visita.

## Como mudar os textos das tarefas

Edite `conteudo/tarefas.txt`. Cada bloco começa com o nome da tela entre colchetes, como `[caqui 11CE]`, e tem `título:` e `texto:`. Não mude o nome entre colchetes. A resposta de cada tarefa sai da ficha em `js/gabarito.js`: se mudar no texto uma idade, uma classe ou o tempo de camisa branca, mude na ficha também. Os testes avisam quando a ficha quebra uma regra ou quando idade, batismo ou tempo não batem com o texto.

## Como o jogo funciona

- São 29 tarefas, em que o texto diz o que a pessoa recebeu; 24 desafios, em que o texto conta a história e o jogador decide pelas regras; e 106 correções, em que o uniforme já chega montado com erros. Cada grupo tem a sua ordem, do mais fácil ao mais difícil, e concluir um uniforme libera o seguinte do grupo.
- Os erros de cada correção ficam em `CORRECOES`, em `js/gabarito.js`.
- O tutorial tem duas lições, uma camisa caqui montada do zero e uma branca para arrumar. Textos e passos ficam em `js/tutorial.js`.
- O tutorial termina com as regras do uniforme e quatro casos sobre a barreta de excelência. As regras também abrem pela prancheta e pela tela inicial.
- A peça encaixa em qualquer lugar que aceite aquele tipo de peça, mesmo que seja o errado. Só a Inspeção diz se está certo.
- Na primeira inspeção com erro, o jogo diz em que região falta item. A partir da segunda, diz qual item falta.
- Estrelas: uma por completar, uma por passar na primeira inspeção, uma por terminar no tempo do bônus.
- Pontos: 100 por item (nas correções, 300 por erro), 500 pela primeira inspeção, 10 por segundo que sobrar no bônus, menos 100 por inspeção com erro (até metade dos pontos dos itens).
- A tarefa fica em uma prancheta, que recolhe para o lado e abre a qualquer momento. Dá para escolher o lado.
- Quem sai no meio de uma tarefa continua de onde parou.
- O progresso fica no aparelho. Quem quiser liga o salvamento no Google Drive, que junta o progresso de vários aparelhos.

## Regras usadas nas respostas

- A classe avançada exige a regular da mesma classe.
- A divisa conta só as avançadas seguidas, a partir de Amigo da Natureza.
- Líder exige batismo e as seis regulares. Máster exige também as seis avançadas, e Máster Avançado exige Máster. Cada nível soma um pin.
- A divisa de Líder é do Líder com as seis avançadas. Os outros usam a divisa das avançadas seguidas.
- Camisa caqui (10 a 15 anos) não usa tempo de serviço. Quem foi designado para um cargo na unidade usa a tarja com o emblema, acima do nome; os outros não usam tarja de cargo. Camisa branca (16 em diante) sempre tem cargo, e a estrela vem a partir de 2 anos.
- Excelência na caqui: duas classes seguidas, com regular e avançada, em dois anos seguidos. Ela continua na camisa branca.
- Excelência na branca: 5 anos seguidos de serviço, a partir dos 16, com avaliação positiva da igreja, com ou sem classes.

## Arquivos

- `js/gabarito.js`: itens, lugares do uniforme e a resposta de cada tarefa
- `js/motor.js`: regras de encaixe, inspeção e pontuação
- `js/app.js`: telas, arraste, tutorial
- `js/som.js`: efeitos, trilhas e volumes
- `js/nuvem.js`, `js/backup.js`, `js/config.js`: salvamento no Google Drive. Usa o mesmo cadastro do Quiz de Classe no Google
- `img/*.svg`: as artes originais, em cores chapadas
- `img/pecas/`: as mesmas artes bordadas ou esmaltadas, que são as que aparecem no jogo
- `ferramentas/trama.py`: gera a trama de tecido das camisas
- `ferramentas/favicon.py`: gera o favicon, só com o E do logo. `ferramentas/capa.html` é a imagem que acompanha o link (fotografada em 1200 x 630 para `icons/capa.jpg`)
- `ferramentas/camisa.py`: gera as mangas e os bolsos, como peças costuradas sobre a camisa
- `ferramentas/arte.py`: gera `img/pecas/` a partir dos SVGs, incluindo os lenços. `ferramentas/logo.py` monta o logo, com letras na fonte Inter (SIL OFL)
- `audio/`: três marchas originais geradas com o ElevenLabs Music, e, em `efeitos/`, os seis efeitos (bateria ao mexer nas peças e na prancheta, trompete no aprovado e no erro), gerados com o ElevenLabs Sound Effects
- `sw.js`: cópia para funcionar sem internet. Ao criar arquivo novo, inclua na lista e aumente o número em `CACHE`.

## Testar

```bash
node --test tests/*.mjs
```

```bash
python3 -m http.server 8000
```

Fontes Anton e Barlow, sob a licença SIL OFL (em `fonts/`).
