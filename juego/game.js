(() => {
  'use strict';

  const LOGICAL_W = 480;
  const LOGICAL_H = 620;
  const LANE_COUNT = 4;
  const LANE_W = LOGICAL_W / LANE_COUNT; // 120
  const DOCK_H = 84;
  const DOCK_Y = LOGICAL_H - DOCK_H; // 536
  const COLLAPSE_Y = 74;
  const DOC_W = 104;
  const DOC_H = 56;
  const STACK_H = 44;
  const KAITO_SLOWMO_DURATION = 6.5;
  const POWERUP_LIFETIME = 8.5;
  const STORAGE_KEY = 'kairos_drop_best_score_v1';

  const LANES = [
    {
      id: 0,
      name: 'FACTURAS',
      dest: '→ ERP',
      icon: '🧾',
      color: '#0284c7',
      tint: '#e0f2fe',
      border: '#7dd3fc',
    },
    {
      id: 1,
      name: 'ALBARANES',
      dest: '→ PMS',
      icon: '📦',
      color: '#059669',
      tint: '#d1fae5',
      border: '#6ee7b7',
    },
    {
      id: 2,
      name: 'CONTRATOS',
      dest: '→ Archivo IA',
      icon: '📄',
      color: '#4f46e5',
      tint: '#e0e7ff',
      border: '#a5b4fc',
    },
    {
      id: 3,
      name: 'EXCEPCIONES',
      dest: '→ Revisión',
      icon: '⚠️',
      color: '#d97706',
      tint: '#fef3c7',
      border: '#fcd34d',
    },
  ];

  // Pool de documentos realistas (Kairós IA + Kaito)
  const DOC_POOL = [
    // Facturas -> 0
    { lane: 0, type: 'FACTURA', title: 'Lavandería #418', sub: '1.420 € · OK', eur: 0 },
    { lane: 0, type: 'FACTURA', title: 'Suministros #902', sub: '860 € · Verificada', eur: 0 },
    { lane: 0, type: 'FACTURA', title: 'Energía #309', sub: '1.150 € · Tarifa OK', eur: 0 },
    { lane: 0, type: 'FACTURA', title: 'Catering #612', sub: '2.140 € · Conciliada', eur: 0 },
    // Albaranes -> 1
    { lane: 1, type: 'ALBARÁN', title: 'Bodegas #104', sub: '24 cajas · Completo', eur: 0 },
    { lane: 1, type: 'ALBARÁN', title: 'Huerta Balear #88', sub: '120 kg · Recibido', eur: 0 },
    { lane: 1, type: 'ALBARÁN', title: 'Amenities #315', sub: '40 lotes · OK', eur: 0 },
    { lane: 1, type: 'ALBARÁN', title: 'Lencería #220', sub: '18 sacas · PMS OK', eur: 0 },
    // Contratos -> 2
    { lane: 2, type: 'CONTRATO', title: 'Turoperador Norte', sub: 'Anexo tarifario · P.4', eur: 0 },
    { lane: 2, type: 'CONTRATO', title: 'Mto. Clima 2026', sub: 'Cuota fija · Indexado', eur: 0 },
    { lane: 2, type: 'CONTRATO', title: 'Acuerdo Marco', sub: 'Rappel 4% · Pág. 12', eur: 0 },
    { lane: 2, type: 'CONTRATO', title: 'Póliza Hotel Sol', sub: 'Vence en 60 días', eur: 0 },
    // Excepciones / Anomalías -> 3
    { lane: 3, type: 'EXCEPCIÓN', title: 'Sobrecoste +650 €', sub: 'Factura ≠ Albarán', eur: 650 },
    { lane: 3, type: 'EXCEPCIÓN', title: 'Factura Duplicada', sub: 'Ya en ERP (2.400 €)', eur: 2400 },
    { lane: 3, type: 'EXCEPCIÓN', title: 'Faltan 8 cajas', sub: 'Albarán incompleto', eur: 320 },
    { lane: 3, type: 'EXCEPCIÓN', title: 'Preaviso 48h', sub: 'Cláusula pág. 14', eur: 1200 },
    { lane: 3, type: 'EXCEPCIÓN', title: 'Bloqueo RGPD Rol', sub: 'Sin permiso salarios', eur: 500 },
    { lane: 3, type: 'EXCEPCIÓN', title: 'Anomalía PMS', sub: 'Fuga tarifa (-890 €)', eur: 890 },
  ];

  // Efectos de sonido sintetizados (Web Audio API)
  const SoundFX = (() => {
    let enabled = true;
    let ctx = null;

    function getCtx() {
      if (!enabled) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    function tone(freq, dur, type = 'sine', gainVal = 0.05, delay = 0) {
      const c = getCtx();
      if (!c) return;
      try {
        const t = c.currentTime + delay;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(gainVal, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      } catch (_) {}
    }

    return {
      toggle: () => {
        enabled = !enabled;
        return enabled;
      },
      move: () => tone(420, 0.035, 'sine', 0.02, 0),
      placeOk: (combo) => {
        const base = 520 + Math.min(combo, 5) * 45;
        tone(base, 0.08, 'sine', 0.05, 0);
        tone(base * 1.33, 0.1, 'sine', 0.05, 0.05);
      },
      placeBad: () => {
        tone(190, 0.14, 'triangle', 0.06, 0);
        tone(145, 0.18, 'triangle', 0.05, 0.09);
      },
      kairosLaser: () => {
        tone(587.33, 0.07, 'sine', 0.05, 0);
        tone(880, 0.09, 'sine', 0.05, 0.05);
        tone(1174.66, 0.16, 'sine', 0.06, 0.1);
      },
      kaitoSlow: () => {
        tone(440, 0.14, 'sine', 0.045, 0);
        tone(329.63, 0.22, 'sine', 0.05, 0.08);
      },
      gameOver: () => {
        tone(330, 0.14, 'triangle', 0.05, 0);
        tone(262, 0.16, 'triangle', 0.05, 0.12);
        tone(196, 0.28, 'triangle', 0.05, 0.24);
      },
    };
  })();

  // Precarga de imágenes reales (Kaito avatar y logo Kairós K)
  const assets = {
    kairosImg: new Image(),
    kairosReady: false,
    kaitoImg: new Image(),
    kaitoReady: false,
  };
  assets.kairosImg.onload = () => {
    assets.kairosReady = true;
  };
  assets.kairosImg.src = 'assets/kairos_k.svg';

  assets.kaitoImg.onload = () => {
    assets.kaitoReady = true;
  };
  assets.kaitoImg.src = 'assets/kaito_avatar.png';

  // Referencias DOM
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const els = {
    overlayIntro: document.getElementById('overlay-intro'),
    overlayGameover: document.getElementById('overlay-gameover'),
    btnStart: document.getElementById('btn-start'),
    btnReplay: document.getElementById('btn-replay'),
    btnCopy: document.getElementById('btn-copy'),
    btnSound: document.getElementById('btn-sound'),
    soundIcon: document.getElementById('sound-icon'),

    ctrlLeft: document.getElementById('ctrl-left'),
    ctrlDrop: document.getElementById('ctrl-drop'),
    ctrlRight: document.getElementById('ctrl-right'),

    hudScore: document.getElementById('hud-score'),
    hudDocs: document.getElementById('hud-docs'),
    hudEur: document.getElementById('hud-eur'),
    hudCombo: document.getElementById('hud-combo'),
    hudBest: document.getElementById('hud-best'),
    badgeLevel: document.getElementById('badge-level'),

    nextPreview: document.getElementById('next-preview'),
    nextType: document.getElementById('next-type'),
    nextTitle: document.getElementById('next-title'),
    nextDest: document.getElementById('next-dest'),

    sideBtnKairos: document.getElementById('side-btn-kairos'),
    sideBtnKaito: document.getElementById('side-btn-kaito'),
    statusKairos: document.getElementById('status-kairos'),
    statusKaito: document.getElementById('status-kaito'),
    kaitoSlowmoWrap: document.getElementById('kaito-slowmo-wrap'),
    kaitoSlowmoBar: document.getElementById('kaito-slowmo-bar'),
    liveLog: document.getElementById('live-log'),

    resRank: document.getElementById('res-rank'),
    resSummary: document.getElementById('res-summary'),
    resScore: document.getElementById('res-score'),
    resBest: document.getElementById('res-best'),
    resDocs: document.getElementById('res-docs'),
    resEur: document.getElementById('res-eur'),
    resKairos: document.getElementById('res-kairos'),
    resKaito: document.getElementById('res-kaito'),
  };

  function formatEur(n) {
    return `${Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' })} €`;
  }

  function loadBestScore() {
    try {
      return Number(localStorage.getItem(STORAGE_KEY) || 0);
    } catch (_) {
      return 0;
    }
  }

  function saveBestScore(val) {
    try {
      localStorage.setItem(STORAGE_KEY, String(val));
    } catch (_) {}
  }

  // Estado del juego 2D
  const state = {
    mode: 'intro', // 'intro' | 'playing' | 'gameover'
    time: 0,
    lastTs: 0,
    score: 0,
    bestScore: loadBestScore(),
    level: 1,
    docsPlaced: 0,
    eurProtected: 0,
    combo: 1,
    kairosUses: 0,
    kaitoUses: 0,

    // 4 columnas de bloques atascados (cada elemento es un objeto doc)
    stacks: [[], [], [], []],
    cleanStreakPerLane: [0, 0, 0, 0],

    deck: [],
    activeDoc: null,
    nextDoc: null,
    softDropping: false,

    // Power-ups flotantes activos en el canvas
    powerups: [],
    nextKairosIn: 5.5,
    nextKaitoIn: 11.5,
    kaitoSlowRemain: 0,

    // Efectos visuales 2D
    particles: [],
    floatingTexts: [],
    beams: [],
    sweepY: null,
    shakeTimer: 0,
  };

  // Ajuste de nitidez HiDPI / Retina
  function resizeCanvasHiDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvasHiDPI();
  window.addEventListener('resize', resizeCanvasHiDPI);

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function drawDocTemplate() {
    if (state.deck.length === 0) state.deck = shuffle(DOC_POOL);
    return { ...state.deck.pop() };
  }

  function spawnNextActiveDoc() {
    const tpl = state.nextDoc || drawDocTemplate();
    state.nextDoc = drawDocTemplate();

    // Empieza en una columna aleatoria (preferentemente distinta de su destino para fomentar interacción)
    let startCol = Math.floor(Math.random() * LANE_COUNT);
    if (startCol === tpl.lane && Math.random() < 0.72) {
      startCol = (startCol + 1 + Math.floor(Math.random() * 3)) % LANE_COUNT;
    }

    state.activeDoc = {
      ...tpl,
      col: startCol,
      visualX: startCol * LANE_W + (LANE_W - DOC_W) / 2,
      y: 12,
    };
    state.softDropping = false;
    updateNextPreview();
  }

  function getLandingY(col) {
    const stackCount = state.stacks[col].length;
    return DOCK_Y - stackCount * STACK_H - DOC_H;
  }

  function getFallSpeed() {
    const base = 78 + (state.level - 1) * 16;
    const capped = Math.min(215, base);
    const mult = state.kaitoSlowRemain > 0 ? 0.32 : 1;
    const dropBonus = state.softDropping ? 3.8 : 1;
    return capped * mult * dropBonus;
  }

  function pushLog(text, variant = '') {
    const li = document.createElement('li');
    li.className = `log-item ${variant}`.trim();
    li.textContent = text;
    els.liveLog.prepend(li);
    while (els.liveLog.children.length > 4) {
      els.liveLog.removeChild(els.liveLog.lastChild);
    }
  }

  function spawnParticles(x, y, color, count = 16) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 55 + Math.random() * 140;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 3 + Math.random() * 4,
        color,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.75,
      });
    }
  }

  function addFloatingText(x, y, text, color = '#0f172a') {
    state.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  // ==================== INICIO Y REINICIO ====================

  function startGame() {
    state.mode = 'playing';
    state.time = 0;
    state.score = 0;
    state.level = 1;
    state.docsPlaced = 0;
    state.eurProtected = 0;
    state.combo = 1;
    state.kairosUses = 0;
    state.kaitoUses = 0;
    state.stacks = [[], [], [], []];
    state.cleanStreakPerLane = [0, 0, 0, 0];
    state.deck = shuffle(DOC_POOL);
    state.nextDoc = drawDocTemplate();
    state.powerups = [];
    state.nextKairosIn = 5.0;
    state.nextKaitoIn = 10.5;
    state.kaitoSlowRemain = 0;
    state.particles = [];
    state.floatingTexts = [];
    state.beams = [];
    state.sweepY = null;
    state.shakeTimer = 0;

    els.overlayIntro.classList.add('hidden');
    els.overlayGameover.classList.add('hidden');
    els.liveLog.innerHTML = '';
    pushLog('Partida iniciada. Clasifica cada documento en su columna.', '');

    spawnNextActiveDoc();
    syncSidebarHUD();
  }

  function triggerGameOver() {
    state.mode = 'gameover';
    SoundFX.gameOver();
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      saveBestScore(state.bestScore);
    }

    let rank = '🧭 OPERADOR EN TRANSICIÓN';
    if (state.docsPlaced >= 30 && state.kairosUses + state.kaitoUses >= 3) {
      rank = '🏆 ARQUITECTO DEL DATO E IA';
    } else if (state.docsPlaced >= 18) {
      rank = '📊 DIRECTOR DATA-DRIVEN';
    } else if (state.docsPlaced >= 10) {
      rank = '⚡ GESTOR CONECTADO';
    }

    els.resRank.textContent = rank;
    els.resSummary.textContent = `Clasificaste ${state.docsPlaced} documentos, protegiste ${formatEur(
      state.eurProtected
    )} y usaste ${state.kairosUses} veces a Kairós y ${state.kaitoUses} veces a Kaito.`;
    els.resScore.textContent = state.score.toLocaleString('es-ES');
    els.resBest.textContent = state.bestScore.toLocaleString('es-ES');
    els.resDocs.textContent = String(state.docsPlaced);
    els.resEur.textContent = formatEur(state.eurProtected);
    els.resKairos.textContent = String(state.kairosUses);
    els.resKaito.textContent = String(state.kaitoUses);

    syncSidebarHUD();
    els.overlayGameover.classList.remove('hidden');
  }

  // ==================== COLOCACIÓN Y PODERES ====================

  function moveActiveLane(delta) {
    if (state.mode !== 'playing' || !state.activeDoc) return;
    const nextCol = Math.max(0, Math.min(LANE_COUNT - 1, state.activeDoc.col + delta));
    if (nextCol !== state.activeDoc.col) {
      state.activeDoc.col = nextCol;
      SoundFX.move();
    }
  }

  function setActiveLane(col) {
    if (state.mode !== 'playing' || !state.activeDoc) return;
    const clamped = Math.max(0, Math.min(LANE_COUNT - 1, col));
    if (clamped !== state.activeDoc.col) {
      state.activeDoc.col = clamped;
      SoundFX.move();
    }
  }

  function hardDrop() {
    if (state.mode !== 'playing' || !state.activeDoc) return;
    const doc = state.activeDoc;
    const landY = getLandingY(doc.col);
    doc.y = landY;
    resolveLanding(doc, false);
  }

  function resolveLanding(doc, byKairos = false) {
    const col = doc.col;
    const targetCol = doc.lane;
    const laneMeta = LANES[targetCol];
    const cx = col * LANE_W + LANE_W / 2;
    const cy = Math.min(DOCK_Y - 20, doc.y + DOC_H / 2);

    if (col === targetCol || byKairos) {
      const ptsBase = byKairos ? 200 : 100;
      const gained = ptsBase * state.combo;
      state.score += gained;
      state.docsPlaced += 1;
      state.level = Math.min(10, 1 + Math.floor(state.docsPlaced / 8));
      state.combo = Math.min(5, state.combo + 1);

      if (doc.eur > 0) {
        state.eurProtected += doc.eur;
      } else if (byKairos) {
        state.eurProtected += 120;
      }

      // Desatascar 1 bloque si encadenas 2 aciertos en esa columna
      if (!byKairos && state.stacks[col].length > 0) {
        state.cleanStreakPerLane[col] += 1;
        if (state.cleanStreakPerLane[col] >= 2) {
          state.stacks[col].pop();
          state.cleanStreakPerLane[col] = 0;
          addFloatingText(cx, cy - 26, '✓ 1 error desbloqueado', '#059669');
        }
      }

      SoundFX.placeOk(state.combo);
      spawnParticles(cx, cy, byKairos ? '#008f8c' : laneMeta.color, 18);
      addFloatingText(
        cx,
        cy,
        byKairos ? `⚡ KAIRÓS +${gained}` : `+${gained} · ${laneMeta.dest}`,
        byKairos ? '#008f8c' : laneMeta.color
      );

      if (byKairos) {
        pushLog(
          `⚡ Kairós colocó «${doc.title}» al instante en ${laneMeta.name} y limpió 1 fila de atascos.`,
          'log-kairos'
        );
      } else if (doc.eur > 0) {
        pushLog(`✓ Excepción «${doc.title}» frenada (+${formatEur(doc.eur)}).`, '');
      }
    } else {
      // Columna incorrecta: apila un bloque de error estilo Tetris
      state.combo = 1;
      state.cleanStreakPerLane[col] = 0;
      state.stacks[col].push({
        title: doc.title,
        expected: laneMeta.name,
      });
      state.shakeTimer = 0.28;
      SoundFX.placeBad();
      spawnParticles(cx, cy, '#ef4444', 12);
      addFloatingText(cx, cy - 8, `✕ Era ${laneMeta.name}`, '#dc2626');
      pushLog(
        `✕ «${doc.title}» atascado en ${LANES[col].name} (correspondía a ${laneMeta.name}).`,
        'log-err'
      );

      // Comprobar si alcanza línea de colapso
      const topY = DOCK_Y - state.stacks[col].length * STACK_H;
      if (topY <= COLLAPSE_Y) {
        state.activeDoc = null;
        syncSidebarHUD();
        triggerGameOver();
        return;
      }
    }

    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      saveBestScore(state.bestScore);
    }

    spawnNextActiveDoc();
    syncSidebarHUD();
  }

  function spawnPowerup(kind) {
    // Evitar duplicar el mismo tipo en pantalla
    if (state.powerups.some((p) => p.kind === kind)) return;
    const x = 86 + Math.random() * (LOGICAL_W - 172);
    const y = 135 + Math.random() * 195;
    state.powerups.push({
      kind, // 'kairos' | 'kaito'
      x,
      baseX: x,
      y,
      baseY: y,
      radius: kind === 'kairos' ? 31 : 33,
      phase: Math.random() * Math.PI * 2,
      life: POWERUP_LIFETIME,
      maxLife: POWERUP_LIFETIME,
    });
    syncSidebarHUD();
  }

  function activatePowerup(kind, fromX = null, fromY = null) {
    const idx = state.powerups.findIndex((p) => p.kind === kind);
    if (idx === -1) return false;

    const p = state.powerups[idx];
    const px = fromX ?? p.x;
    const py = fromY ?? p.y;
    state.powerups.splice(idx, 1);

    if (kind === 'kairos') {
      state.kairosUses += 1;
      SoundFX.kairosLaser();

      // Limpia 1 fila inferior de bloques erróneos en todas las columnas (efecto Tetris!)
      let clearedErrors = 0;
      for (let c = 0; c < LANE_COUNT; c++) {
        if (state.stacks[c].length > 0) {
          state.stacks[c].shift();
          clearedErrors += 1;
        }
      }
      if (clearedErrors > 0) {
        state.sweepY = DOCK_Y - 12;
      }

      if (state.activeDoc) {
        const doc = state.activeDoc;
        const targetX = doc.lane * LANE_W + LANE_W / 2;
        const targetY = DOCK_Y - 26;
        state.beams.push({
          x1: px,
          y1: py,
          x2: doc.visualX + DOC_W / 2,
          y2: doc.y + DOC_H / 2,
          x3: targetX,
          y3: targetY,
          life: 0.45,
          maxLife: 0.45,
        });
        doc.col = doc.lane;
        doc.visualX = doc.lane * LANE_W + (LANE_W - DOC_W) / 2;
        doc.y = getLandingY(doc.lane);
        resolveLanding(doc, true);
      } else {
        syncSidebarHUD();
      }
      return true;
    }

    if (kind === 'kaito') {
      state.kaitoUses += 1;
      state.kaitoSlowRemain = KAITO_SLOWMO_DURATION;
      SoundFX.kaitoSlow();
      spawnParticles(px, py, '#528099', 18);
      addFloatingText(px, py - 10, '🧠 KAITO · CÁMARA LENTA', '#0369a1');
      pushLog(
        '🧠 Kaito activado: velocidad reducida al 32% y guía visual hacia el destino exacto.',
        'log-kaito'
      );
      syncSidebarHUD();
      return true;
    }

    return false;
  }

  // ==================== BUCLE PRINCIPAL ====================

  function update(dt) {
    state.time += dt;

    if (state.shakeTimer > 0) {
      state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    }

    // Partículas y textos flotantes
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 34 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    for (let i = state.beams.length - 1; i >= 0; i--) {
      state.beams[i].life -= dt;
      if (state.beams[i].life <= 0) state.beams.splice(i, 1);
    }

    if (state.sweepY !== null) {
      state.sweepY -= 380 * dt;
      if (state.sweepY < COLLAPSE_Y) state.sweepY = null;
    }

    if (state.mode !== 'playing') return;

    // Temporizador cámara lenta Kaito
    if (state.kaitoSlowRemain > 0) {
      state.kaitoSlowRemain = Math.max(0, state.kaitoSlowRemain - dt);
      const pct = (state.kaitoSlowRemain / KAITO_SLOWMO_DURATION) * 100;
      els.kaitoSlowmoWrap.classList.remove('hidden');
      els.kaitoSlowmoBar.style.width = `${pct}%`;
      els.statusKaito.textContent = `${state.kaitoSlowRemain.toFixed(1)} s`;
      if (state.kaitoSlowRemain === 0) {
        syncSidebarHUD();
      }
    }

    // Generación periódica de poderes flotantes Kairós y Kaito
    state.nextKairosIn -= dt;
    if (state.nextKairosIn <= 0) {
      spawnPowerup('kairos');
      const totalJammed = state.stacks.reduce((acc, s) => acc + s.length, 0);
      state.nextKairosIn = totalJammed > 0 ? 10.5 : 13.0;
    }

    state.nextKaitoIn -= dt;
    if (state.nextKaitoIn <= 0) {
      spawnPowerup('kaito');
      state.nextKaitoIn = 14.0;
    }

    // Movimiento flotante de power-ups
    for (let i = state.powerups.length - 1; i >= 0; i--) {
      const p = state.powerups[i];
      p.phase += dt * 2.4;
      p.x = p.baseX + Math.sin(p.phase) * 26;
      p.y = p.baseY + Math.cos(p.phase * 1.3) * 16;
      p.life -= dt;
      if (p.life <= 0) {
        state.powerups.splice(i, 1);
        syncSidebarHUD();
      }
    }

    // Caída del documento activo
    if (state.activeDoc) {
      const doc = state.activeDoc;
      const targetX = doc.col * LANE_W + (LANE_W - DOC_W) / 2;
      doc.visualX += (targetX - doc.visualX) * Math.min(1, dt * 18);

      doc.y += getFallSpeed() * dt;
      const landY = getLandingY(doc.col);
      if (doc.y >= landY) {
        doc.y = landY;
        resolveLanding(doc, false);
      }
    }
  }

  // ==================== RENDERIZADO 2D CANVAS ====================

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function render() {
    ctx.save();
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Temblor leve al cometer error
    if (state.shakeTimer > 0) {
      const mag = state.shakeTimer * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Fondo arquitectónico con rejilla
    ctx.fillStyle = state.kaitoSlowRemain > 0 ? '#f0f7fc' : '#f8fafc';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= LOGICAL_W; gx += 30) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, DOCK_Y);
      ctx.stroke();
    }
    for (let gy = 0; gy <= DOCK_Y; gy += 30) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(LOGICAL_W, gy);
      ctx.stroke();
    }

    // Resaltado columna activa + guía inteligente de Kaito
    if (state.mode === 'playing' && state.activeDoc) {
      const col = state.activeDoc.col;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.035)';
      ctx.fillRect(col * LANE_W, 0, LANE_W, DOCK_Y);

      if (state.kaitoSlowRemain > 0) {
        const target = state.activeDoc.lane;
        const pulse = 0.12 + 0.06 * Math.sin(state.time * 7);
        ctx.fillStyle = `rgba(2, 132, 199, ${pulse})`;
        ctx.fillRect(target * LANE_W + 2, 0, LANE_W - 4, DOCK_Y);

        // Banner guía Kaito en cabecera de columna destino
        ctx.fillStyle = '#0369a1';
        drawRoundedRect(target * LANE_W + 8, 12, LANE_W - 16, 24, 6);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KAITO GUÍA ↓', target * LANE_W + LANE_W / 2, 28);
      }
    }

    // Separadores de carriles
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    for (let i = 1; i < LANE_COUNT; i++) {
      ctx.beginPath();
      ctx.moveTo(i * LANE_W, 0);
      ctx.lineTo(i * LANE_W, DOCK_Y);
      ctx.stroke();
    }

    // Línea de colapso superior
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, COLLAPSE_Y);
    ctx.lineTo(LOGICAL_W, COLLAPSE_Y);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(220, 38, 38, 0.72)';
    ctx.font = '700 9.5px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('LÍNEA DE COLAPSO', LOGICAL_W - 10, COLLAPSE_Y - 6);

    // Bloques atascados estilo Tetris
    for (let c = 0; c < LANE_COUNT; c++) {
      const stack = state.stacks[c];
      for (let i = 0; i < stack.length; i++) {
        const blk = stack[i];
        const bx = c * LANE_W + 8;
        const by = DOCK_Y - (i + 1) * STACK_H + 3;
        const bw = LANE_W - 16;
        const bh = STACK_H - 6;

        ctx.fillStyle = '#fee2e2';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        drawRoundedRect(bx, by, bw, bh, 7);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#991b1b';
        ctx.font = '700 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(blk.title, bx + bw / 2, by + 16);
        ctx.fillStyle = '#b91c1c';
        ctx.font = '600 9px Inter, sans-serif';
        ctx.fillText(`Era ${blk.expected}`, bx + bw / 2, by + 29);
      }
    }

    // Barrido horizontal de Kairós al limpiar fila
    if (state.sweepY !== null) {
      const grad = ctx.createLinearGradient(0, state.sweepY - 12, 0, state.sweepY + 12);
      grad.addColorStop(0, 'rgba(0, 143, 140, 0)');
      grad.addColorStop(0.5, 'rgba(0, 143, 140, 0.55)');
      grad.addColorStop(1, 'rgba(0, 143, 140, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, state.sweepY - 12, LOGICAL_W, 24);
    }

    // Proyección fantasma + documento cayendo
    if (state.mode === 'playing' && state.activeDoc) {
      const doc = state.activeDoc;
      const laneMeta = LANES[doc.lane];
      const ghostX = doc.col * LANE_W + (LANE_W - DOC_W) / 2;
      const ghostY = getLandingY(doc.col);

      // Sombra guía fantasma
      if (ghostY > doc.y + 8) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = doc.col === doc.lane ? laneMeta.color : '#94a3b8';
        ctx.lineWidth = 1.5;
        drawRoundedRect(ghostX, ghostY, DOC_W, DOC_H, 8);
        ctx.stroke();
        ctx.restore();
      }

      drawDocumentSprite(doc.visualX, doc.y, doc, laneMeta);
    }

    // Bandeja inferior de destinos (Dock)
    drawDockBar();

    // Rayo láser de Kairós IA
    for (const b of state.beams) {
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.strokeStyle = `rgba(0, 143, 140, ${alpha})`;
      ctx.lineWidth = 5 * alpha + 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.lineTo(b.x3, b.y3);
      ctx.stroke();
      ctx.restore();
    }

    // Power-ups flotantes (Logo Kairós + Avatar Kaito)
    for (const p of state.powerups) {
      drawPowerupBadge(p);
    }

    // Partículas
    for (const pt of state.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Textos flotantes
    for (const ft of state.floatingTexts) {
      const alpha = Math.max(0, ft.life / ft.maxLife);
      ctx.globalAlpha = alpha;
      ctx.font = '800 12.5px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    // Marco brillante cuando Kaito Slow-Mo está activo
    if (state.kaitoSlowRemain > 0) {
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.65)';
      ctx.lineWidth = 5;
      ctx.strokeRect(2.5, 2.5, LOGICAL_W - 5, LOGICAL_H - 5);

      ctx.fillStyle = '#0369a1';
      drawRoundedRect(12, 12, 178, 24, 999);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10.5px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`🧠 KAITO SLOW-MO · ${state.kaitoSlowRemain.toFixed(1)}s`, 22, 28);
    }

    ctx.restore();
  }

  function drawDocumentSprite(x, y, doc, laneMeta) {
    ctx.save();
    // Sombra
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    drawRoundedRect(x + 2, y + 4, DOC_W, DOC_H, 8);
    ctx.fill();

    // Cuerpo del papel
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = laneMeta.color;
    ctx.lineWidth = 2;
    drawRoundedRect(x, y, DOC_W, DOC_H, 8);
    ctx.fill();
    ctx.stroke();

    // Banda lateral de categoría
    ctx.fillStyle = laneMeta.color;
    drawRoundedRect(x, y, 7, DOC_H, [8, 0, 0, 8]);
    ctx.fill();

    // Esquina doblada decorativa
    ctx.fillStyle = laneMeta.tint;
    ctx.beginPath();
    ctx.moveTo(x + DOC_W - 14, y);
    ctx.lineTo(x + DOC_W, y + 14);
    ctx.lineTo(x + DOC_W - 14, y + 14);
    ctx.closePath();
    ctx.fill();

    // Etiqueta de tipo
    ctx.fillStyle = laneMeta.color;
    ctx.font = '800 9px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(doc.type, x + 13, y + 16);

    // Título corto
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 10.5px Inter, sans-serif';
    ctx.fillText(doc.title, x + 13, y + 32);

    // Subtítulo
    ctx.fillStyle = '#475569';
    ctx.font = '600 9.5px Inter, sans-serif';
    ctx.fillText(doc.sub, x + 13, y + 46);
    ctx.restore();
  }

  function drawDockBar() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, DOCK_Y, LOGICAL_W, DOCK_H);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, DOCK_Y);
    ctx.lineTo(LOGICAL_W, DOCK_Y);
    ctx.stroke();

    const activeCol = state.activeDoc ? state.activeDoc.col : -1;

    for (let i = 0; i < LANE_COUNT; i++) {
      const lane = LANES[i];
      const lx = i * LANE_W + 6;
      const ly = DOCK_Y + 8;
      const lw = LANE_W - 12;
      const lh = DOCK_H - 16;
      const isSelected = i === activeCol && state.mode === 'playing';

      ctx.fillStyle = lane.tint;
      ctx.strokeStyle = isSelected ? lane.color : lane.border;
      ctx.lineWidth = isSelected ? 2.5 : 1.5;
      drawRoundedRect(lx, ly, lw, lh, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '18px sans-serif';
      ctx.fillText(lane.icon, lx + lw / 2, ly + 25);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 10px Inter, sans-serif';
      ctx.fillText(lane.name, lx + lw / 2, ly + 43);

      ctx.fillStyle = lane.color;
      ctx.font = '700 9.5px Inter, sans-serif';
      ctx.fillText(lane.dest, lx + lw / 2, ly + 57);
    }
  }

  function drawPowerupBadge(p) {
    const isKairos = p.kind === 'kairos';
    const primary = isKairos ? '#008f8c' : '#528099';
    const pulse = 1 + 0.08 * Math.sin(state.time * 7);
    const r = p.radius;

    ctx.save();
    // Halo pulsante exterior
    ctx.beginPath();
    ctx.arc(p.x, p.y, (r + 8) * pulse, 0, Math.PI * 2);
    ctx.fillStyle = isKairos ? 'rgba(0, 143, 140, 0.18)' : 'rgba(2, 132, 199, 0.18)';
    ctx.fill();

    // Arco de tiempo restante del power-up
    const frac = Math.max(0, p.life / p.maxLife);
    ctx.beginPath();
    ctx.arc(p.x, p.y, r + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Círculo blanco de soporte
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = primary;
    ctx.stroke();

    // Dibujo del logo real / avatar real dentro del círculo
    if (isKairos) {
      if (assets.kairosReady) {
        ctx.drawImage(assets.kairosImg, p.x - 21, p.y - 18, 42, 36);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.font = '800 20px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('K', p.x, p.y + 7);
      }
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, r - 2, 0, Math.PI * 2);
      ctx.clip();
      if (assets.kaitoReady) {
        ctx.drawImage(assets.kaitoImg, p.x - (r - 2), p.y - (r - 2), (r - 2) * 2, (r - 2) * 2);
      } else {
        ctx.fillStyle = '#528099';
        ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      }
      ctx.restore();
    }

    // Etiqueta llamativa debajo
    const label = isKairos ? '⚡ PULSA KAIRÓS' : '🧠 PULSA KAITO';
    ctx.fillStyle = primary;
    drawRoundedRect(p.x - 48, p.y + r + 5, 96, 18, 999);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 9px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, p.x, p.y + r + 17);

    ctx.restore();
  }

  // ==================== SINCRONIZACIÓN UI LATERAL ====================

  function updateNextPreview() {
    if (!state.nextDoc) return;
    const laneMeta = LANES[state.nextDoc.lane];
    els.nextPreview.style.borderLeftColor = laneMeta.color;
    els.nextType.textContent = state.nextDoc.type;
    els.nextType.style.color = laneMeta.color;
    els.nextTitle.textContent = `${state.nextDoc.title} · ${state.nextDoc.sub}`;
    els.nextDest.textContent = `Destino: ${laneMeta.name} (${laneMeta.dest})`;
  }

  function syncSidebarHUD() {
    els.hudScore.textContent = state.score.toLocaleString('es-ES');
    els.hudDocs.textContent = String(state.docsPlaced);
    els.hudEur.textContent = formatEur(state.eurProtected);
    els.hudCombo.textContent = `x${state.combo}`;
    els.hudBest.textContent = `${state.bestScore.toLocaleString('es-ES')} pts`;
    els.badgeLevel.textContent = `Nivel ${state.level}`;

    const kairosVisible = state.powerups.some((p) => p.kind === 'kairos');
    const kaitoVisible = state.powerups.some((p) => p.kind === 'kaito');

    els.sideBtnKairos.disabled = !kairosVisible;
    els.sideBtnKairos.classList.toggle('is-ready', kairosVisible);
    els.statusKairos.textContent = kairosVisible ? '¡PULSA!' : 'En espera';

    els.sideBtnKaito.disabled = !kaitoVisible;
    els.sideBtnKaito.classList.toggle('is-ready', kaitoVisible);
    if (state.kaitoSlowRemain > 0) {
      els.statusKaito.textContent = `${state.kaitoSlowRemain.toFixed(1)} s`;
      els.kaitoSlowmoWrap.classList.remove('hidden');
    } else {
      els.kaitoSlowmoWrap.classList.add('hidden');
      els.statusKaito.textContent = kaitoVisible ? '¡PULSA!' : 'En espera';
    }
  }

  // ==================== ENTRADA USUARIO (RATÓN, TÁCTIL, TECLADO) ====================

  canvas.addEventListener('pointerdown', (e) => {
    if (state.mode !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    const y = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;

    // 1) Comprobar primero si se pulsó un poder flotante (con margen táctil generoso)
    for (let i = state.powerups.length - 1; i >= 0; i--) {
      const p = state.powerups[i];
      const dist = Math.hypot(x - p.x, y - p.y);
      if (dist <= p.radius + 16) {
        activatePowerup(p.kind, p.x, p.y);
        return;
      }
    }

    // 2) Si toca el dock inferior en la columna ya seleccionada, acelera/suelta; si no, mueve columna
    const clickedCol = Math.max(0, Math.min(LANE_COUNT - 1, Math.floor(x / LANE_W)));
    if (state.activeDoc && clickedCol === state.activeDoc.col && y >= DOCK_Y - 30) {
      hardDrop();
    } else {
      setActiveLane(clickedCol);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (state.mode !== 'playing') return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      moveActiveLane(-1);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      moveActiveLane(1);
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      state.softDropping = true;
    } else if (e.key === ' ') {
      e.preventDefault();
      hardDrop();
    } else if (e.key === 'k' || e.key === 'K') {
      e.preventDefault();
      activatePowerup('kairos');
    } else if (e.key === 'j' || e.key === 'J') {
      e.preventDefault();
      activatePowerup('kaito');
    }
  });

  document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      state.softDropping = false;
    }
  });

  els.ctrlLeft.addEventListener('click', () => moveActiveLane(-1));
  els.ctrlRight.addEventListener('click', () => moveActiveLane(1));
  els.ctrlDrop.addEventListener('click', hardDrop);

  els.sideBtnKairos.addEventListener('click', () => activatePowerup('kairos'));
  els.sideBtnKaito.addEventListener('click', () => activatePowerup('kaito'));

  els.btnStart.addEventListener('click', startGame);
  els.btnReplay.addEventListener('click', startGame);

  els.btnSound.addEventListener('click', () => {
    const on = SoundFX.toggle();
    els.btnSound.setAttribute('aria-pressed', String(on));
    els.soundIcon.textContent = on ? '🔊' : '🔇';
  });

  els.btnCopy.addEventListener('click', async () => {
    const msg = `Kairós Drop (kairosia.digital): ${state.score.toLocaleString(
      'es-ES'
    )} pts · ${state.docsPlaced} documentos conciliados · ${formatEur(
      state.eurProtected
    )} protegidos con Kairós IA (${state.kairosUses}) y Kaito (${state.kaitoUses}).`;
    try {
      await navigator.clipboard.writeText(msg);
      els.btnCopy.textContent = '✓ Resultado copiado';
      setTimeout(() => {
        els.btnCopy.textContent = '📋 Copiar resultado';
      }, 2200);
    } catch (_) {
      els.btnCopy.textContent = 'Copia no disponible';
    }
  });

  // Bucle de animación
  function loop(ts) {
    if (!state.lastTs) state.lastTs = ts;
    const dt = Math.min(0.05, Math.max(0, (ts - state.lastTs) / 1000));
    state.lastTs = ts;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  syncSidebarHUD();
  requestAnimationFrame(loop);
})();
