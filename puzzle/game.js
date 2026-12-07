(() => {
  'use strict';

  const ARTWORKS = {
    emblem: 'assets/kairos_emblem_900.png',
    full: 'assets/kairos_full_900.png',
  };
  const LANG_STORAGE_KEY = 'kairos-language';
  const BEST_STORAGE_PREFIX = 'kairos_puzzle_best_v1_';

  const I18N = {
    es: {
      pageTitle: 'Kairós Puzzle: Reconstruye el Núcleo | Kairós IA & Kaito',
      tagline: 'Gobierno del Dato (Kairós) + Gobierno de la IA (Kaito)',
      soundLabel: 'Sonido',
      eyebrow: 'PUZZLE INTERACTIVO · KAIRÓS IA',
      title: 'Reconstruye el logo de Kairós',
      artEmblem: 'Emblema K',
      artFull: 'Logo Completo',
      previewBadge: 'MODELO OBJETIVO',
      kairosSolvingMsg: 'Kairós IA ordenando piezas dispersas...',
      vicTitle: '¡Logo de Kairós reconstruido!',
      vicBadgeManual: '🏆 NÚCLEO UNIFICADO',
      vicBadgeAuto: '⚡ RESUELTO CON KAIRÓS IA',
      vicSubManual: 'Has ordenado todas las piezas en {moves} movimientos y {time}.',
      vicSubAuto: 'Kairós IA reordenó el tablero completo automáticamente en {moves} pasos.',
      kpiMoves: 'Movimientos',
      kpiTime: 'Tiempo',
      kpiBest: 'Mejor marca',
      takeawayHtml:
        '<strong>Así funcionan Kairós IA y Kaito:</strong> igual que acabas de ordenar piezas sueltas en una imagen coherente, Kairós unifica datos dispersos de tu ERP y PMS mientras Kaito te guía hacia la decisión óptima.',
      btnViewLogo: '👁️ Ver logo completo',
      btnHideLogo: '🏆 Ver resumen',
      ctaDemo: 'Solicitar demo de 20 min →',
      ctaDrop: '🎮 Jugar a Kairós Drop 2D',
      btnReplay: '↻ Mezclar de nuevo',
      btnCopy: '📋 Copiar resultado',
      btnCopied: '✓ Resultado copiado',
      btnCopyErr: 'Copia no disponible',
      btnShuffle: '🔀 Mezclar',
      btnNumbers: '🔢 Números',
      btnPreview: '👁️ Ver modelo',
      boardHintHtml:
        'Haz clic o desliza una ficha adyacente (o pulsa en fila/columna para empujar varias) o usa <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd>.',
      sideStats: 'PROGRESO DEL PUZZLE',
      kpiMovesUpper: 'MOVIMIENTOS',
      kpiTimeUpper: 'TIEMPO',
      kpiCorrectUpper: 'FICHAS OK',
      kpiBestUpper: 'RÉCORD ({grid})',
      sideRef: 'FIGURA OBJETIVO',
      sideAssist: 'ASISTENCIA INTELIGENTE',
      kaitoHintTitle: '🧠 Pista de Kaito',
      kaitoHintDesc: 'Señala la siguiente ficha óptima hacia la solución.',
      kairosSolveTitle: '⚡ Ver a Kairós resolverlo',
      kairosSolveDesc: 'Ordena automáticamente el tablero paso a paso.',
      assistIdle: 'Ordena los datos fragmentados hasta completar el logo.',
      assistHintMsg: '🧠 Kaito sugiere deslizar la ficha #{num} hacia el hueco.',
      assistSolvedMsg: '✓ ¡Puzzle completado! El núcleo de Kairós IA está unificado.',
      assistAutoMsg: '⚡ Kairós IA conectó y ordenó el tablero automáticamente.',
      movesUnit: 'movs',
      copyTpl:
        'Kairós Puzzle ({grid} · {art}): ¡Reconstruí el logo de Kairós IA en {moves} movimientos y {time}!',
    },
    en: {
      pageTitle: 'Kairós Puzzle: Rebuild the Core | Kairós IA & Kaito',
      tagline: 'Data Governance (Kairós) + AI Governance (Kaito)',
      soundLabel: 'Sound',
      eyebrow: 'INTERACTIVE PUZZLE · KAIRÓS IA',
      title: 'Rebuild the Kairós logo',
      artEmblem: 'K Emblem',
      artFull: 'Full Logo',
      previewBadge: 'TARGET ARTWORK',
      kairosSolvingMsg: 'Kairós IA organizing scattered pieces...',
      vicTitle: 'Kairós logo reconstructed!',
      vicBadgeManual: '🏆 CORE UNIFIED',
      vicBadgeAuto: '⚡ SOLVED BY KAIRÓS IA',
      vicSubManual: 'You aligned every piece in {moves} moves and {time}.',
      vicSubAuto: 'Kairós IA automatically reordered the entire board in {moves} steps.',
      kpiMoves: 'Moves',
      kpiTime: 'Time',
      kpiBest: 'Best record',
      takeawayHtml:
        '<strong>How Kairós IA &amp; Kaito work:</strong> just as you aligned scattered tiles into one clear picture, Kairós unifies fragmented ERP &amp; PMS data while Kaito guides you to the optimal move.',
      btnViewLogo: '👁️ View full logo',
      btnHideLogo: '🏆 View summary',
      ctaDemo: 'Book a 20-min demo →',
      ctaDrop: '🎮 Play Kairós Drop 2D',
      btnReplay: '↻ Shuffle again',
      btnCopy: '📋 Copy result',
      btnCopied: '✓ Result copied',
      btnCopyErr: 'Copy unavailable',
      btnShuffle: '🔀 Shuffle',
      btnNumbers: '🔢 Numbers',
      btnPreview: '👁️ Reference',
      boardHintHtml:
        'Click or swipe an adjacent tile (or click along the row/column to slide multiple) or use <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd>.',
      sideStats: 'PUZZLE PROGRESS',
      kpiMovesUpper: 'MOVES',
      kpiTimeUpper: 'TIME',
      kpiCorrectUpper: 'TILES OK',
      kpiBestUpper: 'BEST ({grid})',
      sideRef: 'TARGET ARTWORK',
      sideAssist: 'SMART ASSISTANCE',
      kaitoHintTitle: '🧠 Kaito Hint',
      kaitoHintDesc: 'Highlights the optimal next tile toward the solution.',
      kairosSolveTitle: '⚡ Watch Kairós solve it',
      kairosSolveDesc: 'Automatically aligns the board step by step.',
      assistIdle: 'Order the fragmented pieces until the logo is complete.',
      assistHintMsg: '🧠 Kaito suggests sliding tile #{num} into the empty slot.',
      assistSolvedMsg: '✓ Puzzle complete! The Kairós IA core is unified.',
      assistAutoMsg: '⚡ Kairós IA connected and ordered the board automatically.',
      movesUnit: 'moves',
      copyTpl:
        'Kairós Puzzle ({grid} · {art}): Rebuilt the Kairós IA logo in {moves} moves and {time}!',
    },
  };

  // Efectos de sonido táctiles (Web Audio API)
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
      slide: () => tone(340, 0.045, 'triangle', 0.035, 0),
      hint: () => {
        tone(587.33, 0.09, 'sine', 0.045, 0);
        tone(880, 0.14, 'sine', 0.045, 0.06);
      },
      autoStep: () => tone(520, 0.035, 'sine', 0.02, 0),
      win: () => {
        tone(523.25, 0.12, 'sine', 0.055, 0);
        tone(659.25, 0.12, 'sine', 0.055, 0.09);
        tone(783.99, 0.14, 'sine', 0.055, 0.18);
        tone(1046.5, 0.28, 'sine', 0.06, 0.27);
      },
    };
  })();

  const els = {
    brandHomeLink: document.getElementById('brand-home-link'),
    vicDropLink: document.getElementById('vic-drop-link'),
    btnLangEs: document.getElementById('btn-lang-es'),
    btnLangEn: document.getElementById('btn-lang-en'),
    btnSound: document.getElementById('btn-sound'),
    soundIcon: document.getElementById('sound-icon'),

    sizeBtns: Array.from(document.querySelectorAll('[data-size]')),
    artBtns: Array.from(document.querySelectorAll('[data-art]')),

    board: document.getElementById('puzzle-board'),
    confettiCanvas: document.getElementById('confetti-canvas'),
    previewOverlay: document.getElementById('board-preview-overlay'),
    previewImg: document.getElementById('board-preview-img'),
    solvingBanner: document.getElementById('kairos-solving-banner'),

    overlayVictory: document.getElementById('overlay-victory'),
    vicBadge: document.getElementById('vic-badge'),
    vicSub: document.getElementById('vic-sub'),
    vicMoves: document.getElementById('vic-moves'),
    vicTime: document.getElementById('vic-time'),
    vicBest: document.getElementById('vic-best'),
    btnViewLogo: document.getElementById('btn-view-logo'),
    btnVictoryReplay: document.getElementById('btn-victory-replay'),
    btnCopy: document.getElementById('btn-copy'),

    btnShuffle: document.getElementById('btn-shuffle'),
    btnNumbers: document.getElementById('btn-numbers'),
    btnPreview: document.getElementById('btn-preview'),

    badgeGrid: document.getElementById('badge-grid'),
    hudMoves: document.getElementById('hud-moves'),
    hudTime: document.getElementById('hud-time'),
    hudCorrect: document.getElementById('hud-correct'),
    hudBestLabel: document.querySelector('[data-i18n="kpiBestUpper"]'),
    hudBest: document.getElementById('hud-best'),
    refLabel: document.getElementById('ref-label'),
    refThumb: document.getElementById('ref-thumb'),

    btnKaitoHint: document.getElementById('btn-kaito-hint'),
    btnKairosSolve: document.getElementById('btn-kairos-solve'),
    assistStatus: document.getElementById('assist-status'),
  };

  function detectInitialLang() {
    try {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (q === 'en' || q === 'es') return q;
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'en' || stored === 'es') return stored;
    } catch (_) {}
    return 'es';
  }

  const state = {
    lang: detectInitialLang(),
    size: 4, // 3 | 4 | 5
    art: 'emblem', // 'emblem' | 'full'
    showNumbers: false,
    showPreview: false,

    board: [], // longitud N*N, valor = tileId (0..N*N-2), N*N-1 = hueco
    emptyIdx: 15,
    solutionPath: [], // secuencia de indices de hueco hacia estado resuelto
    tileEls: new Map(),

    moves: 0,
    elapsedSec: 0,
    timerId: null,
    started: false,
    solved: false,
    autoSolving: false,
    autoSolvedRun: false,
    autoTimerId: null,
    hintTileId: null,
  };

  function t() {
    return I18N[state.lang] || I18N.es;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function loadBest(size) {
    try {
      const raw = localStorage.getItem(`${BEST_STORAGE_PREFIX}${size}`);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function saveBest(size, moves, sec) {
    try {
      const prev = loadBest(size);
      const isBetter =
        !prev || moves < prev.moves || (moves === prev.moves && sec < prev.sec);
      if (isBetter) {
        const next = { moves, sec };
        localStorage.setItem(`${BEST_STORAGE_PREFIX}${size}`, JSON.stringify(next));
        return next;
      }
      return prev;
    } catch (_) {
      return null;
    }
  }

  // ==================== SOLVER A* (ÓPTIMO 3x3 + ACOTADO 4x4/5x5) ====================

  function manhattanHeuristic(arr, n) {
    const emptyVal = n * n - 1;
    let dist = 0;
    for (let i = 0; i < arr.length; i++) {
      const val = arr[i];
      if (val === emptyVal) continue;
      const curR = Math.floor(i / n);
      const curC = i % n;
      const tgtR = Math.floor(val / n);
      const tgtC = val % n;
      dist += Math.abs(curR - tgtR) + Math.abs(curC - tgtC);
    }
    return dist;
  }

  function getNeighbors(idx, n) {
    const r = Math.floor(idx / n);
    const c = idx % n;
    const res = [];
    if (r > 0) res.push(idx - n);
    if (r < n - 1) res.push(idx + n);
    if (c > 0) res.push(idx - 1);
    if (c < n - 1) res.push(idx + 1);
    return res;
  }

  function findAStarEmptyMoves(startBoard, startEmpty, n, maxExpanded = 5000) {
    const goalKey = startBoard.map((_, idx) => idx).join(',');
    const startKey = startBoard.join(',');
    if (startKey === goalKey) return [];

    // Cola de prioridad simple mediante array ordenado por f = g + h
    const open = [
      {
        board: startBoard.slice(),
        empty: startEmpty,
        g: 0,
        f: manhattanHeuristic(startBoard, n),
        key: startKey,
        moves: [],
      },
    ];
    const bestG = new Map([[startKey, 0]]);
    let expanded = 0;

    while (open.length > 0 && expanded < maxExpanded) {
      // Extraer menor f
      let minIdx = 0;
      for (let i = 1; i < open.length; i++) {
        if (open[i].f < open[minIdx].f) minIdx = i;
      }
      const cur = open.splice(minIdx, 1)[0];
      if (cur.key === goalKey) {
        return cur.moves;
      }
      expanded += 1;

      const prevEmpty = cur.moves.length > 0 ? cur.moves[cur.moves.length - 1] : -1;
      // Nota: prevEmpty real anterior al movimiento actual
      const neighbors = getNeighbors(cur.empty, n);
      for (const nxtEmpty of neighbors) {
        if (cur.moves.length > 0 && nxtEmpty === cur.lastFrom) continue;
        const nb = cur.board.slice();
        nb[cur.empty] = nb[nxtEmpty];
        nb[nxtEmpty] = n * n - 1;
        const key = nb.join(',');
        const ng = cur.g + 1;
        if (bestG.has(key) && bestG.get(key) <= ng) continue;
        bestG.set(key, ng);
        const h = manhattanHeuristic(nb, n);
        open.push({
          board: nb,
          empty: nxtEmpty,
          lastFrom: cur.empty,
          g: ng,
          f: ng + h * (n >= 4 ? 1.35 : 1),
          key,
          moves: cur.moves.concat(nxtEmpty),
        });
      }
    }
    return null;
  }

  function getSolveStepsFromCurrent() {
    const n = state.size;
    // En 3x3 A* es exacto y rapidísimo; en 4x4/5x5 intenta A* rápido y si no, usa el camino garantizado
    const maxNodes = n === 3 ? 25000 : 4500;
    const aStar = findAStarEmptyMoves(state.board, state.emptyIdx, n, maxNodes);
    if (aStar && aStar.length > 0) return aStar;

    // Fallback 100% garantizado desde solutionPath
    return state.solutionPath.slice().reverse();
  }

  // ==================== INICIALIZACIÓN Y MEZCLA SOLUBLE ====================

  function stopTimers() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    if (state.autoTimerId) {
      clearInterval(state.autoTimerId);
      state.autoTimerId = null;
    }
  }

  function startClockIfNeeded() {
    if (state.started || state.timerId) return;
    state.started = true;
    state.timerId = setInterval(() => {
      if (state.solved) return;
      state.elapsedSec += 1;
      els.hudTime.textContent = formatTime(state.elapsedSec);
    }, 1000);
  }

  function isBoardSolved(arr) {
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] !== i) return false;
    }
    return true;
  }

  function buildBoardDOM() {
    const n = state.size;
    const total = n * n;
    const emptyVal = total - 1;
    const artUrl = ARTWORKS[state.art];

    els.board.innerHTML = '';
    els.board.classList.remove('is-solved');
    els.board.classList.toggle('show-numbers', state.showNumbers);
    state.tileEls.clear();

    for (let tileId = 0; tileId < total; tileId++) {
      const tileEl = document.createElement('div');
      const isMissing = tileId === emptyVal;
      tileEl.className = `puzzle-tile${isMissing ? ' is-missing-final' : ''}`;
      tileEl.style.width = `${100 / n}%`;
      tileEl.style.height = `${100 / n}%`;
      tileEl.dataset.tileId = String(tileId);

      const face = document.createElement('div');
      face.className = 'tile-face';
      const solvedR = Math.floor(tileId / n);
      const solvedC = tileId % n;
      const posX = n > 1 ? (solvedC / (n - 1)) * 100 : 0;
      const posY = n > 1 ? (solvedR / (n - 1)) * 100 : 0;
      face.style.backgroundImage = `url("${artUrl}")`;
      face.style.backgroundSize = `${n * 100}% ${n * 100}%`;
      face.style.backgroundPosition = `${posX}% ${posY}%`;

      if (!isMissing) {
        const num = document.createElement('span');
        num.className = 'tile-num';
        num.textContent = String(tileId + 1);
        face.appendChild(num);

        const dot = document.createElement('span');
        dot.className = 'tile-home-dot';
        face.appendChild(dot);

        const arrow = document.createElement('span');
        arrow.className = 'tile-hint-arrow';
        face.appendChild(arrow);

        tileEl.addEventListener('click', () => {
          if (dragTriggeredMove) return;
          handleTileClick(tileId);
        });
      }

      tileEl.appendChild(face);
      els.board.appendChild(tileEl);
      state.tileEls.set(tileId, tileEl);
    }
  }

  function shuffleBoard() {
    stopTimers();
    const n = state.size;
    const total = n * n;
    const emptyVal = total - 1;

    state.board = Array.from({ length: total }, (_, i) => i);
    state.emptyIdx = emptyVal;
    state.solutionPath = [];
    state.moves = 0;
    state.elapsedSec = 0;
    state.started = false;
    state.solved = false;
    state.autoSolving = false;
    state.autoSolvedRun = false;
    state.hintTileId = null;

    els.solvingBanner.classList.add('hidden');
    els.overlayVictory.classList.add('hidden');
    els.btnKaitoHint.disabled = false;
    els.btnKairosSolve.disabled = false;
    els.btnShuffle.disabled = false;

    const steps = n === 3 ? 55 : n === 4 ? 120 : 210;
    let prevEmpty = -1;

    for (let s = 0; s < steps; s++) {
      const neighbors = getNeighbors(state.emptyIdx, n).filter((idx) => idx !== prevEmpty);
      const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
      const oldEmpty = state.emptyIdx;

      state.board[oldEmpty] = state.board[pick];
      state.board[pick] = emptyVal;
      prevEmpty = oldEmpty;
      state.emptyIdx = pick;

      if (
        state.solutionPath.length > 0 &&
        state.solutionPath[state.solutionPath.length - 1] === pick
      ) {
        state.solutionPath.pop();
      } else {
        state.solutionPath.push(oldEmpty);
      }
    }

    // Asegurar que no quede ya resuelto
    if (isBoardSolved(state.board)) {
      const pick = getNeighbors(state.emptyIdx, n)[0];
      const oldEmpty = state.emptyIdx;
      state.board[oldEmpty] = state.board[pick];
      state.board[pick] = emptyVal;
      state.emptyIdx = pick;
      state.solutionPath.push(oldEmpty);
    }

    buildBoardDOM();
    syncPositionsAndHUD();
    setAssistText(t().assistIdle);
  }

  function syncPositionsAndHUD() {
    const n = state.size;
    const total = n * n;
    const emptyVal = total - 1;
    const emptyR = Math.floor(state.emptyIdx / n);
    const emptyC = state.emptyIdx % n;
    let correctCount = 0;

    for (let idx = 0; idx < total; idx++) {
      const tileId = state.board[idx];
      const tileEl = state.tileEls.get(tileId);
      if (!tileEl) continue;

      const r = Math.floor(idx / n);
      const c = idx % n;
      tileEl.style.transform = `translate3d(${c * 100}%, ${r * 100}%, 0)`;

      if (tileId !== emptyVal) {
        const isHome = tileId === idx;
        if (isHome) correctCount += 1;
        tileEl.classList.toggle('is-home', isHome);

        const sameRowOrCol = r === emptyR || c === emptyC;
        tileEl.classList.toggle('is-movable', !state.solved && !state.autoSolving && sameRowOrCol);

        const isHint = state.hintTileId === tileId;
        tileEl.classList.toggle('is-kaito-hint', isHint);
        const arrowEl = tileEl.querySelector('.tile-hint-arrow');
        if (arrowEl) {
          if (isHint) {
            if (r < emptyR) arrowEl.textContent = '↓';
            else if (r > emptyR) arrowEl.textContent = '↑';
            else if (c < emptyC) arrowEl.textContent = '→';
            else arrowEl.textContent = '←';
          } else {
            arrowEl.textContent = '';
          }
        }
      }
    }

    const dict = t();
    const gridLabel = `${n}×${n}`;
    els.badgeGrid.textContent = gridLabel;
    els.hudMoves.textContent = String(state.moves);
    els.hudTime.textContent = formatTime(state.elapsedSec);
    els.hudCorrect.textContent = `${correctCount} / ${total - 1}`;
    if (els.hudBestLabel) {
      els.hudBestLabel.textContent = dict.kpiBestUpper.replace('{grid}', gridLabel);
    }

    const best = loadBest(n);
    els.hudBest.textContent = best
      ? `${best.moves} ${dict.movesUnit} · ${formatTime(best.sec)}`
      : '—';
  }

  // ==================== MOVIMIENTOS ====================

  function slideSingleStep(targetEmptyIdx, isAuto = false) {
    const n = state.size;
    const emptyVal = n * n - 1;
    const dist =
      Math.abs(Math.floor(targetEmptyIdx / n) - Math.floor(state.emptyIdx / n)) +
      Math.abs((targetEmptyIdx % n) - (state.emptyIdx % n));
    if (dist !== 1) return false;

    const oldEmpty = state.emptyIdx;
    state.board[oldEmpty] = state.board[targetEmptyIdx];
    state.board[targetEmptyIdx] = emptyVal;
    state.emptyIdx = targetEmptyIdx;
    state.moves += 1;
    state.hintTileId = null;

    if (
      state.solutionPath.length > 0 &&
      state.solutionPath[state.solutionPath.length - 1] === targetEmptyIdx
    ) {
      state.solutionPath.pop();
    } else {
      state.solutionPath.push(oldEmpty);
    }

    if (!isAuto) SoundFX.slide();
    else SoundFX.autoStep();

    return true;
  }

  function handleTileClick(tileId) {
    if (state.solved || state.autoSolving || state.showPreview) return;
    const idx = state.board.indexOf(tileId);
    if (idx === -1) return;

    const n = state.size;
    const r = Math.floor(idx / n);
    const c = idx % n;
    const er = Math.floor(state.emptyIdx / n);
    const ec = state.emptyIdx % n;

    if (r !== er && c !== ec) return;

    startClockIfNeeded();

    // Empuja 1 o varias fichas en línea recta hacia el hueco
    const dr = Math.sign(r - er);
    const dc = Math.sign(c - ec);
    let cur = state.emptyIdx;
    while (cur !== idx) {
      const nextR = Math.floor(cur / n) + dr;
      const nextC = (cur % n) + dc;
      const nextIdx = nextR * n + nextC;
      slideSingleStep(nextIdx, false);
      cur = nextIdx;
    }

    syncPositionsAndHUD();
    checkVictory();
  }

  function slideByDirection(dirR, dirC) {
    // dirR/dirC indica hacia dónde deslizar la ficha que entra en el hueco
    // Por ejemplo ArrowUp (dirR=-1) sube la ficha que está DEBAJO del hueco
    if (state.solved || state.autoSolving || state.showPreview) return;
    const n = state.size;
    const er = Math.floor(state.emptyIdx / n);
    const ec = state.emptyIdx % n;
    const tileR = er - dirR;
    const tileC = ec - dirC;
    if (tileR < 0 || tileR >= n || tileC < 0 || tileC >= n) return;
    startClockIfNeeded();
    slideSingleStep(tileR * n + tileC, false);
    syncPositionsAndHUD();
    checkVictory();
  }

  // ==================== PISTA DE KAITO Y AUTO-RESOLUCIÓN KAIRÓS ====================

  function setAssistText(msg) {
    els.assistStatus.textContent = msg;
  }

  function triggerKaitoHint() {
    if (state.solved || state.autoSolving) return;
    const steps = getSolveStepsFromCurrent();
    if (!steps || steps.length === 0) return;

    const nextEmptyIdx = steps[0];
    const tileId = state.board[nextEmptyIdx];
    state.hintTileId = tileId;
    SoundFX.hint();
    syncPositionsAndHUD();
    setAssistText(t().assistHintMsg.replace('{num}', String(tileId + 1)));
  }

  function triggerKairosSolve() {
    if (state.solved || state.autoSolving) return;
    const steps = getSolveStepsFromCurrent();
    if (!steps || steps.length === 0) return;

    startClockIfNeeded();
    state.autoSolving = true;
    state.autoSolvedRun = true;
    state.hintTileId = null;

    els.btnKaitoHint.disabled = true;
    els.btnKairosSolve.disabled = true;
    els.solvingBanner.classList.remove('hidden');
    setAssistText(t().assistAutoMsg);

    let stepIndex = 0;
    const delay = state.size === 3 ? 95 : state.size === 4 ? 65 : 48;

    state.autoTimerId = setInterval(() => {
      if (stepIndex >= steps.length || isBoardSolved(state.board)) {
        clearInterval(state.autoTimerId);
        state.autoTimerId = null;
        state.autoSolving = false;
        els.solvingBanner.classList.add('hidden');
        syncPositionsAndHUD();
        checkVictory();
        return;
      }

      const nextEmpty = steps[stepIndex];
      stepIndex += 1;
      slideSingleStep(nextEmpty, true);
      syncPositionsAndHUD();

      if (isBoardSolved(state.board)) {
        clearInterval(state.autoTimerId);
        state.autoTimerId = null;
        state.autoSolving = false;
        els.solvingBanner.classList.add('hidden');
        checkVictory();
      }
    }, delay);
  }

  // ==================== VICTORIA Y CONFETTI ====================

  function checkVictory() {
    if (!isBoardSolved(state.board)) return;
    state.solved = true;
    state.autoSolving = false;
    stopTimers();

    const dict = t();
    els.board.classList.add('is-solved');
    els.btnKaitoHint.disabled = true;
    els.btnKairosSolve.disabled = true;
    SoundFX.win();
    launchConfetti();

    let best = loadBest(state.size);
    if (!state.autoSolvedRun) {
      best = saveBest(state.size, state.moves, state.elapsedSec);
    }

    syncPositionsAndHUD();

    els.vicBadge.textContent = state.autoSolvedRun ? dict.vicBadgeAuto : dict.vicBadgeManual;
    els.vicSub.textContent = (state.autoSolvedRun ? dict.vicSubAuto : dict.vicSubManual)
      .replace('{moves}', String(state.moves))
      .replace('{time}', formatTime(state.elapsedSec));
    els.vicMoves.textContent = String(state.moves);
    els.vicTime.textContent = formatTime(state.elapsedSec);
    els.vicBest.textContent = best
      ? `${best.moves} ${dict.movesUnit} · ${formatTime(best.sec)}`
      : `${state.moves} ${dict.movesUnit}`;

    setAssistText(state.autoSolvedRun ? dict.assistAutoMsg : dict.assistSolvedMsg);

    setTimeout(() => {
      if (state.solved) {
        els.overlayVictory.classList.remove('hidden');
      }
    }, 550);
  }

  function launchConfetti() {
    const cvs = els.confettiCanvas;
    const c = cvs.getContext('2d');
    const rect = cvs.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(300, Math.round(rect.height));
    cvs.width = w;
    cvs.height = h;

    const colors = ['#008f8c', '#528099', '#1e293b', '#10b981', '#38bdf8'];
    const parts = Array.from({ length: 60 }, () => ({
      x: w * (0.2 + Math.random() * 0.6),
      y: h * (0.25 + Math.random() * 0.3),
      vx: (Math.random() - 0.5) * 320,
      vy: -140 - Math.random() * 220,
      size: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1.5 + Math.random() * 0.6,
    }));

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      c.clearRect(0, 0, w, h);
      let alive = 0;
      for (const p of parts) {
        p.life -= dt;
        if (p.life <= 0) continue;
        alive += 1;
        p.vy += 420 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        c.globalAlpha = Math.min(1, p.life);
        c.fillStyle = p.color;
        c.fillRect(p.x, p.y, p.size, p.size * 0.7);
      }
      c.globalAlpha = 1;
      if (alive > 0) requestAnimationFrame(frame);
      else c.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(frame);
  }

  // ==================== IDIOMA Y SELECTORES ====================

  function applyLanguage(newLang) {
    state.lang = newLang === 'en' ? 'en' : 'es';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, state.lang);
    } catch (_) {}

    const dict = t();
    document.documentElement.lang = state.lang;
    document.title = dict.pageTitle;

    els.btnLangEs.classList.toggle('active', state.lang === 'es');
    els.btnLangEs.setAttribute('aria-pressed', String(state.lang === 'es'));
    els.btnLangEn.classList.toggle('active', state.lang === 'en');
    els.btnLangEn.setAttribute('aria-pressed', String(state.lang === 'en'));

    els.brandHomeLink.href =
      state.lang === 'en' ? 'https://www.kairosia.digital/en/' : 'https://www.kairosia.digital/';
    els.vicDropLink.href =
      state.lang === 'en' ? 'https://www.kairosia.digital/juego/?lang=en' : 'https://www.kairosia.digital/juego/';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });

    els.refLabel.textContent = state.art === 'full' ? dict.artFull : dict.artEmblem;
    syncPositionsAndHUD();
    if (!state.started && !state.solved) {
      setAssistText(dict.assistIdle);
    }
  }

  function setSize(newSize) {
    state.size = Number(newSize);
    els.sizeBtns.forEach((btn) => {
      const active = Number(btn.dataset.size) === state.size;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    shuffleBoard();
  }

  function setArtwork(artKey) {
    state.art = artKey === 'full' ? 'full' : 'emblem';
    const url = ARTWORKS[state.art];
    els.artBtns.forEach((btn) => {
      const active = btn.dataset.art === state.art;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    els.previewImg.src = url;
    els.refThumb.src = url;
    els.refLabel.textContent = state.art === 'full' ? t().artFull : t().artEmblem;

    state.tileEls.forEach((tileEl) => {
      const face = tileEl.querySelector('.tile-face');
      if (face) face.style.backgroundImage = `url("${url}")`;
    });
  }

  // ==================== GESTOS SWIPE, TECLADO Y EVENTOS ====================

  let pointerStart = null;
  let dragTriggeredMove = false;

  els.board.addEventListener('pointerdown', (e) => {
    if (state.solved || state.autoSolving || state.showPreview) return;
    const tile = e.target.closest('.puzzle-tile');
    if (!tile) return;
    pointerStart = {
      x: e.clientX,
      y: e.clientY,
      tileId: Number(tile.dataset.tileId),
    };
    dragTriggeredMove = false;
  });

  els.board.addEventListener('pointerup', (e) => {
    if (!pointerStart) return;
    const dx = e.clientX - pointerStart.x;
    const dy = e.clientY - pointerStart.y;
    const tileId = pointerStart.tileId;
    pointerStart = null;

    if (Math.hypot(dx, dy) >= 26) {
      dragTriggeredMove = true;
      setTimeout(() => {
        dragTriggeredMove = false;
      }, 60);

      // Si deslizó la ficha en la dirección hacia el hueco, moverla
      const idx = state.board.indexOf(tileId);
      const n = state.size;
      const r = Math.floor(idx / n);
      const c = idx % n;
      const er = Math.floor(state.emptyIdx / n);
      const ec = state.emptyIdx % n;

      if (Math.abs(dx) > Math.abs(dy)) {
        if (r === er && ((dx > 0 && ec > c) || (dx < 0 && ec < c))) {
          handleTileClick(tileId);
        }
      } else {
        if (c === ec && ((dy > 0 && er > r) || (dy < 0 && er < r))) {
          handleTileClick(tileId);
        }
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      slideByDirection(-1, 0);
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      slideByDirection(1, 0);
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      slideByDirection(0, -1);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      slideByDirection(0, 1);
    }
  });

  els.sizeBtns.forEach((btn) =>
    btn.addEventListener('click', () => setSize(btn.dataset.size))
  );
  els.artBtns.forEach((btn) =>
    btn.addEventListener('click', () => setArtwork(btn.dataset.art))
  );

  els.btnShuffle.addEventListener('click', shuffleBoard);
  els.btnVictoryReplay.addEventListener('click', shuffleBoard);

  els.btnViewLogo.addEventListener('click', () => {
    els.overlayVictory.classList.add('hidden');
  });

  els.btnNumbers.addEventListener('click', () => {
    state.showNumbers = !state.showNumbers;
    els.btnNumbers.setAttribute('aria-pressed', String(state.showNumbers));
    els.board.classList.toggle('show-numbers', state.showNumbers);
  });

  els.btnPreview.addEventListener('click', () => {
    state.showPreview = !state.showPreview;
    els.btnPreview.setAttribute('aria-pressed', String(state.showPreview));
    els.previewOverlay.classList.toggle('hidden', !state.showPreview);
  });

  els.btnKaitoHint.addEventListener('click', triggerKaitoHint);
  els.btnKairosSolve.addEventListener('click', triggerKairosSolve);

  els.btnLangEs.addEventListener('click', () => applyLanguage('es'));
  els.btnLangEn.addEventListener('click', () => applyLanguage('en'));

  els.btnSound.addEventListener('click', () => {
    const on = SoundFX.toggle();
    els.btnSound.setAttribute('aria-pressed', String(on));
    els.soundIcon.textContent = on ? '🔊' : '🔇';
  });

  els.btnCopy.addEventListener('click', async () => {
    const dict = t();
    const msg = dict.copyTpl
      .replace('{grid}', `${state.size}×${state.size}`)
      .replace('{art}', state.art === 'full' ? dict.artFull : dict.artEmblem)
      .replace('{moves}', String(state.moves))
      .replace('{time}', formatTime(state.elapsedSec));
    try {
      await navigator.clipboard.writeText(msg);
      els.btnCopy.textContent = dict.btnCopied;
      setTimeout(() => {
        els.btnCopy.textContent = t().btnCopy;
      }, 2200);
    } catch (_) {
      els.btnCopy.textContent = dict.btnCopyErr;
    }
  });

  // Modo embebido (?embed=1) cuando se abre desde doble clic en el logo
  try {
    if (new URLSearchParams(window.location.search).get('embed') === '1') {
      document.body.classList.add('is-embedded');
    }
  } catch (_) {}

  // Arranque inicial
  applyLanguage(state.lang);
  setArtwork('emblem');
  shuffleBoard();
})();
