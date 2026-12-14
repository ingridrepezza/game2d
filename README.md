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

## Ranking online na Vercel
O jogo escolhe o banco sozinho:
- **Na Vercel:** usa a função `api/ranking.js` com um banco **Upstash Redis**.
- **No link do Claude:** usa o banco do próprio Claude.
- **Sem nenhum dos dois:** o ranking fica só no aparelho.

Para ligar o ranking compartilhado na Vercel:
1. No painel da Vercel, abra o projeto → aba **Storage** (ou **Marketplace**) → **Upstash** → **Redis** → crie o banco (o plano grátis basta) e **conecte ao projeto**.
2. Confira em **Settings → Environment Variables** se apareceram `KV_REST_API_URL` e `KV_REST_API_TOKEN` (ou `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`).
3. Faça um **novo deploy** (as variáveis só valem depois do redeploy).
4. Teste abrindo `https://SEU-SITE.vercel.app/api/ranking`: deve aparecer `{"ok":true,"best":{...}}`.

O que fica salvo no Redis: `justice:best` (melhor resultado de cada jogador por missão),
`justice:plays` (todas as partidas, até 20.000) e `justice:capes` (quem tem a capa).
