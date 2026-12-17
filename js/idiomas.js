// =============================================================
// JUSTICE — IDIOMAS (português, inglês e espanhol)
//
// O jogo é escrito em português. Este arquivo troca cada texto na hora
// de desenhar, conforme o idioma escolhido (PT / EN / ES).
//
// Para corrigir uma tradução: ache o texto em português (à esquerda)
// e mude o texto em inglês [en] ou espanhol [es].
// Para traduzir um texto novo: copie uma linha e troque os três textos.
// Use só letras MAIÚSCULAS e evite ¡ e ¿ (a fonte do jogo não tem).
// =============================================================
(function () {
  const L = J.lang = {};
  L.names = { pt: 'PORTUGUÊS', en: 'ENGLISH', es: 'ESPAÑOL' };
  L.order = ['pt', 'en', 'es'];

  // ---------- textos fixos: 'PORTUGUÊS': ['INGLÊS', 'ESPANHOL'] ----------
  const T = {
    // abertura e menus
    'CARREGANDO...': ['LOADING...', 'CARGANDO...'],
    'TOQUE PARA COMEÇAR': ['TAP TO START', 'TOCA PARA EMPEZAR'],
    'APERTE ENTER': ['PRESS ENTER', 'PULSA ENTER'],
    'QUEM VAI JOGAR?': ['WHO IS PLAYING?', 'QUIÉN VA A JUGAR?'],
    'NOME': ['NAME', 'NOMBRE'],
    '(ATÉ 12)': ['(MAX 12)', '(MÁX 12)'],
    'EQUIPE': ['TEAM', 'EQUIPO'],
    '(BUSQUE)': ['(SEARCH)', '(BUSCA)'],
    'CONFIRMAR': ['CONFIRM', 'CONFIRMAR'],
    'VOLTAR': ['BACK', 'VOLVER'],
    'DIGITE SEU NOME E ESCOLHA A EQUIPE!': ['TYPE YOUR NAME AND PICK A TEAM!', 'ESCRIBE TU NOMBRE Y ELIGE EL EQUIPO!'],
    'DIGITE SEU NOME!': ['TYPE YOUR NAME!', 'ESCRIBE TU NOMBRE!'],
    'ESCOLHA SUA EQUIPE NA LISTA!': ['PICK YOUR TEAM FROM THE LIST!', 'ELIGE TU EQUIPO DE LA LISTA!'],
    'ESCOLHA SUA EQUIPE!': ['PICK YOUR TEAM!', 'ELIGE TU EQUIPO!'],
    'CARREGANDO PROGRESSO...': ['LOADING PROGRESS...', 'CARGANDO PROGRESO...'],
    'PROGRESSO RECUPERADO!': ['PROGRESS RESTORED!', 'PROGRESO RECUPERADO!'],
    'VISITANTE': ['VISITOR', 'VISITANTE'],
    'ESCOLHA SEU PERSONAGEM': ['CHOOSE YOUR CHARACTER', 'ELIGE TU PERSONAJE'],
    'BLOQUEADO': ['LOCKED', 'BLOQUEADO'],
    'SALVE O JUSTINO PARA LIBERAR': ['SAVE JUSTINO TO UNLOCK', 'SALVA A JUSTINO PARA DESBLOQUEAR'],
    'COMPLETE A MISSÃO 1 PARA LIBERAR O JUSTINO!': ['FINISH MISSION 1 TO UNLOCK JUSTINO!', 'COMPLETA LA MISIÓN 1 PARA DESBLOQUEAR A JUSTINO!'],
    'RANKING': ['RANKING', 'RANKING'],
    // cargos dos personagens
    'GERENTE DE PROJETOS': ['PROJECT MANAGER', 'GERENTE DE PROYECTOS'],
    'PROJETOS': ['PROJECTS', 'PROYECTOS'],
    'PROGRAMADOR': ['PROGRAMMER', 'PROGRAMADOR'],
    'PROGRAMADORA': ['PROGRAMMER', 'PROGRAMADORA'],
    'CADISTA': ['CAD DESIGNER', 'CADISTA'],
    'MASCOTE': ['MASCOT', 'MASCOTA'],
    // missões
    'SALVE O JUSTINO': ['SAVE JUSTINO', 'SALVA A JUSTINO'],
    'ENCONTRE A ILHA DA JUSTICE': ['FIND JUSTICE ISLAND', 'ENCUENTRA LA ISLA JUSTICE'],
    'TREINO NA ARENA BIOBUZZ': ['BIOBUZZ ARENA TRAINING', 'ENTRENO EN LA ARENA BIOBUZZ'],
    'RESGATE O JUSTINO NOS BECOS DO PELOURINHO!': ['RESCUE JUSTINO IN THE ALLEYS OF PELOURINHO!', 'RESCATA A JUSTINO EN LOS CALLEJONES DEL PELOURINHO!'],
    'VENÇA O ROBÔ MALVADO E GANHE A CAPA!': ['BEAT THE EVIL ROBOT AND WIN THE CAPE!', 'VENCE AL ROBOT MALVADO Y GANA LA CAPA!'],
    'TIP = 20 PONTOS. NO FIM, ESTACIONE NA ÁREA VERMELHA: +5!': ['TIP = 20 POINTS. AT THE END, PARK IN THE RED AREA: +5!', 'TIP = 20 PUNTOS. AL FINAL, ESTACIONA EN EL ÁREA ROJA: +5!'],
    // pausa
    'PAUSA': ['PAUSE', 'PAUSA'],
    'CONTINUAR': ['CONTINUE', 'CONTINUAR'],
    'RECOMEÇAR MISSÃO': ['RESTART MISSION', 'REINICIAR MISIÓN'],
    'SAIR PARA O MENU': ['BACK TO MENU', 'SALIR AL MENÚ'],
    // história
    'NARRADOR': ['NARRATOR', 'NARRADOR'],
    'HISTÓRIA': ['STORY', 'HISTORIA'],
    'PULAR ►': ['SKIP ►', 'SALTAR ►'],
    'OS ROBÔS VERMELHOS CAPTURARAM O JUSTINO E LEVARAM NOSSO MASCOTE PARA UM ESCONDERIJO NO PELOURINHO!': ['THE RED ROBOTS CAPTURED JUSTINO AND TOOK OUR MASCOT TO A HIDEOUT IN PELOURINHO!', 'LOS ROBOTS ROJOS CAPTURARON A JUSTINO Y LLEVARON A NUESTRA MASCOTA A UN ESCONDITE EN EL PELOURINHO!'],
    'ELES TRANCARAM O JUSTINO NUMA GAIOLA E ESCONDERAM A CHAVE NOS BECOS.': ['THEY LOCKED JUSTINO IN A CAGE AND HID THE KEY IN THE ALLEYS.', 'ENCERRARON A JUSTINO EN UNA JAULA Y ESCONDIERON LA LLAVE EN LOS CALLEJONES.'],
    'ATRAVESSE O LARGO, PULE PELOS TELHADOS E ENCONTRE A CHAVE. PULE NA CABEÇA DOS BICHINHOS PARA VENCER!': ["CROSS THE SQUARE, JUMP OVER THE ROOFTOPS AND FIND THE KEY. JUMP ON THE ENEMIES' HEADS TO WIN!", 'CRUZA LA PLAZA, SALTA POR LOS TEJADOS Y ENCUENTRA LA LLAVE. SALTA SOBRE LA CABEZA DE LOS ENEMIGOS PARA GANAR!'],
    'A ILHA DA JUSTICE É A ILHA MAIS IMPORTANTE DO MUNDO.': ['JUSTICE ISLAND IS THE MOST IMPORTANT ISLAND IN THE WORLD.', 'LA ISLA JUSTICE ES LA ISLA MÁS IMPORTANTE DEL MUNDO.'],
    'MAS UM ROBÔ MALVADO TOMOU CONTA DELA E ESCONDEU A BANDEIRA DA JUSTICE!': ['BUT AN EVIL ROBOT TOOK IT OVER AND HID THE JUSTICE FLAG!', 'PERO UN ROBOT MALVADO SE APODERÓ DE ELLA Y ESCONDIÓ LA BANDERA DE JUSTICE!'],
    'ATRAVESSE A PRAIA, SUBA O FORTE E O FAROL DA BARRA E CRUZE O MAR ATÉ A ILHA.': ['CROSS THE BEACH, CLIMB THE FORT AND THE BARRA LIGHTHOUSE AND CROSS THE SEA TO THE ISLAND.', 'CRUZA LA PLAYA, SUBE EL FUERTE Y EL FARO DE BARRA Y CRUZA EL MAR HASTA LA ISLA.'],
    'DERROTE O ROBÔ PULANDO NA CABEÇA DELE QUANDO ELE PARAR SOLTANDO FAÍSCAS. QUEM PEGAR A BANDEIRA GANHA A CAPA!': ['BEAT THE ROBOT BY JUMPING ON ITS HEAD WHEN IT STOPS AND THROWS SPARKS. WHOEVER GRABS THE FLAG WINS THE CAPE!', 'VENCE AL ROBOT SALTANDO SOBRE SU CABEZA CUANDO SE DETENGA SOLTANDO CHISPAS. QUIEN TOME LA BANDERA GANA LA CAPA!'],
    // fases
    'FASE 1 - LARGO DO PELOURINHO': ['STAGE 1 - PELOURINHO SQUARE', 'FASE 1 - PLAZA DEL PELOURINHO'],
    'FASE 2 - LADEIRAS E TELHADOS': ['STAGE 2 - SLOPES AND ROOFTOPS', 'FASE 2 - CUESTAS Y TEJADOS'],
    'FASE 3 - O ESCONDERIJO': ['STAGE 3 - THE HIDEOUT', 'FASE 3 - EL ESCONDITE'],
    'ACHE A CHAVE PARA ABRIR A GAIOLA!': ['FIND THE KEY TO OPEN THE CAGE!', 'ENCUENTRA LA LLAVE PARA ABRIR LA JAULA!'],
    'FASE 1 - PRAIA DA BARRA': ['STAGE 1 - BARRA BEACH', 'FASE 1 - PLAYA DE BARRA'],
    'FASE 2 - FORTE E FAROL': ['STAGE 2 - FORT AND LIGHTHOUSE', 'FASE 2 - FUERTE Y FARO'],
    'FASE 3 - PONTE PARA A ILHA': ['STAGE 3 - BRIDGE TO THE ISLAND', 'FASE 3 - PUENTE A LA ISLA'],
    'CHEFÃO - O ROBÔ MALVADO': ['BOSS - THE EVIL ROBOT', 'JEFE - EL ROBOT MALVADO'],
    // durante as fases
    'FASE CONCLUÍDA!': ['STAGE CLEAR!', 'FASE COMPLETADA!'],
    '+500 PONTOS': ['+500 POINTS', '+500 PUNTOS'],
    'BRINDE DESBLOQUEADO: TATUAGEM!': ['PRIZE UNLOCKED: TATTOO!', 'PREMIO DESBLOQUEADO: TATUAJE!'],
    'BRINDE DESBLOQUEADO: CHAVEIRO!': ['PRIZE UNLOCKED: KEYCHAIN!', 'PREMIO DESBLOQUEADO: LLAVERO!'],
    'BRINDE DESBLOQUEADO: PIN DA JUSTICE!': ['PRIZE UNLOCKED: JUSTICE PIN!', 'PREMIO DESBLOQUEADO: PIN DE JUSTICE!'],
    'VOCÊ SALVOU O JUSTINO!': ['YOU SAVED JUSTINO!', 'SALVASTE A JUSTINO!'],
    'VOCÊ PEGOU A CHAVE!': ['YOU GOT THE KEY!', 'TIENES LA LLAVE!'],
    'AGORA ABRA A GAIOLA DO JUSTINO': ["NOW OPEN JUSTINO'S CAGE", 'AHORA ABRE LA JAULA DE JUSTINO'],
    'A GAIOLA ESTÁ TRANCADA!': ['THE CAGE IS LOCKED!', 'LA JAULA ESTÁ CERRADA!'],
    'PROCURE A CHAVE NOS BECOS': ['LOOK FOR THE KEY IN THE ALLEYS', 'BUSCA LA LLAVE EN LOS CALLEJONES'],
    'SOCORRO!': ['HELP!', 'SOCORRO!'],
    'FIM': ['END', 'FIN'],
    'CHAVE!': ['KEY!', 'LLAVE!'],
    'CHECKPOINT': ['CHECKPOINT', 'PUNTO DE CONTROL'],
    '+1 VIDA': ['+1 LIFE', '+1 VIDA'],
    'INVENCÍVEL!': ['INVINCIBLE!', 'INVENCIBLE!'],
    'PODER': ['POWER', 'PODER'],
    'PULO DUPLO!': ['DOUBLE JUMP!', 'DOBLE SALTO!'],
    'PULE DE NOVO NO AR': ['JUMP AGAIN IN THE AIR', 'SALTA OTRA VEZ EN EL AIRE'],
    'ESCUDO DA JUSTICE!': ['JUSTICE SHIELD!', 'ESCUDO DE JUSTICE!'],
    'AGUENTA 1 GOLPE (RECARREGA)': ['BLOCKS 1 HIT (RECHARGES)', 'AGUANTA 1 GOLPE (SE RECARGA)'],
    'RAIO DA JUSTICE!': ['JUSTICE RAY!', 'RAYO DE JUSTICE!'],
    'TOQUE EM PODER PARA ATIRAR': ['TAP POWER TO SHOOT', 'TOCA PODER PARA DISPARAR'],
    'APERTE J OU ENTER PARA ATIRAR': ['PRESS J OR ENTER TO SHOOT', 'PULSA J O ENTER PARA DISPARAR'],
    'ESCUDO!': ['SHIELD!', 'ESCUDO!'],
    'ESCUDO PRONTO': ['SHIELD READY', 'ESCUDO LISTO'],
    'VOCÊ GANHOU O PODER DA JUSTICE!': ['YOU GOT THE POWER OF JUSTICE!', 'GANASTE EL PODER DE JUSTICE!'],
    'ROBÔ MALVADO': ['EVIL ROBOT', 'ROBOT MALVADO'],
    'ROBÔ DERROTADO!': ['ROBOT DEFEATED!', 'ROBOT DERROTADO!'],
    'PEGUE A BANDEIRA DA JUSTICE!': ['GRAB THE JUSTICE FLAG!', 'TOMA LA BANDERA DE JUSTICE!'],
    'VOCÊ CONQUISTOU': ['YOU EARNED', 'CONSEGUISTE'],
    'A CAPA DA JUSTICE!': ['THE JUSTICE CAPE!', 'LA CAPA DE JUSTICE!'],
    'AGACHE!': ['DUCK!', 'AGÁCHATE!'],
    'PULE!': ['JUMP!', 'SALTA!'],
    // resultado
    'GAME OVER': ['GAME OVER', 'GAME OVER'],
    'WINNER!': ['WINNER!', 'WINNER!'],
    'NOVO RECORDE!': ['NEW RECORD!', 'NUEVO RÉCORD!'],
    'MOEDAS': ['COINS', 'MONEDAS'],
    'INIMIGOS': ['ENEMIES', 'ENEMIGOS'],
    'VIDAS x300': ['LIVES x300', 'VIDAS x300'],
    'BÔNUS TEMPO': ['TIME BONUS', 'BONO TIEMPO'],
    'TEMPO': ['TIME', 'TIEMPO'],
    'RELATÓRIO': ['REPORT', 'INFORME'],
    'INIMIGOS DERROTADOS': ['ENEMIES DEFEATED', 'ENEMIGOS DERROTADOS'],
    'FASES CONCLUÍDAS': ['STAGES CLEARED', 'FASES COMPLETADAS'],
    'PODERES': ['POWERS', 'PODERES'],
    'NENHUM': ['NONE', 'NINGUNO'],
    'VIDAS RESTANTES': ['LIVES LEFT', 'VIDAS RESTANTES'],
    'VIDA DO ROBÔ': ['ROBOT HEALTH', 'VIDA DEL ROBOT'],
    'BÔNUS VIDAS + TEMPO': ['LIVES + TIME BONUS', 'BONO VIDAS + TIEMPO'],
    'BÔNUS': ['BONUS', 'BONO'],
    'SÓ VENCENDO': ['ONLY IF YOU WIN', 'SOLO SI GANAS'],
    'PONTUAÇÃO': ['SCORE', 'PUNTUACIÓN'],
    'BRINDES': ['PRIZES', 'PREMIOS'],
    'QUASE LÁ!': ['ALMOST THERE!', 'CASI LO LOGRAS!'],
    'CONCLUA A FASE 1 PARA GANHAR A TATUAGEM DA JUSTICE!': ['CLEAR STAGE 1 TO WIN THE JUSTICE TATTOO!', 'COMPLETA LA FASE 1 PARA GANAR EL TATUAJE DE JUSTICE!'],
    'TATUAGEM': ['TATTOO', 'TATUAJE'],
    'CHAVEIRO': ['KEYCHAIN', 'LLAVERO'],
    'PIN': ['PIN', 'PIN'],
    'FASE 1': ['STAGE 1', 'FASE 1'],
    'FASE 2': ['STAGE 2', 'FASE 2'],
    'VENCER': ['WIN', 'GANAR'],
    'DESBLOQUEADO': ['UNLOCKED', 'DESBLOQUEADO'],
    'PIN DA JUSTICE': ['JUSTICE PIN', 'PIN DE JUSTICE'],
    'ENVIANDO PARA O RANKING...': ['SENDING TO RANKING...', 'ENVIANDO AL RANKING...'],
    'PONTUAÇÃO ENVIADA AO RANKING!': ['SCORE SENT TO RANKING!', 'PUNTUACIÓN ENVIADA AL RANKING!'],
    'SALVO NESTE APARELHO (SEM CONEXÃO)': ['SAVED ON THIS DEVICE (OFFLINE)', 'GUARDADO EN ESTE EQUIPO (SIN CONEXIÓN)'],
    'PONTUAÇÃO NÃO PÔDE SER SALVA': ['SCORE COULD NOT BE SAVED', 'NO SE PUDO GUARDAR LA PUNTUACIÓN'],
    'JOGAR DE NOVO': ['PLAY AGAIN', 'JUGAR OTRA VEZ'],
    'VER RANKING': ['SEE RANKING', 'VER RANKING'],
    'SAIR': ['EXIT', 'SALIR'],
    // ranking
    'JOGADORES': ['PLAYERS', 'JUGADORES'],
    'POR EQUIPE': ['BY TEAM', 'POR EQUIPO'],
    'JOGADOR': ['PLAYER', 'JUGADOR'],
    'PONTOS': ['POINTS', 'PUNTOS'],
    'SOMA DOS MELHORES': ['SUM OF BEST', 'SUMA DE MEJORES'],
    'AINDA NÃO HÁ PONTUAÇÕES. SEJA O PRIMEIRO!': ['NO SCORES YET. BE THE FIRST!', 'AÚN NO HAY PUNTUACIONES. SÉ EL PRIMERO!'],
    'AINDA NÃO HÁ EQUIPES NO RANKING.': ['NO TEAMS IN THE RANKING YET.', 'AÚN NO HAY EQUIPOS EN EL RANKING.'],
    'RANKING ONLINE': ['ONLINE RANKING', 'RANKING EN LÍNEA'],
    'RANKING LOCAL': ['LOCAL RANKING', 'RANKING LOCAL'],
    'CONECTANDO...': ['CONNECTING...', 'CONECTANDO...'],
    // arena
    'PEGUE PÓLEN E LANCE NA CÉLULA ACESA!': ['GRAB POLLEN AND SHOOT IT INTO THE LIT CELL!', 'TOMA POLEN Y LÁNZALO A LA CELDA ENCENDIDA!'],
    'SETAS/WASD MOVEM - ESPAÇO LANÇA': ['ARROWS/WASD MOVE - SPACE SHOOTS', 'FLECHAS/WASD MUEVEN - ESPACIO LANZA'],
    'DIRECIONAL MOVE - LANÇAR ARREMESSA': ['D-PAD MOVES - SHOOT LAUNCHES', 'CRUCETA MUEVE - LANZAR DISPARA'],
    'START+A: P1 ANDA - START+B: P2 Y LANÇA/B COLETA': ['START+A: P1 DRIVES - START+B: P2 Y SHOOT/B INTAKE', 'START+A: P1 MUEVE - START+B: P2 Y LANZA/B RECOGE'],
    'VAI!': ['GO!', 'YA!'],
    'TEMPO!': ['TIME!', 'TIEMPO!'],
    'TIPS': ['TIPS', 'TIPS'],
    'COMBO': ['COMBO', 'COMBO'],
    'x2 ATIVO!': ['x2 ON!', 'x2 ACTIVO!'],
    'x2 COM 5': ['x2 AT 5', 'x2 CON 5'],
    'CARGA': ['LOAD', 'CARGA'],
    'CÉLULA': ['CELL', 'CELDA'],
    '▲ CIMA': ['▲ TOP', '▲ ARRIBA'],
    '▼ BAIXO': ['▼ BOTTOM', '▼ ABAJO'],
    'TIP!': ['TIP!', 'TIP!'],
    'COMBO x2!': ['COMBO x2!', 'COMBO x2!'],
    'ÚLTIMOS 30 SEGUNDOS!': ['LAST 30 SECONDS!', 'ÚLTIMOS 30 SEGUNDOS!'],
    'ESTACIONE NA ÁREA VERMELHA!': ['PARK IN THE RED AREA!', 'ESTACIONA EN EL ÁREA ROJA!'],
    'SEM PÓLEN!': ['NO POLLEN!', 'SIN POLEN!'],
    'LONGE DEMAIS!': ['TOO FAR!', 'DEMASIADO LEJOS!'],
    'BATIDA!': ['CRASH!', 'CHOQUE!'],
    'CAIXA!': ['BOX!', 'CAJA!'],
    'ATORDOADO!': ['STUNNED!', 'ATURDIDO!'],
    'MAIOR COMBO': ['BEST COMBO', 'MEJOR COMBO'],
    'RECORDE PESSOAL': ['PERSONAL BEST', 'RÉCORD PERSONAL'],
    'ESTACIONAMENTO': ['PARKING', 'ESTACIONAMIENTO'],
    'NÃO': ['NO', 'NO'],
    'COLETOR ON': ['INTAKE ON', 'COLECTOR ON'],
    'B = COLETA': ['B = INTAKE', 'B = RECOGER'],
    'CONTROLE': ['CONTROLLER', 'CONTROL'],
    'NESTE LINK': ['HERE', 'AQUÍ']
  };

  // ---------- textos montados com números ou nomes ----------
  const P = [
    [/^(.+), SÓ VOCÊ PODE SALVAR O JUSTINO!$/, m => [m[1] + ', ONLY YOU CAN SAVE JUSTINO!', m[1] + ', SOLO TÚ PUEDES SALVAR A JUSTINO!']],
    [/^RANKING - (.+)$/, m => ['RANKING - ' + tr(m[1]), 'RANKING - ' + tr(m[1])]],
    [/^SEU RECORDE: (.*)$/, m => ['YOUR BEST: ' + m[1], 'TU RÉCORD: ' + m[1]]],
    [/^RECORDE A SUPERAR: (.*)$/, m => ['RECORD TO BEAT: ' + m[1], 'RÉCORD A SUPERAR: ' + m[1]]],
    [/^MISSÃO (\d+)$/, m => ['MISSION ' + m[1], 'MISIÓN ' + m[1]]],
    [/^ACERTO (\d+)\/5$/, m => ['HIT ' + m[1] + '/5', 'GOLPE ' + m[1] + '/5']],
    [/^NOVO PODER: (.+)$/, m => ['NEW POWER: ' + tr(m[1]), 'NUEVO PODER: ' + tr(m[1])]],
    [/^CAPA DA JUSTICE: TIRO TRIPLO \((.+)\)$/, m => ['JUSTICE CAPE: TRIPLE SHOT (' + tr(m[1]) + ')', 'CAPA DE JUSTICE: TIRO TRIPLE (' + tr(m[1]) + ')']],
    [/^BOTÃO PODER$/, () => ['POWER BUTTON', 'BOTÓN PODER']],
    [/^J OU ENTER$/, () => ['J OR ENTER', 'J O ENTER']],
    [/^TOQUE EM PODER PARA LANÇAR RAIOS \+ PULO DUPLO$/, () => ['TAP POWER TO SHOOT RAYS + DOUBLE JUMP', 'TOCA PODER PARA LANZAR RAYOS + DOBLE SALTO']],
    [/^APERTE J OU ENTER PARA LANÇAR RAIOS \+ PULO DUPLO$/, () => ['PRESS J OR ENTER TO SHOOT RAYS + DOUBLE JUMP', 'PULSA J O ENTER PARA LANZAR RAYOS + DOBLE SALTO']],
    [/^(\d+) DE (\d+)( ►)?$/, m => [m[1] + ' OF ' + m[2] + (m[3] || ''), m[1] + ' DE ' + m[2] + (m[3] || '')]],
    [/^ESTACIONADO! \+(\d+)$/, m => ['PARKED! +' + m[1], 'ESTACIONADO! +' + m[1]]],
    [/^3 PÓLENS = 1 TIP = (\d+) PTS - ESTACIONAR NO FIM = (\d+)$/, m => ['3 POLLEN = 1 TIP = ' + m[1] + ' PTS - PARK AT THE END = ' + m[2], '3 POLEN = 1 TIP = ' + m[1] + ' PTS - ESTACIONAR AL FINAL = ' + m[2]]],
    [/^CONTROLE (\d+) = P1 \(PILOTO\)$/, m => ['CONTROLLER ' + m[1] + ' = P1 (DRIVER)', 'CONTROL ' + m[1] + ' = P1 (PILOTO)']],
    [/^CONTROLE (\d+) = P2 \(MECANISMO\)$/, m => ['CONTROLLER ' + m[1] + ' = P2 (OPERATOR)', 'CONTROL ' + m[1] + ' = P2 (MECANISMO)']],
    [/^SOM: (LIGADO|DESLIGADO)$/, m => ['SOUND: ' + (m[1] === 'LIGADO' ? 'ON' : 'OFF'), 'SONIDO: ' + (m[1] === 'LIGADO' ? 'ACTIVADO' : 'APAGADO')]],
    [/^EFEITO TV ANTIGA: (LIGADO|DESLIGADO)$/, m => ['OLD TV EFFECT: ' + (m[1] === 'LIGADO' ? 'ON' : 'OFF'), 'EFECTO TV ANTIGUA: ' + (m[1] === 'LIGADO' ? 'SÍ' : 'NO')]],
    [/^IDIOMA: (.+)$/, m => ['LANGUAGE: ' + m[1], 'IDIOMA: ' + m[1]]],
    [/^TIPS x(\d+)$/, m => ['TIPS x' + m[1], 'TIPS x' + m[1]]]
  ];

  // ---------- idioma atual ----------
  const nav = (navigator.language || 'pt').slice(0, 2).toLowerCase();
  L.cur = J.settings.lang || (nav === 'en' ? 'en' : nav === 'es' ? 'es' : 'pt');
  let cache = new Map();
  function tr(s) {
    s = String(s);
    if (L.cur === 'pt' || !s) return s;
    const hit = cache.get(s); if (hit !== undefined) return hit;
    const idx = L.cur === 'en' ? 0 : 1;
    let out = s;
    if (T[s]) out = T[s][idx];
    else for (const [re, fn] of P) { const m = re.exec(s); if (m) { out = fn(m)[idx]; break; } }
    cache.set(s, out);
    return out;
  }
  J.tr = tr;
  L.set = function (code) {
    if (!L.names[code]) return;
    L.cur = code; J.settings.lang = code; J.saveSettings(); cache = new Map();
    document.documentElement.lang = code === 'pt' ? 'pt-BR' : code;
    L.applyDom();
    if (L.onChange) L.onChange();
  };
  L.next = () => L.set(L.order[(L.order.indexOf(L.cur) + 1) % L.order.length]);
  L.applyDom = function () {
    const rot = document.querySelector('#rotate p'); if (rot) rot.textContent = { pt: 'GIRE O CELULAR', en: 'ROTATE YOUR PHONE', es: 'GIRA EL CELULAR' }[L.cur];
    const ft = document.getElementById('fTeam'); if (ft) ft.placeholder = { pt: 'BUSCAR EQUIPE...', en: 'SEARCH TEAM...', es: 'BUSCAR EQUIPO...' }[L.cur];
  };
  L.domText = (key) => ({
    visitor: { pt: '★ VISITANTE (SEM EQUIPE)', en: '★ VISITOR (NO TEAM)', es: '★ VISITANTE (SIN EQUIPO)' },
    none: { pt: 'NENHUMA EQUIPE ENCONTRADA', en: 'NO TEAM FOUND', es: 'NINGÚN EQUIPO ENCONTRADO' }
  })[key][L.cur];

  // ---------- botões PT / EN / ES (abertura e cadastro) ----------
  L.pos = { x: 4, y: 3 }; // cada tela pode mudar onde os botões aparecem
  L.btnRect = i => ({ x: L.pos.x + i * 22, y: L.pos.y, w: 20, h: 12 });
  L.updateButtons = function () {
    for (let i = 0; i < 3; i++) if (J.hit(L.btnRect(i))) { if (L.order[i] !== L.cur) { L.set(L.order[i]); J.audio && J.audio.sfx('cursor'); } return true; }
    return false;
  };
  L.drawButtons = function () {
    L.order.forEach((code, i) => {
      const r = L.btnRect(i), on = code === L.cur;
      J.rect(r.x, r.y, r.w, r.h, on ? '#e8243c' : 'rgba(10,14,40,0.75)');
      J.rect(r.x, r.y + r.h - 1, r.w, 1, on ? '#fff' : '#3a4480');
      J.text(code.toUpperCase(), r.x + r.w / 2, r.y + 3, { align: 'center', color: on ? '#fff' : '#8a94c8' });
    });
  };
  document.addEventListener('DOMContentLoaded', L.applyDom);
  L.applyDom();
})();
