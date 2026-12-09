# Justice — jogo 2D retrô (HTML + JavaScript)

Abra `index.html` com um servidor local (no VSCode: extensão **Live Server**, botão "Go Live").
Não há dependências nem instalação: tudo é JavaScript puro, sem motor externo.

## Estrutura (uma tela por arquivo)
- `js/engine.js` — tela 320x180, escala sem borrar, teclado/toque, fonte pixelada, transições, pausa
- `js/audio.js` — músicas e efeitos chiptune sintetizados (Web Audio)
- `js/art.js` — personagens, inimigos, itens e cenários desenhados em pixel art por código (spritesheets em memória)
- `js/data.js` — perfil, capa, recordes e ranking online (banco do artifact; cai para ranking local se offline)
- `js/levels.js` — mapas das fases das missões 1 e 2
- `js/platformer.js` — motor de plataforma (física, inimigos, checkpoints, chefão)
- `js/cutscene.js` — vídeo + caixas de texto letra a letra
- `js/scenes/` — intro, cadastro, personagem, missao, missao1, missao2, arena, resultado, ranking

## Onde trocar conteúdo
- Personagens: `ART.CHARS` em `js/art.js` (cabelo, pele, óculos, boné etc.)
- Falas da abertura da Missão 1: `js/scenes/missao1.js`
- Visual da estrutura Biobuzz: `A.drawStructure` em `js/scenes/arena.js`
- Vídeos: `assets/intro.mp4` (abertura) e `assets/cutscene1.mp4` (captura do Justino)
