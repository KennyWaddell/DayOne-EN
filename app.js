(() => {
  'use strict';

  const DayOne = window.DayOne;
  const { DAY_MS, MAX_INTERVAL_DAYS, UNITS } = DayOne.config;
  const {
    normalizeText,
    normalizeSpanishText,
    getPrimarySpanishPhrase,
    isAnswerCorrect,
    shuffle,
    renderSceneImg,
    renderVisualIcon,
    showInlineMsg,
    setupTwoStepDanger
  } = DayOne.utils;
  const {
    loadState,
    saveState,
    getDeckCards,
    getOfficialCards,
    getUnitCards,
    getDueStats,
    updateSm2,
    getHardCards,
    getAchievements
  } = DayOne.storage;
  const {
    hasCardAudio,
    preloadSpriteBlob,
    unlockSpriteAudio,
    speakCardTimes,
    clearAutoSpeak,
    clearAutoSpeakTimer,
    setAutoSpeakTimeout,
    initSpeech,
    isSpeechRecognitionSupported,
    startSpeechRecognition,
    stopSpeechRecognition
  } = DayOne.audio;
  const { renderAchievementsView, downloadAchievementPng } = DayOne.share;
  const {
    renderCustomList,
    handleCustomSubmit,
    resetCustomForm,
    handleBulkImport,
    handleAnkiImport,
    loadSampleCustomCards,
    exportAnkiCsv,
    exportBackup,
    importBackup
  } = DayOne.custom;
  const {
    getStoryStats,
    renderStoriesGrid,
    openStory,
    closeStory,
    handleStoryKey
  } = DayOne.stories;

  let state = loadState();
  let activeUnit = null; // null = repaso aleatorio, 'global' = desafío oficial, 'hard' = difíciles, o unidad
  let sessionQueue = [];
  let sessionTotal = 0;
  let sessionDone = 0;
  let celebratedThisSession = false;
  let autoStep = 0;
  let currentCard = null;
  let currentMode = 'choice';
  let currentDirection = 'es-en';
  let cardAnswered = false;
  let scoredThisCard = false;
  let requeuedCurrent = false;
  let hintUsedThisCard = false;
  let sessionErrors = {};
  let practiceAnyway = false;
  let deferredInstallPrompt = null;
  let toastTimer = null;
  let confettiTimer = null;
  let isMicListening = false;
  let resetRevealBtn = () => {};

  const $ = (id) => document.getElementById(id);
  const els = {
    btnHome: $('btn-home'),
    hudScore: $('hud-score'),
    hudStreak: $('hud-streak'),
    hudAchievementsBtn: $('hud-achievements-btn'),
    hudAchievements: $('hud-achievements'),
    themeToggle: $('theme-toggle'),
    themeIcon: $('theme-icon'),
    confettiLayer: $('confetti-layer'),
    tabBtns: Array.from(document.querySelectorAll('.tab-btn')),
    views: {
      study: $('view-study'),
      custom: $('view-custom'),
      guide: $('view-guide'),
      backup: $('view-backup'),
      achievements: $('view-achievements')
    },
    roadmapPanel: $('roadmap-panel'),
    levelPills: Array.from(document.querySelectorAll('.level-pill')),
    btnRandomMix: $('btn-random-mix'),
    btnHardReview: $('btn-hard-review'),
    btnGlobalChallenge: $('btn-global-challenge'),
    unitsGrid: $('units-grid'),
    progressLabel: $('progress-label'),
    dueLabel: $('due-label'),
    progressBarWrap: $('progress-bar-wrap'),
    progressFill: $('progress-fill'),
    lessonPanel: $('lesson-panel'),
    btnBackRoadmap: $('btn-back-roadmap'),
    btnRestartLesson: $('btn-restart-lesson'),
    lessonTitle: $('lesson-title'),
    lessonCounter: $('lesson-counter'),
    toastBanner: $('toast-banner'),
    studyEmpty: $('study-empty'),
    emptyVisual: $('empty-visual'),
    emptyTitle: $('empty-title'),
    emptyDesc: $('empty-desc'),
    btnPracticeAnyway: $('btn-practice-anyway'),
    appVersionBadge: $('app-version-badge'),
    btnEmptyBack: $('btn-empty-back'),
    storyPanel: $('story-panel'),
    btnStoryBack: $('btn-story-back'),
    storyTitle: $('story-title'),
    storyErrors: $('story-errors'),
    storyCounter: $('story-counter'),
    btnStoryRestart: $('btn-story-restart'),
    storyFeed: $('story-feed'),
    btnStoryContinue: $('btn-story-continue'),
    storyResult: $('story-result'),
    storyResultTitle: $('story-result-title'),
    storyResultDesc: $('story-result-desc'),
    btnStoryResultRepeat: $('btn-story-result-repeat'),
    btnStoryResultBack: $('btn-story-result-back'),
    studyCard: $('study-card'),
    cardBadge: $('card-badge'),
    modePills: Array.from(document.querySelectorAll('.mode-pill')),
    cardAttempts: $('card-attempts'),
    btnDirection: $('btn-direction'),
    btnAutoAudio: $('btn-auto-audio'),
    btnSpeak: $('btn-speak'),
    promptArea: $('prompt-area'),
    promptHintLabel: $('prompt-hint-label'),
    cardEmoji: $('card-emoji'),
    cardPrompt: $('card-prompt'),
    btnDictationPlay: $('btn-dictation-play'),
    modeChoice: $('mode-choice'),
    choiceGrid: $('choice-grid'),
    modeBlocks: $('mode-blocks'),
    blocksAnswer: $('blocks-answer'),
    blocksBank: $('blocks-bank'),
    btnBlocksClear: $('btn-blocks-clear'),
    btnBlocksCheck: $('btn-blocks-check'),
    modeType: $('mode-type'),
    typeLabel: $('type-label'),
    typeInput: $('type-input'),
    btnTypeCheck: $('btn-type-check'),
    modeMatch: $('mode-match'),
    matchLabel: $('match-label'),
    matchGrid: $('match-grid'),
    feedbackBox: $('feedback-box'),
    feedbackTitle: $('feedback-title'),
    feedbackDetail: $('feedback-detail'),
    tutorBox: $('tutor-box'),
    tutorTitle: $('tutor-title'),
    tutorWhy: $('tutor-why'),
    tutorSuggestion: $('tutor-suggestion'),
    tutorExample: $('tutor-example'),
    kbdLegend: $('kbd-legend'),
    btnHint: $('btn-hint'),
    btnMic: $('btn-mic'),
    btnKnown: $('btn-known'),
    btnReveal: $('btn-reveal'),
    btnRetry: $('btn-retry'),
    btnNext: $('btn-next'),
    achievementsGrid: $('achievements-grid'),
    learnerNameInput: $('learner-name-input'),
    btnShareSummaryPng: $('btn-share-summary-png'),
    customForm: $('custom-form'),
    customFormTitle: $('custom-form-title'),
    customEditId: $('custom-edit-id'),
    customEs: $('custom-es'),
    customEn: $('custom-en'),
    customEmoji: $('custom-emoji'),
    customHint: $('custom-hint'),
    customExample: $('custom-example'),
    btnCustomCancel: $('btn-custom-cancel'),
    customFormMsg: $('custom-form-msg'),
    bulkInput: $('bulk-input'),
    btnBulkImport: $('btn-bulk-import'),
    bulkMsg: $('bulk-msg'),
    ankiOrder: $('anki-order'),
    ankiFile: $('anki-file'),
    ankiMsg: $('anki-msg'),
    btnPracticeCustom: $('btn-practice-custom'),
    btnPracticeCustomRandom: $('btn-practice-custom-random'),
    btnLoadSample: $('btn-load-sample'),
    sampleMsg: $('sample-msg'),
    customCount: $('custom-count'),
    customList: $('custom-list'),
    btnExportAnki: $('btn-export-anki'),
    btnCustomClearAll: $('btn-custom-clear-all'),
    btnExportJson: $('btn-export-json'),
    importFile: $('import-file'),
    backupMsg: $('backup-msg'),
    btnResetProgress: $('btn-reset-progress'),
    resetMsg: $('reset-msg'),
    btnInstallPwa: $('btn-install-pwa'),
    pwaStatusText: $('pwa-status-text')
  };

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    els.themeIcon.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState(state);
  }

  function launchConfetti() {
    if (!els.confettiLayer) return;
    clearTimeout(confettiTimer);
    els.confettiLayer.textContent = '';
    for (let i = 0; i < 24; i++) {
      const piece = document.createElement('span');
      piece.className = `confetti-piece confetti-c${i % 5} confetti-x${i % 10} confetti-d${i % 4}`;
      els.confettiLayer.appendChild(piece);
    }
    confettiTimer = setTimeout(() => {
      if (els.confettiLayer) els.confettiLayer.textContent = '';
    }, 2200);
  }

  function resolveDirection() {
    if (state.direction === 'en-es') return 'en-es';
    if (state.direction === 'mix') return Math.random() < 0.5 ? 'en-es' : 'es-en';
    return 'es-en';
  }

  function applyDirectionUI() {
    if (!els.btnDirection) return;
    const dir = state.direction;
    const isActive = dir === 'en-es' || dir === 'mix';
    els.btnDirection.classList.toggle('is-active', isActive);
    els.btnDirection.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    if (dir === 'en-es') {
      els.btnDirection.textContent = '⇄ EN→ES';
      els.btnDirection.title = 'Modo inverso: ves inglés y traduces al español (pulsa para cambiar a Mix)';
    } else if (dir === 'mix') {
      els.btnDirection.textContent = '⇄ Mix';
      els.btnDirection.title = 'Modo mixto: alterna aleatoriamente ES→EN y EN→ES en cada tarjeta';
    } else {
      els.btnDirection.textContent = '⇄ ES→EN';
      els.btnDirection.title = 'Modo normal: ves español y traduces al inglés (pulsa para invertir)';
    }
  }

  function toggleDirection() {
    unlockSpriteAudio();
    const order = ['es-en', 'en-es', 'mix'];
    const idx = order.indexOf(state.direction);
    state.direction = order[(idx + 1) % order.length];
    applyDirectionUI();
    saveState(state);
    if (currentCard && !cardAnswered) {
      sessionQueue.unshift(currentCard);
      renderNextCard();
    } else if (cardAnswered && !els.lessonPanel.hidden) {
      renderNextCard();
    }
  }

  function applyAutoAudioUI() {
    if (!els.btnAutoAudio) return;
    const on = Boolean(state.autoAudio);
    els.btnAutoAudio.classList.toggle('is-active', on);
    els.btnAutoAudio.setAttribute('aria-pressed', on ? 'true' : 'false');
    els.btnAutoAudio.textContent = on ? 'Auto 🎧' : 'Auto 🔇';
  }

  function toggleAutoAudio() {
    unlockSpriteAudio();
    state.autoAudio = !state.autoAudio;
    applyAutoAudioUI();
    saveState(state);
    if (state.autoAudio && currentCard && currentMode !== 'match') {
      speakCardTimes(currentCard, 1);
    }
  }

  function speakCurrent() {
    unlockSpriteAudio();
    clearAutoSpeakTimer();
    if (!currentCard || currentMode === 'match') return;
    speakCardTimes(currentCard, 1);
  }

  function scheduleAutoSpeak(delayMs = 0, cardOverride = null, times = 1) {
    clearAutoSpeakTimer();
    if (!state.autoAudio) return;
    const targetCard = cardOverride || currentCard;
    if (!targetCard || !hasCardAudio(targetCard)) return;
    const run = () => {
      if (!els.views.study.hidden && !els.lessonPanel.hidden) {
        speakCardTimes(targetCard, times);
      }
    };
    if (delayMs <= 0) {
      run();
    } else {
      setAutoSpeakTimeout(run, delayMs);
    }
  }

  function getSessionCards() {
    if (activeUnit === 'global') return getOfficialCards();
    if (activeUnit === 'hard') return getHardCards(state, sessionErrors);
    return activeUnit ? getUnitCards(state, state.deck, activeUnit) : getDeckCards(state, state.deck);
  }

  function updateHudAndProgress() {
    els.hudScore.textContent = String(state.score);
    els.hudStreak.textContent = String(state.streak);
    const achievements = getAchievements(state);
    const unlockedCount = achievements.filter((a) => a.unlocked).length;
    els.hudAchievements.textContent = `${unlockedCount}/${achievements.length}`;

    const now = Date.now();
    const levelNames = {
      a1: 'A1 · Básico',
      a2: 'A2 · Elemental',
      dev: 'Dev · Código',
      custom: 'Mis Tarjetas'
    };
    const storyStats = getStoryStats(state);
    els.levelPills.forEach((pill) => {
      const lvl = pill.dataset.level;
      if (lvl === 'stories') {
        pill.textContent = `Relatos (${storyStats.perfect}/${storyStats.total})`;
        return;
      }
      if (lvl === 'sounds') {
        const soundCount = DayOne.guide?.SOUND_GUIDE?.length || 30;
        pill.textContent = `Sonidos (${soundCount})`;
        return;
      }
      const stats = getDueStats(state, getDeckCards(state, lvl), now);
      pill.textContent = `${levelNames[lvl]} (${stats.due})`;
    });

    if (state.deck === 'stories') {
      const pct = storyStats.total > 0 ? Math.round((storyStats.perfect / storyStats.total) * 100) : 0;
      const pending = Math.max(0, storyStats.total - storyStats.perfect);
      els.progressLabel.textContent = `${storyStats.perfect} / ${storyStats.total} relatos dominados`;
      els.dueLabel.textContent = pending === 0 ? '¡Todos los relatos dominados!' : `${pending} pendientes por dominar`;
      els.progressFill.style.width = `${pct}%`;
      els.progressBarWrap.setAttribute('aria-valuenow', String(pct));
    } else if (state.deck === 'sounds') {
      const soundCount = DayOne.guide?.SOUND_GUIDE?.length || 30;
      const groupCount = DayOne.guide?.SOUND_GROUPS?.length || 4;
      els.progressLabel.textContent = `${soundCount} sonidos clave en ${groupCount} grupos`;
      els.dueLabel.textContent = 'Pulsa un grupo para desplegar · 1.0x / 0.70x';
      els.progressFill.style.width = '100%';
      els.progressBarWrap.setAttribute('aria-valuenow', '100');
    } else {
      const stats = getDueStats(state, getDeckCards(state, state.deck), now);
      const pct = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;

      els.progressLabel.textContent = `${stats.mastered} / ${stats.total} dominadas`;
      const newWord = stats.newCount === 1 ? 'nueva' : 'nuevas';
      const reviewWord = stats.reviewCount === 1 ? 'repaso' : 'repasos';
      els.dueLabel.textContent = `${stats.newCount} ${newWord} · ${stats.reviewCount} ${reviewWord} hoy`;
      els.progressFill.style.width = `${pct}%`;
      els.progressBarWrap.setAttribute('aria-valuenow', String(pct));
    }

    const hardCount = getHardCards(state, sessionErrors).length;
    els.btnHardReview.textContent = `🎯 Difíciles (${hardCount})`;
    els.btnHardReview.disabled = hardCount === 0;
    els.btnGlobalChallenge.textContent = `🔥 Desafío Global (${getOfficialCards().length})`;
  }

  function createUnitCard(unit, cards) {
    const stats = getDueStats(state, cards, Date.now());
    const pct = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `unit-card${stats.total > 0 && stats.mastered === stats.total ? ' is-done' : ''}`;

    const icon = document.createElement('div');
    icon.className = 'unit-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = unit.icon || '📚';

    const body = document.createElement('div');
    body.className = 'unit-body';

    const top = document.createElement('div');
    top.className = 'unit-top';

    const num = document.createElement('span');
    num.className = 'unit-num';
    num.textContent = `Unidad ${unit.num}`;

    const status = document.createElement('span');
    status.className = 'unit-status';
    status.textContent = stats.due > 0
      ? `${stats.mastered}/${stats.total} · ${stats.due} pendientes`
      : `${stats.mastered}/${stats.total} dominadas · Al día ✓`;

    top.appendChild(num);
    top.appendChild(status);

    const title = document.createElement('h3');
    title.className = 'unit-title';
    title.textContent = unit.title;

    const desc = document.createElement('p');
    desc.className = 'unit-desc';
    desc.textContent = unit.desc;

    const bar = document.createElement('div');
    bar.className = 'unit-bar';
    const fill = document.createElement('div');
    fill.className = 'unit-bar-fill';
    fill.style.width = `${pct}%`;
    bar.appendChild(fill);

    body.appendChild(top);
    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(bar);

    btn.appendChild(icon);
    btn.appendChild(body);
    btn.addEventListener('click', () => startSession(unit));
    return btn;
  }

  const CUSTOM_UNIT = {
    id: 'custom-all',
    num: 1,
    title: 'Mis Tarjetas',
    icon: '📝',
    scene: 'study',
    desc: 'Tus frases y vocabulario propio.',
    categories: ['Personalizado']
  };

  function renderRoadmap() {
    clearAutoSpeak();
    stopSpeechRecognition();
    isMicListening = false;
    updateMicBtnUI();
    clearTimeout(toastTimer);
    if (els.toastBanner) els.toastBanner.hidden = true;
    els.roadmapPanel.hidden = false;
    els.lessonPanel.hidden = true;
    closeStory(els);
    els.btnRandomMix.hidden = state.deck === 'stories' || state.deck === 'sounds';
    els.unitsGrid.classList.toggle('is-sounds', state.deck === 'sounds');
    els.levelPills.forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.level === state.deck);
    });

    updateHudAndProgress();
    els.unitsGrid.textContent = '';

    if (state.deck === 'sounds') {
      DayOne.guide?.renderPronunciationGuide?.(els.unitsGrid);
      return;
    }

    if (state.deck === 'stories') {
      renderStoriesGrid(state, els, (story) => {
        openStory(story, state, els, (passedClean) => {
          updateHudAndProgress();
          if (passedClean) launchConfetti();
        });
      });
      return;
    }

    if (state.deck === 'custom') {
      const custom = state.customCards || [];
      if (custom.length === 0) {
        const card = document.createElement('div');
        card.className = 'card empty-state';
        const p = document.createElement('p');
        p.textContent = 'Aún no tienes tarjetas personalizadas. Créalas en "Mis Mazos" o carga 60 frases de ejemplo.';
        const actions = document.createElement('div');
        actions.className = 'empty-actions';
        const btnSample = document.createElement('button');
        btnSample.type = 'button';
        btnSample.className = 'btn btn-primary';
        btnSample.textContent = '📥 Cargar ejemplo (60 frases)';
        btnSample.addEventListener('click', () => {
          loadSampleCustomCards(state, els, updateHudAndProgress);
          renderRoadmap();
        });
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-secondary';
        btn.textContent = 'Ir a Mis Mazos';
        btn.addEventListener('click', () => switchView('custom'));
        actions.appendChild(btnSample);
        actions.appendChild(btn);
        card.appendChild(p);
        card.appendChild(actions);
        els.unitsGrid.appendChild(card);
        return;
      }

      els.unitsGrid.appendChild(createUnitCard(CUSTOM_UNIT, custom));
      return;
    }

    const units = UNITS[state.deck] || [];
    units.forEach((unit) => {
      const cards = getUnitCards(state, state.deck, unit);
      els.unitsGrid.appendChild(createUnitCard(unit, cards));
    });
  }

  function buildSessionQueue() {
    const cards = getSessionCards();
    const now = Date.now();
    if (activeUnit === 'global') {
      sessionQueue = shuffle([...cards]);
    } else if (activeUnit === 'hard') {
      sessionQueue = [...cards];
    } else {
      const due = cards.filter((c) => {
        const p = state.progress[c.id];
        return !p || p.nextReview <= now;
      });

      if (due.length > 0) {
        sessionQueue = activeUnit ? [...due] : shuffle([...due]);
      } else if (practiceAnyway && cards.length > 0) {
        sessionQueue = activeUnit ? [...cards] : shuffle([...cards]);
      } else {
        sessionQueue = [];
      }
    }

    sessionTotal = sessionQueue.length;
    sessionDone = 0;
    celebratedThisSession = false;
  }

  function startSession(unit) {
    activeUnit = unit;
    practiceAnyway = false;
    unlockSpriteAudio();
    els.roadmapPanel.hidden = true;
    els.lessonPanel.hidden = false;
    if (unit === 'global') {
      els.lessonTitle.textContent = `Desafío Global (${getOfficialCards().length})`;
    } else if (unit === 'hard') {
      els.lessonTitle.textContent = `Repaso de difíciles (${getHardCards(state, sessionErrors).length})`;
    } else if (unit) {
      els.lessonTitle.textContent = `Unidad ${unit.num} · ${unit.title}`;
    } else {
      els.lessonTitle.textContent = `Repaso aleatorio (${state.deck.toUpperCase()})`;
    }

    buildSessionQueue();
    renderNextCard();
  }

  function updateModePillsUI() {
    els.modePills.forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.mode === state.mode);
    });
  }

  function resolveMode(card) {
    const canMatch = getSessionCards().length >= 2 || getDeckCards(state, 'all').length >= 2;
    const canAudio = hasCardAudio(card);
    if (state.mode === 'match') return canMatch ? 'match' : 'choice';
    if (state.mode === 'dictation') return canAudio ? 'dictation' : 'type';
    if (state.mode !== 'auto') return state.mode;
    const cycle = ['choice', 'blocks', 'type'];
    if (canAudio) cycle.push('dictation');
    if (canMatch) cycle.push('match');
    return cycle[autoStep % cycle.length];
  }

  function updateKbdLegend() {
    const parts = [];
    if (currentMode === 'choice') parts.push('1–4 elegir');
    else if (currentMode === 'blocks') parts.push('Toca palabras · Enter comprobar · Retroceso quitar');
    else if (currentMode === 'match') parts.push('Une cada pareja');
    else parts.push('Enter comprobar');

    if (cardAnswered) parts.push('Enter siguiente');
    if (currentMode !== 'match' && hasCardAudio(currentCard)) parts.push('R audio');
    els.kbdLegend.textContent = `Atajos: ${parts.join(' · ')}`;
  }

  function renderEmptyState() {
    currentCard = null;
    els.studyCard.hidden = true;
    els.studyEmpty.hidden = false;
    els.lessonCounter.textContent = `${sessionTotal} / ${sessionTotal}`;
    const scopeStats = getDueStats(state, getSessionCards(), Date.now());
    els.btnPracticeAnyway.hidden = activeUnit === 'hard' && scopeStats.total === 0;
    const isWinnerEnd = (activeUnit === 'hard' && scopeStats.total === 0 && sessionDone > 0)
      || (scopeStats.total > 0 && scopeStats.mastered >= scopeStats.total);
    const emptyScene = isWinnerEnd ? 'winners' : (scopeStats.total === 0 ? 'study' : 'celebration');
    els.emptyVisual.textContent = '';
    const emptyWrap = document.createElement('div');
    emptyWrap.className = 'prompt-scene-wrap empty-scene-wrap';
    renderSceneImg(emptyWrap, emptyScene, isWinnerEnd ? '🏆' : '🎉', 'scene-img-lg');
    els.emptyVisual.appendChild(emptyWrap);

    if (activeUnit === 'hard' && scopeStats.total === 0) {
      els.emptyTitle.textContent = sessionDone > 0 ? '¡Difíciles superadas!' : 'Sin tarjetas difíciles';
      els.emptyDesc.textContent = sessionDone > 0
        ? `Repasaste ${sessionDone} ${sessionDone === 1 ? 'tarjeta difícil' : 'tarjetas difíciles'} y ya salieron de tu lista de refuerzo.`
        : 'No tienes tarjetas con errores pendientes por reforzar.';
    } else if (scopeStats.total === 0) {
      els.emptyTitle.textContent = 'Sin tarjetas aún';
      els.emptyDesc.textContent = 'Añade tarjetas en este nivel para empezar.';
    } else if (scopeStats.mastered >= scopeStats.total) {
      els.emptyTitle.textContent = '¡Unidad dominada!';
      els.emptyDesc.textContent = `Dominaste ${scopeStats.mastered}/${scopeStats.total} tarjetas. ¡Excelente trabajo!`;
    } else {
      const rest = scopeStats.total - scopeStats.mastered;
      els.emptyTitle.textContent = '¡Unidad al día!';
      els.emptyDesc.textContent = `¡Hoy estás al día! Llevas ${scopeStats.mastered}/${scopeStats.total} dominadas (requieren 2 repasos); las ${rest} restantes volverán en su próximo repaso (mañana).`;
    }
    if (sessionTotal > 0 && sessionDone > 0 && !celebratedThisSession) {
      celebratedThisSession = true;
      if (activeUnit === 'global' && sessionDone >= getOfficialCards().length && !state.globalChallengeDone) {
        state.globalChallengeDone = true;
        saveState(state);
        updateHudAndProgress();
      }
      launchConfetti();
    }
  }

  function renderNextCard() {
    clearAutoSpeak();
    stopSpeechRecognition();
    isMicListening = false;
    updateMicBtnUI();
    updateHudAndProgress();
    updateModePillsUI();
    resetRevealBtn();

    if (sessionQueue.length === 0) {
      renderEmptyState();
      return;
    }

    els.studyEmpty.hidden = true;
    els.studyCard.hidden = false;

    currentCard = sessionQueue.shift();
    currentMode = resolveMode(currentCard);
    currentDirection = resolveDirection();
    autoStep += 1;
    cardAnswered = false;
    scoredThisCard = false;
    requeuedCurrent = false;
    hintUsedThisCard = false;

    const isReverse = currentDirection === 'en-es';
    const isMatch = currentMode === 'match';
    const isDictation = currentMode === 'dictation';

    const currentIndex = Math.min(sessionDone + 1, sessionTotal);
    els.lessonCounter.textContent = `${currentIndex} / ${sessionTotal}`;
    els.cardBadge.textContent = `${currentCard.emoji || '📝'} ${currentCard.level} · ${currentCard.category}`;
    if (currentCard.level === 'Mío') {
      els.cardEmoji.textContent = currentCard.emoji || '📝';
    } else {
      renderVisualIcon(els.cardEmoji, currentCard.emoji, currentCard.category, 'prompt-svg', currentCard.scene || '', true);
    }
    els.cardPrompt.textContent = isReverse ? currentCard.en : currentCard.es;

    els.promptArea.hidden = isMatch;
    if (isDictation) {
      els.promptHintLabel.textContent = isReverse
        ? 'Escucha y traduce al español'
        : 'Escucha y escribe en inglés';
    } else {
      els.promptHintLabel.textContent = isReverse
        ? 'Traduce al español'
        : 'Traduce al inglés';
    }
    els.cardPrompt.hidden = isDictation;
    els.btnDictationPlay.hidden = !isDictation;
    els.btnSpeak.hidden = isMatch || !hasCardAudio(currentCard);

    if (els.typeLabel) {
      els.typeLabel.textContent = isReverse ? 'Tu respuesta en español:' : 'Tu respuesta en inglés:';
    }
    els.typeInput.placeholder = isReverse ? 'Ej: Hola, ¿cómo estás?' : 'Ej: Hello, how are you?';
    if (els.matchLabel) {
      els.matchLabel.textContent = isReverse
        ? 'Toca una tarjeta en inglés y su pareja en español:'
        : 'Toca una tarjeta en español y su pareja en inglés:';
    }

    const errs = sessionErrors[currentCard.id] || 0;
    if (errs > 0 && !isMatch) {
      els.cardAttempts.hidden = false;
      els.cardAttempts.textContent = `Errores: ${errs}`;
    } else {
      els.cardAttempts.hidden = true;
    }

    els.feedbackBox.hidden = true;
    els.feedbackBox.className = 'feedback-box';
    els.tutorBox.hidden = true;
    els.btnHint.hidden = isMatch;
    els.btnMic.hidden = isMatch || isReverse || !isSpeechRecognitionSupported();
    els.btnKnown.hidden = isMatch;
    els.btnReveal.hidden = isMatch;
    els.btnRetry.hidden = true;
    els.btnNext.hidden = true;

    els.modeChoice.hidden = currentMode !== 'choice';
    els.modeBlocks.hidden = currentMode !== 'blocks';
    els.modeType.hidden = !(currentMode === 'type' || isDictation);
    els.modeMatch.hidden = !isMatch;

    if (currentMode === 'choice') {
      renderChoiceMode(currentCard);
    } else if (currentMode === 'blocks') {
      renderBlocksMode(currentCard);
    } else if (isMatch) {
      renderMatchMode(currentCard);
    } else {
      renderTypeMode();
    }

    if (!isMatch && (isDictation || isReverse)) {
      scheduleAutoSpeak(0, currentCard, 1);
    }

    if (errs >= 3 && !isMatch) {
      showTutorBox(currentCard, true);
    }
    updateKbdLegend();
  }

  function buildChoiceOptions(card) {
    const reverse = currentDirection === 'en-es';
    if (reverse) {
      const targetNorm = normalizeSpanishText(card.es);
      const unitPool = getSessionCards();
      const deckPool = getDeckCards(state, activeUnit === 'global' || state.deck === 'custom' ? 'all' : state.deck);
      const distractors = [];
      const seen = new Set([targetNorm]);
      for (const candidate of [...shuffle([...unitPool]), ...shuffle([...deckPool])]) {
        if (distractors.length >= 3) break;
        const norm = normalizeSpanishText(candidate.es);
        if (!norm || seen.has(norm)) continue;
        seen.add(norm);
        distractors.push(candidate.es);
      }
      return shuffle([
        { text: card.es, correct: true },
        ...distractors.slice(0, 3).map((d) => ({ text: d, correct: false }))
      ]);
    }

    const distractors = Array.isArray(card.distractors) ? [...card.distractors] : [];
    if (distractors.length < 3) {
      const pool = getDeckCards(state, 'all')
        .filter((c) => c.id !== card.id && normalizeText(c.en) !== normalizeText(card.en))
        .map((c) => c.en);
      shuffle(pool);
      for (const item of pool) {
        if (distractors.length >= 3) break;
        if (!distractors.includes(item)) distractors.push(item);
      }
    }
    return shuffle([
      { text: card.en, correct: true },
      ...distractors.slice(0, 3).map((d) => ({ text: d, correct: false }))
    ]);
  }

  function renderChoiceMode(card) {
    els.choiceGrid.textContent = '';
    const options = buildChoiceOptions(card);
    options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.dataset.correct = opt.correct ? '1' : '0';

      const keySpan = document.createElement('span');
      keySpan.className = 'choice-key';
      keySpan.textContent = String(idx + 1);

      const textSpan = document.createElement('span');
      textSpan.textContent = opt.text;

      btn.appendChild(keySpan);
      btn.appendChild(textSpan);
      btn.addEventListener('click', () => handleChoicePick(btn, opt.correct));
      els.choiceGrid.appendChild(btn);
    });
  }

  function handleChoicePick(btn, isCorrect) {
    if (cardAnswered) return;
    const buttons = Array.from(els.choiceGrid.querySelectorAll('.choice-btn'));
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.dataset.correct === '1') b.classList.add('is-correct');
    });
    if (!isCorrect) btn.classList.add('is-wrong');
    finalizeAttempt(isCorrect);
  }

  function buildBlockDecoys(card, targetWords, reverse = false) {
    const normWord = (w) => (reverse ? normalizeSpanishText(w) : w.toLowerCase());
    const targetLower = new Set(targetWords.map(normWord));
    const needed = targetWords.length <= 2 ? 3 : 2;
    const pool = [];
    const deckCards = getDeckCards(state, activeUnit === 'global' || state.deck === 'custom' ? 'all' : state.deck);
    for (const c of deckCards) {
      if (c.id === card.id) continue;
      const src = reverse ? getPrimarySpanishPhrase(c.es) : c.en;
      const words = src.replace(/[.,!?¡¿/()]/g, ' ').split(/\s+/).filter(Boolean);
      for (const w of words) {
        const nw = normWord(w);
        if (nw && !targetLower.has(nw) && !pool.some((p) => normWord(p) === nw)) {
          pool.push(w);
        }
      }
    }
    shuffle(pool);
    return pool.slice(0, needed);
  }

  function renderBlocksMode(card) {
    els.blocksAnswer.textContent = '';
    els.blocksBank.textContent = '';
    els.btnBlocksCheck.disabled = false;
    els.btnBlocksClear.disabled = false;

    const reverse = currentDirection === 'en-es';
    const targetText = reverse ? getPrimarySpanishPhrase(card.es) : card.en;
    const targetWords = targetText.replace(/[.,!?¡¿/()]/g, ' ').split(/\s+/).filter(Boolean);
    const decoys = buildBlockDecoys(card, targetWords, reverse);
    shuffle([...targetWords, ...decoys]).forEach((word) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'word-chip';
      chip.textContent = word;
      chip.addEventListener('click', () => {
        if (cardAnswered) return;
        if (chip.parentElement === els.blocksBank) {
          els.blocksAnswer.appendChild(chip);
        } else {
          els.blocksBank.appendChild(chip);
        }
      });
      els.blocksBank.appendChild(chip);
    });
  }

  function checkBlocksAnswer() {
    if (cardAnswered || !currentCard) return;
    const chosen = Array.from(els.blocksAnswer.querySelectorAll('.word-chip'))
      .map((el) => el.textContent)
      .join(' ');
    if (!chosen) return;
    els.btnBlocksCheck.disabled = true;
    els.btnBlocksClear.disabled = true;
    finalizeAttempt(isAnswerCorrect(chosen, currentCard, currentDirection === 'en-es'));
  }

  function renderMatchMode(card) {
    els.matchGrid.textContent = '';
    const unitPool = getSessionCards();
    const isDistinctPair = (c) =>
      c.id !== card.id &&
      normalizeText(c.en) !== normalizeText(card.en) &&
      normalizeText(c.es) !== normalizeText(card.es);
    const extraPool = shuffle(unitPool.filter(isDistinctPair));
    const fallbackPool = extraPool.length >= 3
      ? extraPool
      : shuffle(getDeckCards(state, activeUnit === 'global' ? 'all' : state.deck).filter(isDistinctPair));
    const pairs = [card];
    const seenEs = new Set([normalizeText(card.es)]);
    const seenEn = new Set([normalizeText(card.en)]);
    for (const candidate of [...extraPool, ...fallbackPool]) {
      if (pairs.length >= 6) break;
      const nEs = normalizeText(candidate.es);
      const nEn = normalizeText(candidate.en);
      if (seenEs.has(nEs) || seenEn.has(nEn)) continue;
      seenEs.add(nEs);
      seenEn.add(nEn);
      pairs.push(candidate);
    }

    const leftItems = shuffle([...pairs]);
    const rightItems = shuffle([...pairs]);
    if (pairs.length >= 2) {
      for (let i = 0; i < rightItems.length; i++) {
        if (rightItems[i].id === leftItems[i].id) {
          const j = rightItems.findIndex(
            (cand, idx) => idx !== i && cand.id !== leftItems[i].id && rightItems[i].id !== leftItems[idx].id
          );
          if (j !== -1) {
            [rightItems[i], rightItems[j]] = [rightItems[j], rightItems[i]];
          }
        }
      }
    }

    const leftCol = document.createElement('div');
    leftCol.className = 'match-col';
    const rightCol = document.createElement('div');
    rightCol.className = 'match-col';

    let selectedLeft = null;
    let selectedRight = null;
    let matchedCount = 0;
    let mistakes = 0;
    const failedPairs = new Set();
    const leftBtns = [];
    const rightBtns = [];

    const updateBlockedPairsUI = () => {
      leftBtns.forEach((b) => {
        const blocked = Boolean(selectedRight && !b.disabled && failedPairs.has(`${b.dataset.cardId}::${selectedRight.dataset.cardId}`));
        b.classList.toggle('is-pair-blocked', blocked);
      });
      rightBtns.forEach((b) => {
        const blocked = Boolean(selectedLeft && !b.disabled && failedPairs.has(`${selectedLeft.dataset.cardId}::${b.dataset.cardId}`));
        b.classList.toggle('is-pair-blocked', blocked);
      });
    };

    const tryMatch = () => {
      if (!selectedLeft || !selectedRight) {
        updateBlockedPairsUI();
        return;
      }
      const lBtn = selectedLeft;
      const rBtn = selectedRight;
      selectedLeft = null;
      selectedRight = null;
      lBtn.classList.remove('is-selected');
      rBtn.classList.remove('is-selected');
      updateBlockedPairsUI();

      if (lBtn.dataset.cardId === rBtn.dataset.cardId) {
        lBtn.classList.add('is-correct');
        rBtn.classList.add('is-correct');
        lBtn.disabled = true;
        rBtn.disabled = true;
        matchedCount += 1;
        const matchedCard = pairs.find((p) => p.id === lBtn.dataset.cardId);
        if (matchedCard) scheduleAutoSpeak(0, matchedCard, 1);
        if (matchedCount >= pairs.length) {
          finalizeAttempt(mistakes === 0, mistakes);
        }
      } else {
        failedPairs.add(`${lBtn.dataset.cardId}::${rBtn.dataset.cardId}`);
        mistakes += 1;
        els.cardAttempts.hidden = false;
        els.cardAttempts.textContent = `Errores: ${mistakes}`;
        lBtn.classList.add('is-wrong');
        rBtn.classList.add('is-wrong');
        setTimeout(() => {
          lBtn.classList.remove('is-wrong');
          rBtn.classList.remove('is-wrong');
        }, 550);
      }
    };

    const reverseMatch = currentDirection === 'en-es';
    leftItems.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'match-btn';
      btn.dataset.cardId = item.id;
      btn.textContent = reverseMatch ? item.en : item.es;
      btn.addEventListener('click', () => {
        if (cardAnswered || btn.disabled || btn.classList.contains('is-pair-blocked')) return;
        if (selectedLeft) selectedLeft.classList.remove('is-selected');
        selectedLeft = selectedLeft === btn ? null : btn;
        if (selectedLeft) selectedLeft.classList.add('is-selected');
        tryMatch();
      });
      leftBtns.push(btn);
      leftCol.appendChild(btn);
    });

    rightItems.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'match-btn';
      btn.dataset.cardId = item.id;
      btn.textContent = reverseMatch ? item.es : item.en;
      btn.addEventListener('click', () => {
        if (cardAnswered || btn.disabled || btn.classList.contains('is-pair-blocked')) return;
        if (selectedRight) selectedRight.classList.remove('is-selected');
        selectedRight = selectedRight === btn ? null : btn;
        if (selectedRight) selectedRight.classList.add('is-selected');
        tryMatch();
      });
      rightBtns.push(btn);
      rightCol.appendChild(btn);
    });

    els.matchGrid.appendChild(leftCol);
    els.matchGrid.appendChild(rightCol);
  }

  function renderTypeMode() {
    els.typeInput.value = '';
    els.typeInput.disabled = false;
    els.btnTypeCheck.disabled = false;
    els.typeInput.focus();
  }

  function checkTypeAnswer(event) {
    event.preventDefault();
    if (cardAnswered) {
      renderNextCard();
      return;
    }
    if (!currentCard) return;
    const val = els.typeInput.value.trim();
    if (!val) return;
    els.typeInput.disabled = true;
    els.btnTypeCheck.disabled = true;
    finalizeAttempt(isAnswerCorrect(val, currentCard, currentDirection === 'en-es'));
  }

  function finalizeAttempt(isCorrect, matchMistakes = 0) {
    stopSpeechRecognition();
    isMicListening = false;
    updateMicBtnUI();
    cardAnswered = true;
    els.btnMic.hidden = true;
    els.btnKnown.hidden = true;
    const isReverse = currentDirection === 'en-es';
    const expectedText = isReverse ? currentCard.es : currentCard.en;

    if (isCorrect) {
      let earned = 0;
      if (!scoredThisCard) {
        scoredThisCard = true;
        const hadErrors = (sessionErrors[currentCard.id] || 0) > 0;
        const isWrittenMode = currentMode === 'type' || currentMode === 'dictation';
        const quality = isWrittenMode && !hintUsedThisCard && !hadErrors
          ? 'strong'
          : (hintUsedThisCard || hadErrors ? 'hard' : 'normal');
        updateSm2(state, currentCard.id, true, quality);
        sessionDone += 1;
        state.streak += 1;
        state.bestStreak = Math.max(state.bestStreak || 0, state.streak);
        if (isWrittenMode) {
          state.typeCorrectCount = (state.typeCorrectCount || 0) + 1;
        }
        if (currentMode === 'dictation') {
          state.dictationCorrectCount = (state.dictationCorrectCount || 0) + 1;
        }
        const bonus = Math.min(20, state.streak * 2);
        earned = 10 + bonus;
        state.score += earned;
      }

      if (currentMode === 'dictation') els.cardPrompt.hidden = false;
      els.feedbackBox.className = 'feedback-box is-success';
      els.feedbackTitle.textContent = earned > 0 ? `¡Correcto! +${earned} pts` : '¡Correcto! (práctica repetida)';
      els.feedbackDetail.textContent = currentMode === 'dictation'
        ? `Inglés: "${currentCard.en}" · Español: ${currentCard.es}`
        : `Respuesta: "${expectedText}"`;
      els.btnHint.hidden = true;
      els.btnReveal.hidden = true;
      els.btnRetry.hidden = currentMode === 'choice';
      if (currentMode !== 'match') scheduleAutoSpeak(150, null, 1);
    } else {
      updateSm2(state, currentCard.id, false);
      state.streak = 0;
      const errs = (sessionErrors[currentCard.id] || 0) + 1;
      sessionErrors[currentCard.id] = errs;

      els.cardAttempts.hidden = false;
      els.cardAttempts.textContent = `Errores: ${errs}`;

      els.feedbackBox.className = 'feedback-box is-error';
      if (currentMode === 'match' && matchMistakes > 0) {
        els.feedbackTitle.textContent = `Incorrecto — ${matchMistakes} ${matchMistakes === 1 ? 'fallo' : 'fallos'} al emparejar`;
        els.feedbackDetail.textContent = 'Pulsa "Repetir" para intentarlo sin errores o "Siguiente".';
      } else if (currentMode !== 'choice' && errs < 3) {
        els.feedbackTitle.textContent = 'Incorrecto — inténtalo de nuevo';
        els.feedbackDetail.textContent = 'Pulsa "Repetir", pide una "Pista" o "Ver respuesta".';
        if (currentMode === 'dictation') scheduleAutoSpeak(150, null, 1);
      } else {
        if (currentMode === 'dictation') els.cardPrompt.hidden = false;
        els.feedbackTitle.textContent = 'Incorrecto — revisa la respuesta';
        els.feedbackDetail.textContent = `Forma correcta: "${expectedText}"`;
        els.btnReveal.hidden = true;
        if (currentMode !== 'match') scheduleAutoSpeak(150, null, 1);
      }

      if (!requeuedCurrent) {
        const insertAt = Math.min(2, sessionQueue.length);
        sessionQueue.splice(insertAt, 0, currentCard);
        requeuedCurrent = true;
      }

      els.btnRetry.hidden = currentMode === 'choice';

      if (errs >= 3) {
        showTutorBox(currentCard, true);
      }
    }

    els.feedbackBox.hidden = false;
    els.btnNext.hidden = false;
    saveState(state);
    updateHudAndProgress();
    updateKbdLegend();

    if (!isCorrect && currentMode !== 'choice') {
      els.btnRetry.focus();
    } else {
      els.btnNext.focus();
    }
  }

  function showToast(text) {
    if (!els.toastBanner) return;
    clearTimeout(toastTimer);
    els.toastBanner.textContent = text;
    els.toastBanner.hidden = false;
    toastTimer = setTimeout(() => {
      if (els.toastBanner) els.toastBanner.hidden = true;
    }, 2400);
  }

  function updateMicBtnUI() {
    if (!els.btnMic) return;
    els.btnMic.classList.toggle('is-listening', isMicListening);
    els.btnMic.setAttribute('aria-pressed', isMicListening ? 'true' : 'false');
    els.btnMic.textContent = isMicListening ? '🎙️ Escuchando...' : '🎙️ Hablar';
  }

  function toggleMicPractice() {
    if (!currentCard || cardAnswered || currentMode === 'match') return;
    if (isMicListening) {
      stopSpeechRecognition();
      isMicListening = false;
      updateMicBtnUI();
      return;
    }
    clearAutoSpeak();
    isMicListening = true;
    updateMicBtnUI();
    startSpeechRecognition({
      onResult: (transcripts) => {
        if (!currentCard || cardAnswered) return;
        const matched = transcripts.find((t) => isAnswerCorrect(t, currentCard, false));
        if (matched) {
          showToast(`🎙️ ¡Bien pronunciado! "${matched}"`);
          finalizeAttempt(true);
          return;
        }
        els.feedbackBox.className = 'feedback-box is-error';
        els.feedbackTitle.textContent = '🎙️ No coincidió del todo';
        els.feedbackDetail.textContent = `Escuchado: "${transcripts[0] || '...'}" — Inténtalo otra vez o respóndelo abajo.`;
        els.feedbackBox.hidden = false;
      },
      onError: (msg) => {
        els.feedbackBox.className = 'feedback-box is-error';
        els.feedbackTitle.textContent = '🎙️ Micrófono no disponible';
        els.feedbackDetail.textContent = msg;
        els.feedbackBox.hidden = false;
      },
      onEnd: () => {
        isMicListening = false;
        updateMicBtnUI();
      }
    });
  }

  function markCardKnown() {
    if (!currentCard || cardAnswered || currentMode === 'match') return;
    clearAutoSpeak();
    const cardId = currentCard.id;
    const prev = state.progress[cardId] || { easeFactor: 2.5, repetitions: 0 };
    state.progress[cardId] = {
      interval: MAX_INTERVAL_DAYS,
      easeFactor: Math.min(3.0, Math.max(prev.easeFactor || 2.5, 2.7)),
      repetitions: Math.max(prev.repetitions || 0, 3),
      lapses: 0,
      nextReview: Date.now() + MAX_INTERVAL_DAYS * DAY_MS
    };
    delete sessionErrors[cardId];
    sessionQueue = sessionQueue.filter((c) => c.id !== cardId);
    if (!scoredThisCard) {
      scoredThisCard = true;
      sessionDone += 1;
      state.score += 5;
    }
    saveState(state);
    showToast('✅ Marcada como conocida (+5 pts · próximo repaso en 31 días)');
    renderNextCard();
  }

  function retryCurrentCard() {
    if (!currentCard || !cardAnswered) return;
    clearAutoSpeak();
    if (requeuedCurrent) {
      const dupIdx = sessionQueue.indexOf(currentCard);
      if (dupIdx !== -1) sessionQueue.splice(dupIdx, 1);
      requeuedCurrent = false;
    }

    cardAnswered = false;
    els.feedbackBox.hidden = true;
    els.btnRetry.hidden = true;
    els.btnNext.hidden = true;
    if (currentMode === 'blocks') {
      renderBlocksMode(currentCard);
    } else if (currentMode === 'match') {
      renderMatchMode(currentCard);
    } else if (currentMode === 'type' || currentMode === 'dictation') {
      if (currentMode === 'dictation') els.cardPrompt.hidden = true;
      renderTypeMode();
    }
    if (currentMode === 'dictation' || (currentDirection === 'en-es' && currentMode !== 'match')) {
      scheduleAutoSpeak(0, currentCard, 1);
    }
    updateKbdLegend();
  }

  function revealCurrentAnswer() {
    if (!currentCard || els.btnReveal.hidden) return;
    if (!cardAnswered) {
      state.streak = 0;
      updateSm2(state, currentCard.id, false);
    }
    cardAnswered = true;
    if (currentMode === 'dictation') els.cardPrompt.hidden = false;
    const expectedText = currentDirection === 'en-es' ? currentCard.es : currentCard.en;

    if (currentMode === 'choice') {
      Array.from(els.choiceGrid.querySelectorAll('.choice-btn')).forEach((b) => {
        b.disabled = true;
        if (b.dataset.correct === '1') b.classList.add('is-correct');
      });
    } else if (currentMode === 'blocks') {
      els.btnBlocksCheck.disabled = true;
      els.btnBlocksClear.disabled = true;
    } else {
      els.typeInput.disabled = true;
      els.btnTypeCheck.disabled = true;
    }

    if (!requeuedCurrent) {
      const insertAt = Math.min(2, sessionQueue.length);
      sessionQueue.splice(insertAt, 0, currentCard);
      requeuedCurrent = true;
    }

    els.feedbackBox.className = 'feedback-box is-error';
    els.feedbackTitle.textContent = 'Respuesta revelada';
    els.feedbackDetail.textContent = `Forma correcta: "${expectedText}"`;
    els.feedbackBox.hidden = false;

    showTutorBox(currentCard, true);
    els.btnHint.hidden = true;
    els.btnMic.hidden = true;
    els.btnKnown.hidden = true;
    els.btnReveal.hidden = true;
    els.btnRetry.hidden = true;
    els.btnNext.hidden = false;
    scheduleAutoSpeak(150, null, 1);

    saveState(state);
    updateHudAndProgress();
    updateKbdLegend();
    els.btnNext.focus();
  }

  function showTutorBox(card, includeExample = false) {
    const isReverse = currentDirection === 'en-es';
    const targetPhrase = isReverse ? card.es : card.en;
    const words = targetPhrase.split(/\s+/).filter(Boolean);
    const firstWord = words[0] || '';
    const firstLetters = firstWord.slice(0, Math.min(2, firstWord.length));

    els.tutorTitle.textContent = includeExample ? 'Ayuda y explicación' : 'Pista y consejo';
    const baseHint = card.hint || 'Presta atención al orden sujeto + verbo en inglés.';
    if (currentMode === 'dictation') {
      els.tutorWhy.textContent = isReverse
        ? `Inglés: "${card.en}" · Consejo: ${baseHint}`
        : `Significado: "${card.es}" · Consejo: ${baseHint}`;
    } else {
      els.tutorWhy.textContent = `Consejo: ${baseHint}`;
    }
    const leechWarn = (sessionErrors[card.id] || 0) >= 4
      ? ' ⚠️ Tarjeta rebelde (4+ fallos): añádele una nota propia o repásala en 🎯 Difíciles.'
      : '';
    els.tutorSuggestion.textContent = `Sugerencia: Empieza con "${firstLetters}..." (${words.length} ${words.length === 1 ? 'palabra' : 'palabras'}).${leechWarn}`;
    if (includeExample) {
      els.tutorExample.textContent = card.example ? `Ejemplo: ${card.example}` : `Ejemplo: ${card.en} — ${card.es}`;
      els.tutorExample.hidden = false;
    } else {
      els.tutorExample.textContent = '';
      els.tutorExample.hidden = true;
    }
    els.tutorBox.hidden = false;
  }

  function switchView(viewName) {
    if (viewName !== 'study') {
      clearAutoSpeak();
      closeStory(els);
      stopSpeechRecognition();
      isMicListening = false;
      updateMicBtnUI();
    }
    Object.entries(els.views).forEach(([key, section]) => {
      section.hidden = key !== viewName;
    });
    els.tabBtns.forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (viewName === 'custom') renderCustomList(state, els, updateHudAndProgress);
    if (viewName === 'study') renderRoadmap();
    if (viewName === 'achievements') renderAchievementsView(state, els);
  }

  function handleGlobalKey(event) {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if ((!isTyping || event.altKey) && (event.key === 'r' || event.key === 'R')) {
      const inSounds = (!els.views.guide.hidden) || (!els.views.study.hidden && els.lessonPanel.hidden && state.deck === 'sounds');
      if (inSounds && DayOne.guide?.replayLastSound?.()) {
        event.preventDefault();
        return;
      }
    }
    if (els.views.study.hidden) return;
    if (handleStoryKey(event, els)) return;
    if (els.lessonPanel.hidden) return;

    if (!isTyping && ['1', '2', '3', '4'].includes(event.key) && currentMode === 'choice' && !cardAnswered) {
      const idx = Number(event.key) - 1;
      const btns = els.choiceGrid.querySelectorAll('.choice-btn');
      if (btns[idx]) btns[idx].click();
      return;
    }

    if ((!isTyping || event.altKey) && (event.key === 'r' || event.key === 'R')) {
      event.preventDefault();
      speakCurrent();
      return;
    }

    if (!isTyping && event.key === 'Backspace' && currentMode === 'blocks' && !cardAnswered) {
      const placed = els.blocksAnswer.querySelectorAll('.word-chip');
      if (placed.length > 0) {
        event.preventDefault();
        els.blocksBank.appendChild(placed[placed.length - 1]);
      }
      return;
    }

    if (event.key === 'Enter') {
      if (!cardAnswered) {
        if (currentMode === 'blocks') {
          event.preventDefault();
          checkBlocksAnswer();
          return;
        }
        if ((currentMode === 'type' || currentMode === 'dictation') && document.activeElement !== els.typeInput) {
          if (els.typeInput.value.trim()) {
            event.preventDefault();
            checkTypeAnswer(event);
          }
          return;
        }
      } else {
        const keepBtn = tag === 'BUTTON' && [els.btnRetry, els.btnSpeak, els.btnDictationPlay, els.btnHint, els.btnReveal].includes(document.activeElement);
        if (!isTyping && !keepBtn) {
          event.preventDefault();
          renderNextCard();
        }
      }
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        if (!reg || typeof reg.addEventListener !== 'function') return;
        reg.addEventListener('updatefound', () => {
          const nextSw = reg.installing;
          if (!nextSw || typeof nextSw.addEventListener !== 'function') return;
          nextSw.addEventListener('statechange', () => {
            if (nextSw.state === 'installed' && navigator.serviceWorker.controller) {
              showToast(`🔄 Nueva versión (${DayOne.config.APP_VERSION}) lista. Recarga para actualizar.`, 5000);
            }
          });
        });
      }).catch(() => {});
    }
  }

  function initPwaInstall() {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      els.btnInstallPwa.hidden = false;
      els.pwaStatusText.textContent = 'Tu navegador permite instalar DayOne para abrirla como app sin conexión.';
    });

    els.btnInstallPwa.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      els.btnInstallPwa.hidden = true;
    });
  }

  function init() {
    applyTheme();
    applyAutoAudioUI();
    applyDirectionUI();
    document.addEventListener('pointerdown', unlockSpriteAudio, { once: true, passive: true });

    els.btnHome.addEventListener('click', () => switchView('study'));
    els.hudAchievementsBtn.addEventListener('click', () => switchView('achievements'));
    els.learnerNameInput.value = state.learnerName || '';
    els.learnerNameInput.addEventListener('input', () => {
      state.learnerName = els.learnerNameInput.value.slice(0, 36);
      saveState(state);
    });
    els.btnShareSummaryPng.addEventListener('click', () => downloadAchievementPng(state, null));
    els.themeToggle.addEventListener('click', toggleTheme);
    els.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    els.levelPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.deck = pill.dataset.level;
        saveState(state);
        renderRoadmap();
      });
    });

    els.btnRandomMix.addEventListener('click', () => startSession(null));
    els.btnHardReview.addEventListener('click', () => startSession('hard'));
    els.btnGlobalChallenge.addEventListener('click', () => startSession('global'));
    els.btnBackRoadmap.addEventListener('click', () => {
      clearAutoSpeak();
      renderRoadmap();
    });
    els.btnStoryBack.addEventListener('click', renderRoadmap);
    els.btnStoryResultBack.addEventListener('click', renderRoadmap);
    els.btnRestartLesson.addEventListener('click', () => {
      autoStep = 0;
      sessionErrors = {};
      practiceAnyway = true;
      const cards = getSessionCards();
      sessionQueue = activeUnit && activeUnit !== 'global' ? [...cards] : shuffle([...cards]);
      sessionTotal = sessionQueue.length;
      sessionDone = 0;
      celebratedThisSession = false;
      renderNextCard();
    });
    els.btnEmptyBack.addEventListener('click', renderRoadmap);

    els.modePills.forEach((pill) => {
      pill.addEventListener('click', () => {
        unlockSpriteAudio();
        state.mode = pill.dataset.mode;
        saveState(state);
        if (currentCard && !cardAnswered) {
          sessionQueue.unshift(currentCard);
          renderNextCard();
        } else if (cardAnswered && !els.lessonPanel.hidden) {
          renderNextCard();
        } else {
          updateModePillsUI();
        }
      });
    });

    els.btnPracticeAnyway.addEventListener('click', () => {
      practiceAnyway = true;
      buildSessionQueue();
      renderNextCard();
    });

    els.btnDirection.addEventListener('click', toggleDirection);
    els.btnAutoAudio.addEventListener('click', toggleAutoAudio);
    els.btnSpeak.addEventListener('click', speakCurrent);
    els.btnDictationPlay.addEventListener('click', speakCurrent);

    els.btnBlocksClear.addEventListener('click', () => {
      if (cardAnswered) return;
      Array.from(els.blocksAnswer.querySelectorAll('.word-chip')).forEach((c) => {
        els.blocksBank.appendChild(c);
      });
    });
    els.btnBlocksCheck.addEventListener('click', checkBlocksAnswer);
    els.modeType.addEventListener('submit', checkTypeAnswer);
    els.btnHint.addEventListener('click', () => {
      if (currentCard) {
        hintUsedThisCard = true;
        showTutorBox(currentCard, false);
      }
    });
    els.btnMic.addEventListener('click', toggleMicPractice);
    els.btnKnown.addEventListener('click', markCardKnown);
    resetRevealBtn = setupTwoStepDanger(
      els.btnReveal,
      '👁️ Ver respuesta',
      '¿Seguro? Pulsa otra vez',
      revealCurrentAnswer
    );
    els.btnRetry.addEventListener('click', retryCurrentCard);
    els.btnNext.addEventListener('click', renderNextCard);

    els.customForm.addEventListener('submit', (ev) => handleCustomSubmit(ev, state, els, updateHudAndProgress));
    els.btnCustomCancel.addEventListener('click', () => resetCustomForm(els));
    els.btnBulkImport.addEventListener('click', () => handleBulkImport(state, els, updateHudAndProgress));
    els.ankiFile.addEventListener('change', (ev) => handleAnkiImport(ev, state, els, updateHudAndProgress));
    const launchCustomSession = (unitOrNull) => {
      if ((state.customCards || []).length === 0) return;
      state.deck = 'custom';
      saveState(state);
      switchView('study');
      startSession(unitOrNull);
    };
    els.btnPracticeCustom.addEventListener('click', () => launchCustomSession(CUSTOM_UNIT));
    els.btnPracticeCustomRandom.addEventListener('click', () => launchCustomSession(null));
    els.btnLoadSample.addEventListener('click', () => loadSampleCustomCards(state, els, updateHudAndProgress));
    els.btnExportAnki.addEventListener('click', () => exportAnkiCsv(state));
    setupTwoStepDanger(
      els.btnCustomClearAll,
      'Borrar todas',
      '¿Seguro? Pulsa otra vez',
      () => {
        (state.customCards || []).forEach((c) => {
          delete state.progress[c.id];
        });
        state.customCards = [];
        saveState(state);
        renderCustomList(state, els, updateHudAndProgress);
        updateHudAndProgress();
      }
    );

    els.btnExportJson.addEventListener('click', () => exportBackup(state));
    els.importFile.addEventListener('change', (ev) => {
      importBackup(ev, els, (nextState) => {
        state = nextState;
        sessionErrors = {};
        currentCard = null;
        sessionQueue = [];
        applyTheme();
        applyAutoAudioUI();
        applyDirectionUI();
        els.learnerNameInput.value = state.learnerName || '';
        renderCustomList(state, els, updateHudAndProgress);
        renderRoadmap();
      });
    });
    setupTwoStepDanger(
      els.btnResetProgress,
      'Reiniciar progreso de estudio',
      '¿Confirmar reinicio total?',
      () => {
        state.score = 0;
        state.streak = 0;
        state.bestStreak = 0;
        state.typeCorrectCount = 0;
        state.dictationCorrectCount = 0;
        state.globalChallengeDone = false;
        state.progress = {};
        sessionErrors = {};
        sessionQueue = [];
        saveState(state);
        renderRoadmap();
        showInlineMsg(els.resetMsg, 'Progreso reiniciado.');
      }
    );

    document.addEventListener('keydown', handleGlobalKey);

    initSpeech(() => {
      if (currentCard && currentMode !== 'match' && hasCardAudio(currentCard)) {
        els.btnSpeak.hidden = false;
      }
    });
    if (els.appVersionBadge && DayOne.config.APP_VERSION) {
      els.appVersionBadge.textContent = DayOne.config.APP_VERSION;
    }
    preloadSpriteBlob();
    registerServiceWorker();
    initPwaInstall();
    DayOne.guide?.renderPronunciationGuide?.(document.getElementById('guide-sounds-grid'));
    renderRoadmap();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
