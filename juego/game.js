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
  const LANG_STORAGE_KEY = 'kairos-language';

  const LANE_META = [
    { id: 0, icon: '🧾', color: '#0284c7', tint: '#e0f2fe', border: '#7dd3fc' },
    { id: 1, icon: '📦', color: '#059669', tint: '#d1fae5', border: '#6ee7b7' },
    { id: 2, icon: '📄', color: '#4f46e5', tint: '#e0e7ff', border: '#a5b4fc' },
    { id: 3, icon: '⚠️', color: '#d97706', tint: '#fef3c7', border: '#fcd34d' },
  ];

  // Diccionario bilingüe ES / EN
  const I18N = {
    es: {
      pageTitle: 'Kairós Drop: Ordena el Back-Office | Juego 2D · Kairós IA & Kaito',
      backToSite: '← Volver a la web',
      tagline: 'Gobierno del Dato (Kairós) + Gobierno de la IA (Kaito)',
      pauseBtn: 'Pausa',
      resumeBtnShort: 'Reanudar',
      soundLabel: 'Sonido',
      introEyebrow: 'JUEGO 2D · GOBIERNO DEL DATO E IA',
      introTitle: 'Kairós Drop: Ordena el Back-Office',
      introSubtitle:
        'Los documentos empresariales caen sin parar. Colócalos en su sistema y detecta anomalías camufladas antes de que la bandeja colapse.',
      sectorLabel: 'ELIGE TU SECTOR DE OPERATIVA',
      sectorHotel: '🏨 Hoteles / Turismo',
      sectorB2b: '🏢 Empresa B2B / Servicios',
      sectorChipHotel: '🏨 Hoteles',
      sectorChipB2b: '🏢 Empresa B2B',
      rule1Html:
        '<strong>Clasifica y vigila trampas (Nivel 2+):</strong> ordena en <span class="tag-pill tag-blue">Facturas → ERP</span>, <span class="tag-pill tag-green">Albaranes → PMS</span>, <span class="tag-pill tag-indigo">Contratos → Archivo</span> o <span class="tag-pill tag-amber">Excepciones → Revisión</span>.',
      rule2Html:
        '<strong>Pulsa el logo de Kairós IA:</strong> activa una <strong>ráfaga piloto automático de 3 docs</strong> y limpia 1 fila de atascos.',
      rule3Html:
        '<strong>Pulsa el avatar de Kaito:</strong> activa <strong>cámara lenta (6,5 s) + escáner forense</strong> que destapa trampas y marca el destino exacto.',
      btnStart: '▶ Jugar ahora',
      controlsHintHtml:
        'Usa <kbd>←</kbd> <kbd>→</kbd> <kbd>↓</kbd>, desliza en móvil o toca cada columna. <kbd>K</kbd> Kairós · <kbd>J</kbd> Kaito · <kbd>P</kbd> Pausa.',
      pauseEyebrow: 'CONTROL OPERATIVO',
      pauseTitle: 'Juego en pausa',
      pauseSub: 'Tómate un respiro. Tu progreso y racha siguen intactos.',
      btnResume: '▶ Reanudar',
      btnRestart: '↻ Reiniciar partida',
      overTitle: 'Fin de la partida',
      kpiScore: 'Puntuación',
      kpiBest: 'Récord',
      kpiDocs: 'Conciliados',
      kpiEur: '€ Protegidos',
      resKairos: 'Ayudas Kairós',
      resKaito: 'Ayudas Kaito',
      takeawayHtml:
        '<strong>Kairós gobierna tus datos. Kaito gobierna la IA que accede a ellos:</strong> automatiza la clasificación documental y supervisa solo las excepciones reales con control y trazabilidad.',
      ctaDemo: 'Solicitar demo de 20 min →',
      ctaDiscover: 'Descubrir Kairós y Kaito',
      btnReplay: '↻ Jugar de nuevo',
      btnCopy: '📋 Copiar resultado',
      btnCopied: '✓ Resultado copiado',
      btnCopyErr: 'Copia no disponible',
      ctrlLeft: '◀ Izquierda',
      ctrlDrop: '⬇ Soltar rápido',
      ctrlRight: 'Derecha ▶',
      sideTelemetry: 'TELEMETRÍA EN VIVO',
      hudScoreLabel: 'PUNTOS',
      hudDocsLabel: 'CONCILIADOS',
      hudEurLabel: '€ PROTEGIDOS',
      hudComboLabel: 'COMBO',
      bestLabel: 'Récord personal:',
      sideNext: 'SIGUIENTE EN BANDEJA',
      sideAssist: 'ASISTENCIA INTELIGENTE',
      powerKairosName: 'Logo Kairós IA',
      powerKairosDesc: 'Piloto automático (3 docs al instante) y limpia 1 fila de errores.',
      powerKaitoName: 'Avatar Kaito',
      powerKaitoDesc: 'Cámara lenta (6,5 s) + escáner forense que destapa trampas camufladas.',
      sideLog: 'BITÁCORA KAIRÓS & KAITO',
      waiting: 'En espera',
      pressNow: '¡PULSA!',
      levelWord: 'Nivel',
      destWord: 'Destino:',
      waitingStart: 'Esperando partida...',
      logWelcome: 'Pulsa «Jugar ahora» para iniciar la clasificación 2D.',
      logStart: 'Partida iniciada ({sector}). Ojo desde Nivel 2: llegan anomalías camufladas.',
      lanes: [
        { name: 'FACTURAS', dest: '→ ERP' },
        { name: 'ALBARANES', dest: '→ PMS' },
        { name: 'CONTRATOS', dest: '→ Archivo IA' },
        { name: 'EXCEPCIONES', dest: '→ Revisión' },
      ],
      collapseLine: 'LÍNEA DE COLAPSO',
      dangerBanner: '⚠️ RIESGO DE COLAPSO · ¡PULSA KAIRÓS!',
      trapPill: '🔍 TRAMPA',
      kaitoGuide: 'KAITO GUÍA ↓',
      kaitoSlowPill: '🧠 KAITO ESCÁNER',
      kairosPill: '⚡ PULSA KAIRÓS',
      kaitoPill: '🧠 PULSA KAITO',
      kairosBurstPill: '⚡ PILOTO AUTOMÁTICO',
      sharpEye: '+50 OJO CLÍNICO',
      unjammed: '✓ 1 error desbloqueado',
      wasWord: 'Era',
      level2Alert: '⚠️ NIVEL 2: ¡Anomalías camufladas activas!',
      levelUp: '⬆️ NIVEL {n}',
      logKairos: '⚡ Piloto automático Kairós colocó «{title}» en {lane}.',
      logTrapOk: '🔍 Trampa «{title}» detectada a tiempo (+{eur}).',
      logKaito: '🧠 Escáner Kaito activo: cámara lenta (32%) y trampas reveladas en rojo.',
      logErr: '✕ «{title}» atascado en {wrong} (correspondía a {right}).',
      ranks: {
        top: '🏆 ARQUITECTO DEL DATO E IA',
        director: '📊 DIRECTOR DATA-DRIVEN',
        connected: '⚡ GESTOR CONECTADO',
        transition: '🧭 OPERADOR EN TRANSICIÓN',
      },
      summaryTpl:
        'Clasificaste {docs} documentos, protegiste {eur} y usaste {k1} veces a Kairós y {k2} veces a Kaito.',
      copyTpl:
        'Kairós Drop (kairosia.digital/juego/): {score} pts · {docs} documentos conciliados · {eur} protegidos con Kairós IA ({k1}) y Kaito ({k2}).',
    },
    en: {
      pageTitle: 'Kairós Drop: Sort the Back-Office | 2D Game · Kairós IA & Kaito',
      backToSite: '← Back to website',
      tagline: 'Data Governance (Kairós) + AI Governance (Kaito)',
      pauseBtn: 'Pause',
      resumeBtnShort: 'Resume',
      soundLabel: 'Sound',
      introEyebrow: '2D GAME · DATA & AI GOVERNANCE',
      introTitle: 'Kairós Drop: Sort the Back-Office',
      introSubtitle:
        'Business documents keep falling. Route each one to its right system and spot disguised anomalies before your inbox collapses.',
      sectorLabel: 'CHOOSE YOUR INDUSTRY',
      sectorHotel: '🏨 Hotels / Hospitality',
      sectorB2b: '🏢 B2B / Services',
      sectorChipHotel: '🏨 Hotels',
      sectorChipB2b: '🏢 B2B',
      rule1Html:
        '<strong>Sort &amp; watch for traps (Level 2+):</strong> route to <span class="tag-pill tag-blue">Invoices → ERP</span>, <span class="tag-pill tag-green">Delivery → PMS</span>, <span class="tag-pill tag-indigo">Contracts → Vault</span> or <span class="tag-pill tag-amber">Exceptions → Review</span>.',
      rule2Html:
        '<strong>Click the Kairós IA logo:</strong> triggers a <strong>3-doc autopilot burst</strong> and clears 1 jammed error row.',
      rule3Html:
        '<strong>Click Kaito’s avatar:</strong> activates <strong>slow-motion (6.5 s) + forensic scanner</strong> revealing disguised traps and exact target lanes.',
      btnStart: '▶ Play now',
      controlsHintHtml:
        'Use <kbd>←</kbd> <kbd>→</kbd> <kbd>↓</kbd>, swipe on mobile or tap any lane. <kbd>K</kbd> Kairós · <kbd>J</kbd> Kaito · <kbd>P</kbd> Pause.',
      pauseEyebrow: 'OPERATIONAL CONTROL',
      pauseTitle: 'Game paused',
      pauseSub: 'Take a breather. Your score and combo are safe.',
      btnResume: '▶ Resume',
      btnRestart: '↻ Restart game',
      overTitle: 'Game over',
      kpiScore: 'Score',
      kpiBest: 'Best',
      kpiDocs: 'Reconciled',
      kpiEur: '€ Protected',
      resKairos: 'Kairós boosts',
      resKaito: 'Kaito boosts',
      takeawayHtml:
        '<strong>Kairós governs your data. Kaito governs the AI accessing it:</strong> automate document classification and focus human review strictly on real exceptions.',
      ctaDemo: 'Book a 20-min demo →',
      ctaDiscover: 'Discover Kairós & Kaito',
      btnReplay: '↻ Play again',
      btnCopy: '📋 Copy score',
      btnCopied: '✓ Score copied',
      btnCopyErr: 'Copy unavailable',
      ctrlLeft: '◀ Left',
      ctrlDrop: '⬇ Quick drop',
      ctrlRight: 'Right ▶',
      sideTelemetry: 'LIVE TELEMETRY',
      hudScoreLabel: 'SCORE',
      hudDocsLabel: 'RECONCILED',
      hudEurLabel: '€ PROTECTED',
      hudComboLabel: 'COMBO',
      bestLabel: 'Personal best:',
      sideNext: 'NEXT IN INBOX',
      sideAssist: 'SMART ASSISTANCE',
      powerKairosName: 'Kairós IA Logo',
      powerKairosDesc: 'Autopilot burst (3 docs instantly) + clears 1 jammed error row.',
      powerKaitoName: 'Kaito Avatar',
      powerKaitoDesc: 'Slow-motion (6.5 s) + forensic scanner revealing disguised traps.',
      sideLog: 'KAIRÓS & KAITO LOG',
      waiting: 'Standby',
      pressNow: 'CLICK!',
      levelWord: 'Level',
      destWord: 'Target:',
      waitingStart: 'Waiting to start...',
      logWelcome: 'Press “Play now” to start the 2D sorting challenge.',
      logStart: 'Run started ({sector}). Watch out at Level 2: disguised anomalies unlock!',
      lanes: [
        { name: 'INVOICES', dest: '→ ERP' },
        { name: 'DELIVERIES', dest: '→ PMS' },
        { name: 'CONTRACTS', dest: '→ AI Vault' },
        { name: 'EXCEPTIONS', dest: '→ Review' },
      ],
      collapseLine: 'COLLAPSE LINE',
      dangerBanner: '⚠️ COLLAPSE RISK · CLICK KAIRÓS!',
      trapPill: '🔍 TRAP',
      kaitoGuide: 'KAITO GUIDE ↓',
      kaitoSlowPill: '🧠 KAITO SCANNER',
      kairosPill: '⚡ CLICK KAIRÓS',
      kaitoPill: '🧠 CLICK KAITO',
      kairosBurstPill: '⚡ AUTOPILOT',
      sharpEye: '+50 SHARP EYE',
      unjammed: '✓ 1 error cleared',
      wasWord: 'Was',
      level2Alert: '⚠️ LEVEL 2: Watch out for disguised traps!',
      levelUp: '⬆️ LEVEL {n}',
      logKairos: '⚡ Kairós autopilot routed “{title}” to {lane}.',
      logTrapOk: '🔍 Disguised trap “{title}” caught in time (+{eur}).',
      logKaito: '🧠 Kaito scanner active: slow-mo (32%) & hidden traps highlighted in red.',
      logErr: '✕ “{title}” jammed in {wrong} (belonged to {right}).',
      ranks: {
        top: '🏆 DATA & AI ARCHITECT',
        director: '📊 DATA-DRIVEN DIRECTOR',
        connected: '⚡ CONNECTED MANAGER',
        transition: '🧭 OPERATOR IN TRANSITION',
      },
      summaryTpl:
        'You sorted {docs} documents, protected {eur} and triggered Kairós {k1}x and Kaito {k2}x.',
      copyTpl:
        'Kairós Drop (kairosia.digital/juego/): {score} pts · {docs} docs reconciled · {eur} protected with Kairós IA ({k1}) & Kaito ({k2}).',
    },
  };

  // Mazos por sector (Hoteles vs Empresa B2B) con documentos normales, excepciones y trampas camufladas
  const DECKS = {
    hotel: {
      es: [
        { lane: 0, type: 'FACTURA', title: 'Lavandería #418', sub: '1.420 € · OK', eur: 0 },
        { lane: 0, type: 'FACTURA', title: 'Suministros #902', sub: '860 € · Verificada', eur: 0 },
        { lane: 0, type: 'FACTURA', title: 'Energía #309', sub: '1.150 € · Tarifa OK', eur: 0 },
        { lane: 0, type: 'FACTURA', title: 'Catering #612', sub: '2.140 € · Conciliada', eur: 0 },
        { lane: 1, type: 'ALBARÁN', title: 'Bodegas #104', sub: '24 cajas · Completo', eur: 0 },
        { lane: 1, type: 'ALBARÁN', title: 'Huerta Balear #88', sub: '120 kg · Recibido', eur: 0 },
        { lane: 1, type: 'ALBARÁN', title: 'Amenities #315', sub: '40 lotes · OK', eur: 0 },
        { lane: 1, type: 'ALBARÁN', title: 'Lencería #220', sub: '18 sacas · PMS OK', eur: 0 },
        { lane: 2, type: 'CONTRATO', title: 'Turoperador Norte', sub: 'Anexo tarifario · P.4', eur: 0 },
        { lane: 2, type: 'CONTRATO', title: 'Mto. Clima 2026', sub: 'Cuota fija · Indexado', eur: 0 },
        { lane: 2, type: 'CONTRATO', title: 'Acuerdo Marco', sub: 'Rappel 4% · Pág. 12', eur: 0 },
        { lane: 2, type: 'CONTRATO', title: 'Póliza Hotel Sol', sub: 'Vence en 60 días', eur: 0 },
        { lane: 3, type: 'EXCEPCIÓN', title: 'Sobrecoste +650 €', sub: 'Factura ≠ Albarán', eur: 650 },
        { lane: 3, type: 'EXCEPCIÓN', title: 'Anomalía PMS', sub: 'Fuga tarifa (-890 €)', eur: 890 },
        // Trampas camufladas (Nivel 2+): aspecto de otro carril pero son Excepciones!
        { lane: 3, visualLane: 0, disguised: true, type: 'FACTURA', title: 'Lavandería #419', sub: '4.850 € ≠ 4.200 €!', eur: 650 },
        { lane: 3, visualLane: 0, disguised: true, type: 'FACTURA', title: 'Suministros #905', sub: 'DUPLICADA (1.900 €)', eur: 1900 },
        { lane: 3, visualLane: 1, disguised: true, type: 'ALBARÁN', title: 'Amenities #318', sub: '¡Faltan 8 cajas!', eur: 320 },
        { lane: 3, visualLane: 2, disguised: true, type: 'CONTRATO', title: 'Turoperador Sur', sub: '¡Renueva en 48h!', eur: 1200 },
        { lane: 3, visualLane: 0, disguised: true, type: 'CONSULTA', title: 'Recepción Sol', sub: 'Pide salarios (RGPD)', eur: 500 },
      ],
      en: [
        { lane: 0, type: 'INVOICE', title: 'Laundry #418', sub: '€1,420 · Matched', eur: 0 },
        { lane: 0, type: 'INVOICE', title: 'Supplies #902', sub: '€860 · Verified', eur: 0 },
        { lane: 0, type: 'INVOICE', title: 'Energy #309', sub: '€1,150 · Rate OK', eur: 0 },
        { lane: 0, type: 'INVOICE', title: 'Catering #612', sub: '€2,140 · Reconciled', eur: 0 },
        { lane: 1, type: 'DELIVERY', title: 'Winery #104', sub: '24 cases · Complete', eur: 0 },
        { lane: 1, type: 'DELIVERY', title: 'Fresh Farm #88', sub: '120 kg · Received', eur: 0 },
        { lane: 1, type: 'DELIVERY', title: 'Amenities #315', sub: '40 kits · OK', eur: 0 },
        { lane: 1, type: 'DELIVERY', title: 'Linens #220', sub: '18 bags · PMS OK', eur: 0 },
        { lane: 2, type: 'CONTRACT', title: 'Tour Operator N.', sub: 'Rate annex · P.4', eur: 0 },
        { lane: 2, type: 'CONTRACT', title: 'HVAC Maint. 2026', sub: 'Fixed fee · Indexed', eur: 0 },
        { lane: 2, type: 'CONTRACT', title: 'Master Rebate', sub: '4% bonus · Page 12', eur: 0 },
        { lane: 2, type: 'CONTRACT', title: 'Hotel Sol Policy', sub: 'Expires in 60 days', eur: 0 },
        { lane: 3, type: 'EXCEPTION', title: 'Overcharge +€650', sub: 'Invoice ≠ Delivery', eur: 650 },
        { lane: 3, type: 'EXCEPTION', title: 'PMS Anomaly', sub: 'Rate leak (-€890)', eur: 890 },
        // Disguised traps
        { lane: 3, visualLane: 0, disguised: true, type: 'INVOICE', title: 'Laundry #419', sub: '€4,850 ≠ €4,200!', eur: 650 },
        { lane: 3, visualLane: 0, disguised: true, type: 'INVOICE', title: 'Supplies #905', sub: 'DUPLICATE (€1,900)', eur: 1900 },
        { lane: 3, visualLane: 1, disguised: true, type: 'DELIVERY', title: 'Amenities #318', sub: 'Missing 8 boxes!', eur: 320 },
        { lane: 3, visualLane: 2, disguised: true, type: 'CONTRACT', title: 'Tour Op. South', sub: 'Auto-renews in 48h!', eur: 1200 },
        { lane: 3, visualLane: 0, disguised: true, type: 'QUERY', title: 'Front Desk Sol', sub: 'Asks payroll (GDPR)', eur: 500 },
      ],
    },
    b2b: {
      es: [
        { lane: 0, type: 'FACTURA', title: 'Cloud AWS #710', sub: '1.850 € · Cuota OK', eur: 0 },
        { lane: 0, type: 'FACTURA', title: 'Logística #201', sub: '940 € · Verificada', eur: 0 },
        { lane: 0, type: 'FACTURA', title: 'Asesoría #118', sub: '1.200 € · Igualada', eur: 0 },
        { lane: 0, type: 'FACTURA', title: 'Flota B2B #502', sub: '2.050 € · Conciliada', eur: 0 },
        { lane: 1, type: 'ALBARÁN', title: 'Almacén #501', sub: '30 uds · Recibido', eur: 0 },
        { lane: 1, type: 'ALBARÁN', title: 'Equipos IT #33', sub: '12 portátiles · OK', eur: 0 },
        { lane: 1, type: 'ALBARÁN', title: 'Packaging #79', sub: '500 cajas · Completo', eur: 0 },
        { lane: 1, type: 'ALBARÁN', title: 'Repuestos #412', sub: '15 piezas · ERP OK', eur: 0 },
        { lane: 2, type: 'CONTRATO', title: 'Acuerdo SLA', sub: 'Nivel 99,9% · P.6', eur: 0 },
        { lane: 2, type: 'CONTRATO', title: 'Marco Compras', sub: 'Tarifa 2026 · P.9', eur: 0 },
        { lane: 2, type: 'CONTRATO', title: 'NDA Cliente B2B', sub: 'Firmado · Indexado', eur: 0 },
        { lane: 2, type: 'CONTRATO', title: 'Renting Oficinas', sub: 'Revisión anual OK', eur: 0 },
        { lane: 3, type: 'EXCEPCIÓN', title: 'Recargo +600 €', sub: 'Porte fuera contrato', eur: 600 },
        { lane: 3, type: 'EXCEPCIÓN', title: 'Desviación +14%', sub: 'Presupuesto Compras', eur: 1450 },
        // Trampas camufladas B2B
        { lane: 3, visualLane: 0, disguised: true, type: 'FACTURA', title: 'Cloud IT #712', sub: '3.400 € ≠ 2.800 €!', eur: 600 },
        { lane: 3, visualLane: 0, disguised: true, type: 'FACTURA', title: 'Logística #204', sub: 'DUPLICADA (2.200 €)', eur: 2200 },
        { lane: 3, visualLane: 1, disguised: true, type: 'ALBARÁN', title: 'Almacén #509', sub: '¡Recibidas 14/20 uds!', eur: 450 },
        { lane: 3, visualLane: 2, disguised: true, type: 'CONTRATO', title: 'Acuerdo SLA', sub: '¡Preaviso vence hoy!', eur: 1500 },
        { lane: 3, visualLane: 2, disguised: true, type: 'CONSULTA', title: 'Becario Compras', sub: 'Subir PDF a IA pública', eur: 700 },
      ],
      en: [
        { lane: 0, type: 'INVOICE', title: 'Cloud AWS #710', sub: '€1,850 · Tier OK', eur: 0 },
        { lane: 0, type: 'INVOICE', title: 'Logistics #201', sub: '€940 · Verified', eur: 0 },
        { lane: 0, type: 'INVOICE', title: 'Advisory #118', sub: '€1,200 · Matched', eur: 0 },
        { lane: 0, type: 'INVOICE', title: 'B2B Fleet #502', sub: '€2,050 · Reconciled', eur: 0 },
        { lane: 1, type: 'DELIVERY', title: 'Warehouse #501', sub: '30 units · Received', eur: 0 },
        { lane: 1, type: 'DELIVERY', title: 'IT Gear #33', sub: '12 laptops · OK', eur: 0 },
        { lane: 1, type: 'DELIVERY', title: 'Packaging #79', sub: '500 boxes · Complete', eur: 0 },
        { lane: 1, type: 'DELIVERY', title: 'Spares #412', sub: '15 parts · ERP OK', eur: 0 },
        { lane: 2, type: 'CONTRACT', title: 'Vendor SLA', sub: '99.9% tier · Page 6', eur: 0 },
        { lane: 2, type: 'CONTRACT', title: 'Procurement MSA', sub: '2026 rates · Page 9', eur: 0 },
        { lane: 2, type: 'CONTRACT', title: 'Enterprise NDA', sub: 'Signed · Indexed', eur: 0 },
        { lane: 2, type: 'CONTRACT', title: 'Office Lease', sub: 'Annual review OK', eur: 0 },
        { lane: 3, type: 'EXCEPTION', title: 'Surcharge +€600', sub: 'Unagreed freight fee', eur: 600 },
        { lane: 3, type: 'EXCEPTION', title: 'Budget +14%', sub: 'Purchasing overrun', eur: 1450 },
        // Disguised traps B2B
        { lane: 3, visualLane: 0, disguised: true, type: 'INVOICE', title: 'Cloud IT #712', sub: '€3,400 ≠ €2,800!', eur: 600 },
        { lane: 3, visualLane: 0, disguised: true, type: 'INVOICE', title: 'Logistics #204', sub: 'DUPLICATE (€2,200)', eur: 2200 },
        { lane: 3, visualLane: 1, disguised: true, type: 'DELIVERY', title: 'Warehouse #509', sub: 'Received 14/20 only!', eur: 450 },
        { lane: 3, visualLane: 2, disguised: true, type: 'CONTRACT', title: 'Vendor SLA', sub: 'Notice due today!', eur: 1500 },
        { lane: 3, visualLane: 2, disguised: true, type: 'QUERY', title: 'Intern Buyer', sub: 'Send PDF to public AI', eur: 700 },
      ],
    },
  };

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
      levelUp: () => {
        tone(523.25, 0.09, 'sine', 0.05, 0);
        tone(659.25, 0.09, 'sine', 0.05, 0.07);
        tone(783.99, 0.15, 'sine', 0.05, 0.14);
      },
      gameOver: () => {
        tone(330, 0.14, 'triangle', 0.05, 0);
        tone(262, 0.16, 'triangle', 0.05, 0.12);
        tone(196, 0.28, 'triangle', 0.05, 0.24);
      },
    };
  })();

  // Precarga de imágenes reales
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
    overlayPause: document.getElementById('overlay-pause'),
    overlayGameover: document.getElementById('overlay-gameover'),
    brandHomeLink: document.getElementById('brand-home-link'),
    backSiteLink: document.getElementById('back-site-link'),
    resKaitoLink: document.getElementById('res-kaito-link'),

    btnLangEs: document.getElementById('btn-lang-es'),
    btnLangEn: document.getElementById('btn-lang-en'),
    btnPause: document.getElementById('btn-pause'),
    pauseLabel: document.getElementById('pause-label'),
    btnResume: document.getElementById('btn-resume'),
    btnPauseRestart: document.getElementById('btn-pause-restart'),
    btnSound: document.getElementById('btn-sound'),
    soundIcon: document.getElementById('sound-icon'),

    sectorHotel: document.getElementById('sector-hotel'),
    sectorB2b: document.getElementById('sector-b2b'),
    badgeSector: document.getElementById('badge-sector'),

    btnStart: document.getElementById('btn-start'),
    btnReplay: document.getElementById('btn-replay'),
    btnCopy: document.getElementById('btn-copy'),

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

  function detectInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('lang');
      if (q === 'en' || q === 'es') return q;
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'en' || stored === 'es') return stored;
    } catch (_) {}
    return 'es';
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
    lang: detectInitialLang(),
    sector: 'hotel', // 'hotel' | 'b2b'
    mode: 'intro', // 'intro' | 'playing' | 'gameover'
    paused: false,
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

    stacks: [[], [], [], []],
    cleanStreakPerLane: [0, 0, 0, 0],

    deck: [],
    activeDoc: null,
    nextDoc: null,
    softDropping: false,

    // Power-ups & Piloto Automático Kairós (ráfaga de 3 docs)
    powerups: [],
    nextKairosIn: 5.0,
    nextKaitoIn: 10.5,
    kaitoSlowRemain: 0,
    kairosBurstRemain: 0,
    kairosBurstTimer: 0,

    // Efectos visuales 2D
    particles: [],
    floatingTexts: [],
    beams: [],
    sweepY: null,
    shakeTimer: 0,
  };

  function t() {
    return I18N[state.lang] || I18N.es;
  }

  function formatEur(n) {
    const rounded = Math.round(n);
    if (state.lang === 'en') {
      return `€${rounded.toLocaleString('en-US')}`;
    }
    return `${rounded.toLocaleString('es-ES', { useGrouping: 'always' })} €`;
  }

  function formatNum(n) {
    return n.toLocaleString(state.lang === 'en' ? 'en-US' : 'es-ES');
  }

  // Aplicar idioma en toda la interfaz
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

    // Actualizar enlaces externos según idioma del sitio
    const homeHref = state.lang === 'en' ? 'https://www.kairosia.digital/en/' : 'https://www.kairosia.digital/';
    const kaitoHref = state.lang === 'en' ? 'https://www.kairosia.digital/en/kaito/' : 'https://www.kairosia.digital/kaito/';
    els.brandHomeLink.href = homeHref;
    els.backSiteLink.href = homeHref;
    els.resKaitoLink.href = kaitoHref;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });

    if (state.mode === 'intro') {
      els.liveLog.innerHTML = `<li class="log-item">${dict.logWelcome}</li>`;
    }

    // Re-traducir etiquetas del siguiente documento si cambia idioma
    updateNextPreview();
    syncSidebarHUD();
  }

  function setSector(sector) {
    state.sector = sector === 'b2b' ? 'b2b' : 'hotel';
    els.sectorHotel.classList.toggle('active', state.sector === 'hotel');
    els.sectorHotel.setAttribute('aria-pressed', String(state.sector === 'hotel'));
    els.sectorB2b.classList.toggle('active', state.sector === 'b2b');
    els.sectorB2b.setAttribute('aria-pressed', String(state.sector === 'b2b'));
    syncSidebarHUD();
  }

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

  function getCurrentPool() {
    const sectorDeck = DECKS[state.sector] || DECKS.hotel;
    return sectorDeck[state.lang] || sectorDeck.es;
  }

  function drawDocTemplate() {
    const pool = getCurrentPool();
    const allowDisguised = state.level >= 2 || state.docsPlaced >= 6;

    if (state.deck.length === 0) {
      state.deck = shuffle(pool);
    }

    let pickedIndex = -1;
    if (!allowDisguised) {
      pickedIndex = state.deck.findIndex((d) => !d.disguised);
    } else {
      // A partir de nivel 2 mezclamos trampas camufladas de forma equilibrada
      const wantDisguised = Math.random() < Math.min(0.55, 0.28 + (state.level - 2) * 0.09);
      pickedIndex = state.deck.findIndex((d) => Boolean(d.disguised) === wantDisguised);
    }

    if (pickedIndex === -1) pickedIndex = 0;
    const [item] = state.deck.splice(pickedIndex, 1);
    return { ...item };
  }

  function spawnNextActiveDoc() {
    const tpl = state.nextDoc || drawDocTemplate();
    state.nextDoc = drawDocTemplate();

    const visualTarget = tpl.visualLane !== undefined ? tpl.visualLane : tpl.lane;
    let startCol = Math.floor(Math.random() * LANE_COUNT);
    if (startCol === visualTarget && Math.random() < 0.72) {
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
    const capped = Math.min(220, base);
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
      life: 1.2,
      maxLife: 1.2,
    });
  }

  // ==================== INICIO, PAUSA Y FIN ====================

  function startGame() {
    const dict = t();
    state.mode = 'playing';
    state.paused = false;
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
    state.deck = shuffle(getCurrentPool());
    state.nextDoc = drawDocTemplate();
    state.powerups = [];
    state.nextKairosIn = 5.0;
    state.nextKaitoIn = 10.5;
    state.kaitoSlowRemain = 0;
    state.kairosBurstRemain = 0;
    state.kairosBurstTimer = 0;
    state.particles = [];
    state.floatingTexts = [];
    state.beams = [];
    state.sweepY = null;
    state.shakeTimer = 0;

    els.overlayIntro.classList.add('hidden');
    els.overlayPause.classList.add('hidden');
    els.overlayGameover.classList.add('hidden');
    els.btnPause.classList.remove('hidden');
    els.pauseLabel.textContent = dict.pauseBtn;
    els.btnPause.setAttribute('aria-pressed', 'false');

    const sectorName = state.sector === 'b2b' ? dict.sectorChipB2b : dict.sectorChipHotel;
    els.liveLog.innerHTML = '';
    pushLog(dict.logStart.replace('{sector}', sectorName), '');

    spawnNextActiveDoc();
    syncSidebarHUD();
  }

  function togglePause(forceState = null) {
    if (state.mode !== 'playing') return;
    const dict = t();
    state.paused = forceState !== null ? Boolean(forceState) : !state.paused;
    els.overlayPause.classList.toggle('hidden', !state.paused);
    els.btnPause.setAttribute('aria-pressed', String(state.paused));
    els.pauseLabel.textContent = state.paused ? dict.resumeBtnShort : dict.pauseBtn;
  }

  function triggerGameOver() {
    const dict = t();
    state.mode = 'gameover';
    state.paused = false;
    els.btnPause.classList.add('hidden');
    els.overlayPause.classList.add('hidden');

    SoundFX.gameOver();
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      saveBestScore(state.bestScore);
    }

    let rank = dict.ranks.transition;
    if (state.docsPlaced >= 28 && state.kairosUses + state.kaitoUses >= 3) {
      rank = dict.ranks.top;
    } else if (state.docsPlaced >= 16) {
      rank = dict.ranks.director;
    } else if (state.docsPlaced >= 8) {
      rank = dict.ranks.connected;
    }

    els.resRank.textContent = rank;
    els.resSummary.textContent = dict.summaryTpl
      .replace('{docs}', String(state.docsPlaced))
      .replace('{eur}', formatEur(state.eurProtected))
      .replace('{k1}', String(state.kairosUses))
      .replace('{k2}', String(state.kaitoUses));

    els.resScore.textContent = formatNum(state.score);
    els.resBest.textContent = formatNum(state.bestScore);
    els.resDocs.textContent = String(state.docsPlaced);
    els.resEur.textContent = formatEur(state.eurProtected);
    els.resKairos.textContent = String(state.kairosUses);
    els.resKaito.textContent = String(state.kaitoUses);

    syncSidebarHUD();
    els.overlayGameover.classList.remove('hidden');
  }

  // ==================== COLOCACIÓN Y PODERES ====================

  function moveActiveLane(delta) {
    if (state.mode !== 'playing' || state.paused || !state.activeDoc) return;
    const nextCol = Math.max(0, Math.min(LANE_COUNT - 1, state.activeDoc.col + delta));
    if (nextCol !== state.activeDoc.col) {
      state.activeDoc.col = nextCol;
      SoundFX.move();
    }
  }

  function setActiveLane(col) {
    if (state.mode !== 'playing' || state.paused || !state.activeDoc) return;
    const clamped = Math.max(0, Math.min(LANE_COUNT - 1, col));
    if (clamped !== state.activeDoc.col) {
      state.activeDoc.col = clamped;
      SoundFX.move();
    }
  }

  function hardDrop() {
    if (state.mode !== 'playing' || state.paused || !state.activeDoc) return;
    const doc = state.activeDoc;
    doc.y = getLandingY(doc.col);
    resolveLanding(doc, false);
  }

  function resolveLanding(doc, byKairos = false) {
    const dict = t();
    const col = doc.col;
    const targetCol = doc.lane;
    const laneMeta = LANE_META[targetCol];
    const laneLabel = dict.lanes[targetCol];
    const cx = col * LANE_W + LANE_W / 2;
    const cy = Math.min(DOCK_Y - 20, doc.y + DOC_H / 2);

    if (col === targetCol || byKairos) {
      const sharpBonus = !byKairos && doc.disguised && state.kaitoSlowRemain <= 0 ? 50 : 0;
      const ptsBase = (byKairos ? 180 : 100) + sharpBonus;
      const gained = ptsBase * state.combo;
      const prevLevel = state.level;

      state.score += gained;
      state.docsPlaced += 1;
      state.level = Math.min(10, 1 + Math.floor(state.docsPlaced / 6));
      state.combo = Math.min(5, state.combo + 1);

      if (doc.eur > 0) {
        state.eurProtected += doc.eur;
      } else if (byKairos) {
        state.eurProtected += 120;
      }

      if (!byKairos && state.stacks[col].length > 0) {
        state.cleanStreakPerLane[col] += 1;
        if (state.cleanStreakPerLane[col] >= 2) {
          state.stacks[col].pop();
          state.cleanStreakPerLane[col] = 0;
          addFloatingText(cx, cy - 26, dict.unjammed, '#059669');
        }
      }

      SoundFX.placeOk(state.combo);
      spawnParticles(cx, cy, byKairos ? '#008f8c' : laneMeta.color, 18);
      addFloatingText(
        cx,
        cy,
        byKairos
          ? `${dict.kairosBurstPill} +${gained}`
          : sharpBonus > 0
            ? `+${gained} · ${dict.sharpEye}`
            : `+${gained} · ${laneLabel.dest}`,
        byKairos ? '#008f8c' : laneMeta.color
      );

      if (state.level > prevLevel) {
        SoundFX.levelUp();
        if (state.level === 2) {
          addFloatingText(LOGICAL_W / 2, 130, dict.level2Alert, '#d97706');
          pushLog(dict.level2Alert, 'log-err');
        } else {
          addFloatingText(
            LOGICAL_W / 2,
            130,
            dict.levelUp.replace('{n}', String(state.level)),
            '#008f8c'
          );
        }
      }

      if (byKairos) {
        pushLog(
          dict.logKairos.replace('{title}', doc.title).replace('{lane}', laneLabel.name),
          'log-kairos'
        );
      } else if (doc.eur > 0) {
        pushLog(
          dict.logTrapOk.replace('{title}', doc.title).replace('{eur}', formatEur(doc.eur)),
          ''
        );
      }
    } else {
      state.combo = 1;
      state.cleanStreakPerLane[col] = 0;
      state.stacks[col].push({
        title: doc.title,
        expectedIdx: targetCol,
      });
      state.shakeTimer = 0.28;
      SoundFX.placeBad();
      spawnParticles(cx, cy, '#ef4444', 12);
      addFloatingText(cx, cy - 8, `✕ ${dict.wasWord} ${laneLabel.name}`, '#dc2626');
      pushLog(
        dict.logErr
          .replace('{title}', doc.title)
          .replace('{wrong}', dict.lanes[col].name)
          .replace('{right}', laneLabel.name),
        'log-err'
      );

      const topY = DOCK_Y - state.stacks[col].length * STACK_H;
      if (topY <= COLLAPSE_Y) {
        state.activeDoc = null;
        syncSidebarHUD();
        triggerGameOver();
        return;
      }

      // Salvavidas: si una columna está a punto de colapsar, acelera la aparición de Kairós
      const maxStack = Math.max(...state.stacks.map((s) => s.length));
      if (maxStack >= 8) {
        state.nextKairosIn = Math.min(state.nextKairosIn, 2.8);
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
    if (state.powerups.some((p) => p.kind === kind)) return;
    const x = 86 + Math.random() * (LOGICAL_W - 172);
    const y = 135 + Math.random() * 195;
    state.powerups.push({
      kind,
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

  function zapActiveDocWithKairos(fromX, fromY) {
    if (!state.activeDoc) return;
    const doc = state.activeDoc;
    const targetX = doc.lane * LANE_W + LANE_W / 2;
    const targetY = DOCK_Y - 26;
    state.beams.push({
      x1: fromX,
      y1: fromY,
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
  }

  function activatePowerup(kind, fromX = null, fromY = null) {
    if (state.paused) return false;
    const idx = state.powerups.findIndex((p) => p.kind === kind);
    if (idx === -1) return false;

    const dict = t();
    const p = state.powerups[idx];
    const px = fromX ?? p.x;
    const py = fromY ?? p.y;
    state.powerups.splice(idx, 1);

    if (kind === 'kairos') {
      state.kairosUses += 1;
      SoundFX.kairosLaser();

      // Limpia 1 fila inferior de bloques erróneos en todas las columnas
      let clearedErrors = 0;
      for (let c = 0; c < LANE_COUNT; c++) {
        if (state.stacks[c].length > 0) {
          state.stacks[c].shift();
          clearedErrors += 1;
        }
      }
      if (clearedErrors > 0) state.sweepY = DOCK_Y - 12;

      // Ráfaga piloto automático de 3 documentos seguidos
      state.kairosBurstRemain = 3;
      state.kairosBurstTimer = 0.42;
      if (state.activeDoc) {
        state.kairosBurstRemain -= 1;
        zapActiveDocWithKairos(px, py);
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
      addFloatingText(px, py - 10, dict.kaitoSlowPill, '#0369a1');
      pushLog(dict.logKaito, 'log-kaito');
      syncSidebarHUD();
      return true;
    }

    return false;
  }

  // ==================== BUCLE PRINCIPAL ====================

  function update(dt) {
    if (state.paused) return;

    state.time += dt;

    if (state.shakeTimer > 0) {
      state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    }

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

    // Ráfaga de Piloto Automático Kairós (coloca los siguientes documentos automáticamente)
    if (state.kairosBurstRemain > 0) {
      state.kairosBurstTimer -= dt;
      if (state.kairosBurstTimer <= 0 && state.activeDoc) {
        state.kairosBurstRemain -= 1;
        state.kairosBurstTimer = 0.42;
        SoundFX.kairosLaser();
        zapActiveDocWithKairos(LOGICAL_W / 2, 42);
      }
    }

    // Temporizador cámara lenta + escáner forense Kaito
    if (state.kaitoSlowRemain > 0) {
      state.kaitoSlowRemain = Math.max(0, state.kaitoSlowRemain - dt);
      const pct = (state.kaitoSlowRemain / KAITO_SLOWMO_DURATION) * 100;
      els.kaitoSlowmoWrap.classList.remove('hidden');
      els.kaitoSlowmoBar.style.width = `${pct}%`;
      els.statusKaito.textContent = `${state.kaitoSlowRemain.toFixed(1)} s`;
      if (state.kaitoSlowRemain === 0) syncSidebarHUD();
    }

    // Generación periódica de poderes flotantes
    state.nextKairosIn -= dt;
    if (state.nextKairosIn <= 0) {
      spawnPowerup('kairos');
      const maxStack = Math.max(...state.stacks.map((s) => s.length));
      state.nextKairosIn = maxStack >= 7 ? 8.5 : 12.5;
    }

    state.nextKaitoIn -= dt;
    if (state.nextKaitoIn <= 0) {
      spawnPowerup('kaito');
      state.nextKaitoIn = 13.5;
    }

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
    const dict = t();
    ctx.save();
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    if (state.shakeTimer > 0) {
      const mag = state.shakeTimer * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Fondo arquitectónico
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

    // Resaltado columna activa + guía Kaito
    if (state.mode === 'playing' && state.activeDoc) {
      const col = state.activeDoc.col;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.035)';
      ctx.fillRect(col * LANE_W, 0, LANE_W, DOCK_Y);

      if (state.kaitoSlowRemain > 0) {
        const target = state.activeDoc.lane;
        const pulse = 0.12 + 0.06 * Math.sin(state.time * 7);
        ctx.fillStyle = `rgba(2, 132, 199, ${pulse})`;
        ctx.fillRect(target * LANE_W + 2, 0, LANE_W - 4, DOCK_Y);

        ctx.fillStyle = '#0369a1';
        drawRoundedRect(target * LANE_W + 8, 12, LANE_W - 16, 24, 6);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(dict.kaitoGuide, target * LANE_W + LANE_W / 2, 28);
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

    // Línea de colapso + aviso de riesgo si hay columna alta
    const maxStack = Math.max(...state.stacks.map((s) => s.length));
    const dangerHigh = maxStack >= 8 && state.mode === 'playing';
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = dangerHigh
      ? `rgba(239, 68, 68, ${0.55 + 0.4 * Math.sin(state.time * 10)})`
      : 'rgba(239, 68, 68, 0.55)';
    ctx.lineWidth = dangerHigh ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(0, COLLAPSE_Y);
    ctx.lineTo(LOGICAL_W, COLLAPSE_Y);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(220, 38, 38, 0.8)';
    ctx.font = '700 9.5px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(dict.collapseLine, LOGICAL_W - 10, COLLAPSE_Y - 6);

    if (dangerHigh) {
      ctx.fillStyle = 'rgba(220, 38, 38, 0.92)';
      drawRoundedRect(12, COLLAPSE_Y + 8, 224, 22, 999);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 9.5px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(dict.dangerBanner, 22, COLLAPSE_Y + 22);
    }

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
        ctx.fillText(`${dict.wasWord} ${dict.lanes[blk.expectedIdx].name}`, bx + bw / 2, by + 29);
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
      const revealedByKaito = doc.disguised && state.kaitoSlowRemain > 0;
      const displayLaneIdx = revealedByKaito
        ? 3
        : doc.visualLane !== undefined
          ? doc.visualLane
          : doc.lane;
      const displayMeta = LANE_META[displayLaneIdx];
      const ghostX = doc.col * LANE_W + (LANE_W - DOC_W) / 2;
      const ghostY = getLandingY(doc.col);

      if (ghostY > doc.y + 8) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = doc.col === doc.lane ? LANE_META[doc.lane].color : '#94a3b8';
        ctx.lineWidth = 1.5;
        drawRoundedRect(ghostX, ghostY, DOC_W, DOC_H, 8);
        ctx.stroke();
        ctx.restore();
      }

      drawDocumentSprite(doc.visualX, doc.y, doc, displayMeta, revealedByKaito, dict);
    }

    // Dock inferior
    drawDockBar(dict);

    // Rayos láser de Kairós IA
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

    // Power-ups flotantes
    for (const p of state.powerups) {
      drawPowerupBadge(p, dict);
    }

    // Partículas
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Textos flotantes
    for (const ft of state.floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = '800 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    // Marco brillante cuando Kaito Slow-Mo + Escáner Forense está activo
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
      ctx.fillText(`${dict.kaitoSlowPill} · ${state.kaitoSlowRemain.toFixed(1)}s`, 22, 28);
    }

    ctx.restore();
  }

  function drawDocumentSprite(x, y, doc, laneMeta, revealedByKaito, dict) {
    ctx.save();
    // Sombra
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    drawRoundedRect(x + 2, y + 4, DOC_W, DOC_H, 8);
    ctx.fill();

    // Cuerpo del papel (si Kaito revela trampa, borde rojo pulsante)
    ctx.fillStyle = revealedByKaito ? '#fff7ed' : '#ffffff';
    ctx.strokeStyle = revealedByKaito ? '#dc2626' : laneMeta.color;
    ctx.lineWidth = revealedByKaito ? 2.6 : 2;
    drawRoundedRect(x, y, DOC_W, DOC_H, 8);
    ctx.fill();
    ctx.stroke();

    // Banda lateral
    ctx.fillStyle = revealedByKaito ? '#dc2626' : laneMeta.color;
    drawRoundedRect(x, y, 7, DOC_H, [8, 0, 0, 8]);
    ctx.fill();

    // Esquina doblada
    ctx.fillStyle = revealedByKaito ? '#fee2e2' : laneMeta.tint;
    ctx.beginPath();
    ctx.moveTo(x + DOC_W - 14, y);
    ctx.lineTo(x + DOC_W, y + 14);
    ctx.lineTo(x + DOC_W - 14, y + 14);
    ctx.closePath();
    ctx.fill();

    // Etiqueta de tipo
    ctx.fillStyle = revealedByKaito ? '#dc2626' : laneMeta.color;
    ctx.font = '800 9px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(doc.type, x + 13, y + 16);

    // Título corto
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 10.5px Inter, sans-serif';
    ctx.fillText(doc.title, x + 13, y + 32);

    // Subtítulo (resaltado sutil si contiene anomalía)
    ctx.fillStyle = doc.disguised ? '#b45309' : '#475569';
    ctx.font = doc.disguised ? '700 9.5px Inter, sans-serif' : '600 9.5px Inter, sans-serif';
    ctx.fillText(doc.sub, x + 13, y + 46);

    // Pill "🔍 TRAMPA" cuando Kaito destapa una anomalía camuflada
    if (revealedByKaito) {
      ctx.fillStyle = '#dc2626';
      drawRoundedRect(x + 14, y - 10, 76, 16, 999);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 8.5px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(dict.trapPill, x + 52, y + 1);
    }

    ctx.restore();
  }

  function drawDockBar(dict) {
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
      const lane = LANE_META[i];
      const label = dict.lanes[i];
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
      ctx.fillText(label.name, lx + lw / 2, ly + 43);

      ctx.fillStyle = lane.color;
      ctx.font = '700 9.5px Inter, sans-serif';
      ctx.fillText(label.dest, lx + lw / 2, ly + 57);
    }
  }

  function drawPowerupBadge(p, dict) {
    const isKairos = p.kind === 'kairos';
    const primary = isKairos ? '#008f8c' : '#528099';
    const pulse = 1 + 0.08 * Math.sin(state.time * 7);
    const r = p.radius;

    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, (r + 8) * pulse, 0, Math.PI * 2);
    ctx.fillStyle = isKairos ? 'rgba(0, 143, 140, 0.18)' : 'rgba(2, 132, 199, 0.18)';
    ctx.fill();

    const frac = Math.max(0, p.life / p.maxLife);
    ctx.beginPath();
    ctx.arc(p.x, p.y, r + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = primary;
    ctx.stroke();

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

    const label = isKairos ? dict.kairosPill : dict.kaitoPill;
    ctx.fillStyle = primary;
    drawRoundedRect(p.x - 50, p.y + r + 5, 100, 18, 999);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 9px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, p.x, p.y + r + 17);

    ctx.restore();
  }

  // ==================== SINCRONIZACIÓN UI LATERAL ====================

  function updateNextPreview() {
    const dict = t();
    if (!state.nextDoc) {
      els.nextPreview.style.borderLeftColor = '#008f8c';
      els.nextType.textContent = dict.lanes[0].name;
      els.nextType.style.color = LANE_META[0].color;
      els.nextTitle.textContent = dict.waitingStart;
      els.nextDest.textContent = `${dict.destWord} ${dict.lanes[0].dest}`;
      return;
    }

    const displayIdx =
      state.nextDoc.disguised && state.kaitoSlowRemain <= 0
        ? state.nextDoc.visualLane
        : state.nextDoc.lane;
    const laneMeta = LANE_META[displayIdx];
    const laneLabel = dict.lanes[displayIdx];

    els.nextPreview.style.borderLeftColor = laneMeta.color;
    els.nextType.textContent = state.nextDoc.type;
    els.nextType.style.color = laneMeta.color;
    els.nextTitle.textContent = `${state.nextDoc.title} · ${state.nextDoc.sub}`;
    els.nextDest.textContent = `${dict.destWord} ${laneLabel.name} (${laneLabel.dest})`;
  }

  function syncSidebarHUD() {
    const dict = t();
    els.hudScore.textContent = formatNum(state.score);
    els.hudDocs.textContent = String(state.docsPlaced);
    els.hudEur.textContent = formatEur(state.eurProtected);
    els.hudCombo.textContent = `x${state.combo}`;
    els.hudBest.textContent = `${formatNum(state.bestScore)} pts`;
    els.badgeLevel.textContent = `${dict.levelWord} ${state.level}`;
    els.badgeSector.textContent =
      state.sector === 'b2b' ? dict.sectorChipB2b : dict.sectorChipHotel;

    const kairosVisible = state.powerups.some((p) => p.kind === 'kairos');
    const kaitoVisible = state.powerups.some((p) => p.kind === 'kaito');

    els.sideBtnKairos.disabled = !kairosVisible;
    els.sideBtnKairos.classList.toggle('is-ready', kairosVisible);
    els.statusKairos.textContent = kairosVisible ? dict.pressNow : dict.waiting;

    els.sideBtnKaito.disabled = !kaitoVisible;
    els.sideBtnKaito.classList.toggle('is-ready', kaitoVisible);
    if (state.kaitoSlowRemain > 0) {
      els.statusKaito.textContent = `${state.kaitoSlowRemain.toFixed(1)} s`;
      els.kaitoSlowmoWrap.classList.remove('hidden');
    } else {
      els.kaitoSlowmoWrap.classList.add('hidden');
      els.statusKaito.textContent = kaitoVisible ? dict.pressNow : dict.waiting;
    }
  }

  // ==================== GESTOS SWIPE, RATÓN Y TECLADO ====================

  let dragState = {
    active: false,
    startX: 0,
    startY: 0,
    lastAnchorX: 0,
    movedHoriz: false,
  };

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((e.clientY - rect.top) / rect.height) * LOGICAL_H,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (state.mode !== 'playing' || state.paused) return;
    const { x, y } = getCanvasCoords(e);

    // 1) Prioridad máxima: poderes flotantes (Kairós o Kaito)
    for (let i = state.powerups.length - 1; i >= 0; i--) {
      const p = state.powerups[i];
      if (Math.hypot(x - p.x, y - p.y) <= p.radius + 16) {
        activatePowerup(p.kind, p.x, p.y);
        return;
      }
    }

    dragState = {
      active: true,
      startX: x,
      startY: y,
      lastAnchorX: x,
      movedHoriz: false,
    };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragState.active || state.mode !== 'playing' || state.paused) return;
    const { x } = getCanvasCoords(e);
    const dx = x - dragState.lastAnchorX;
    if (Math.abs(dx) >= 42) {
      moveActiveLane(dx > 0 ? 1 : -1);
      dragState.lastAnchorX = x;
      dragState.movedHoriz = true;
    }
  });

  function finishPointerGesture(e) {
    if (!dragState.active) return;
    const wasMovedHoriz = dragState.movedHoriz;
    const startX = dragState.startX;
    const startY = dragState.startY;
    dragState.active = false;

    if (state.mode !== 'playing' || state.paused) return;
    const { x, y } = getCanvasCoords(e);
    const dx = x - startX;
    const dy = y - startY;

    if (!wasMovedHoriz) {
      if (dy >= 40 && dy > Math.abs(dx)) {
        hardDrop();
        return;
      }
      const clickedCol = Math.max(0, Math.min(LANE_COUNT - 1, Math.floor(x / LANE_W)));
      if (state.activeDoc && clickedCol === state.activeDoc.col && y >= DOCK_Y - 30) {
        hardDrop();
      } else {
        setActiveLane(clickedCol);
      }
    }
  }

  canvas.addEventListener('pointerup', finishPointerGesture);
  canvas.addEventListener('pointercancel', () => {
    dragState.active = false;
  });

  document.addEventListener('keydown', (e) => {
    if (state.mode !== 'playing') return;
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      e.preventDefault();
      togglePause();
      return;
    }
    if (state.paused) return;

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

  els.btnLangEs.addEventListener('click', () => applyLanguage('es'));
  els.btnLangEn.addEventListener('click', () => applyLanguage('en'));
  els.sectorHotel.addEventListener('click', () => setSector('hotel'));
  els.sectorB2b.addEventListener('click', () => setSector('b2b'));

  els.btnPause.addEventListener('click', () => togglePause());
  els.btnResume.addEventListener('click', () => togglePause(false));
  els.btnPauseRestart.addEventListener('click', startGame);

  els.btnStart.addEventListener('click', startGame);
  els.btnReplay.addEventListener('click', startGame);

  els.btnSound.addEventListener('click', () => {
    const on = SoundFX.toggle();
    els.btnSound.setAttribute('aria-pressed', String(on));
    els.soundIcon.textContent = on ? '🔊' : '🔇';
  });

  els.btnCopy.addEventListener('click', async () => {
    const dict = t();
    const msg = dict.copyTpl
      .replace('{score}', formatNum(state.score))
      .replace('{docs}', String(state.docsPlaced))
      .replace('{eur}', formatEur(state.eurProtected))
      .replace('{k1}', String(state.kairosUses))
      .replace('{k2}', String(state.kaitoUses));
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

  // Bucle de animación
  function loop(ts) {
    if (!state.lastTs) state.lastTs = ts;
    const dt = Math.min(0.05, Math.max(0, (ts - state.lastTs) / 1000));
    state.lastTs = ts;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  applyLanguage(state.lang);
  setSector(state.sector);
  requestAnimationFrame(loop);
})();
