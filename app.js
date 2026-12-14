(() => {
  'use strict';

  const STORAGE_KEY = 'dayone_state_v1';
  const DAY_MS = 86400000;
  const MAX_INTERVAL_DAYS = 31;
  const MIN_PNG_CARDS = 15;
  const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
  const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
  const msgTimers = new WeakMap();

  const EMOJI_TO_ICON = {
    '👋': 'wave', '🌅': 'sunrise', '🌙': 'moon', '🙏': 'pray', '🥹': 'pray',
    '🤝': 'handshake', '👍': 'handshake', '👌': 'handshake', '🪪': 'id-card',
    '🌎': 'globe', '🗺️': 'globe', '🇺🇸': 'globe', '🌴': 'globe', '🗼': 'globe',
    '😊': 'smile', '😄': 'smile', '🤗': 'smile', '🥳': 'smile', '😔': 'smile',
    '🥱': 'moon', '😴': 'moon', '🛌': 'moon', '🛏️': 'moon',
    '🗣️': 'speech', '💬': 'speech', '🔁': 'speech', '🔤': 'speech',
    '🍔': 'burger', '🥪': 'burger', '🍕': 'burger', '🥤': 'drink', '💧': 'drink',
    '🥛': 'drink', '🎂': 'cake', '🎈': 'cake', '🎉': 'cake',
    '🚫': 'no-entry', '❌': 'no-entry', '🙅': 'no-entry', '😠': 'no-entry',
    '❓': 'question', '🤔': 'question', '🤷': 'question', '🆘': 'question',
    '⌚': 'clock', '🕒': 'clock', '🕢': 'clock', '⏰': 'clock', '⏳': 'clock',
    '⏱️': 'clock', '🕕': 'clock', '📅': 'calendar', '📆': 'calendar', '🗓️': 'calendar',
    '💰': 'money', '💵': 'money', '💳': 'money', '☕': 'coffee', '🍵': 'coffee',
    '🍎': 'apple', '🍏': 'apple', '🍅': 'apple', '🍽️': 'restaurant', '🍳': 'restaurant',
    '🥞': 'restaurant', '🥗': 'restaurant', '🥡': 'restaurant', '🍲': 'restaurant',
    '🏠': 'house', '🏡': 'house', '🏢': 'house', '👨‍👩‍👧': 'house', '👨‍👩‍👧‍👦': 'house',
    '👶': 'house', '💍': 'house', '🐶': 'dog', '💼': 'briefcase', '💻': 'briefcase',
    '📚': 'books', '📖': 'books', '📜': 'books', '📋': 'books', '📝': 'books', '🔢': 'books',
    '🚌': 'bus', '🚦': 'bus', '➡️': 'bus', '⬆️': 'bus', '⬅️': 'bus', '🚶': 'bus',
    '🚗': 'car', '🚙': 'car', '✈️': 'plane', '🛫': 'plane',
    '☀️': 'sun', '🌤️': 'sun', '🥵': 'sun', '🌻': 'sun', '💐': 'sun',
    '🌧️': 'rain', '☔': 'rain', '🥶': 'rain', '📱': 'phone', '📞': 'phone', '📧': 'phone',
    '🔑': 'key', '📍': 'key', '📭': 'key', '🎒': 'key', '💺': 'key',
    '👕': 'shirt', '🧥': 'shirt', '👟': 'shirt', '🛍️': 'shopping', '🛒': 'shopping',
    '🏷️': 'shopping', '👜': 'shopping', '🏬': 'shopping',
    '🎬': 'movie', '🎸': 'movie', '🏆': 'trophy', '✨': 'trophy', '📏': 'trophy',
    '🩺': 'stethoscope', '🏥': 'stethoscope', '🤕': 'stethoscope', '🦶': 'stethoscope', '🏋️': 'stethoscope', '🚴': 'stethoscope', '🏊': 'stethoscope'
  };

  const CATEGORY_TO_ICON = {
    'Saludos': 'wave', 'Cortesía': 'pray', 'Presentación': 'id-card',
    'Verbo To Be': 'smile', 'Negación': 'no-entry', 'Preguntas': 'question',
    'Tiempo': 'clock', 'Números': 'clock', 'Comida': 'restaurant',
    'Familia': 'house', 'Objetos': 'key', 'Colores': 'shirt',
    'Rutina': 'clock', 'Lugares': 'house', 'Habilidad': 'speech',
    'Clima': 'sun', 'Pasado Simple': 'movie', 'Pasado To Be': 'movie',
    'Futuro (Going to)': 'plane', 'Futuro (Will)': 'phone', 'Planes': 'calendar',
    'Comparativos': 'trophy', 'Superlativos': 'trophy', 'Cuantificadores': 'books',
    'Descripciones': 'shirt', 'Modales': 'stethoscope', 'Presente Continuo': 'bus',
    'Presente Perfecto': 'globe', 'Frecuencia': 'coffee', 'Conectores': 'rain',
    'Restaurante': 'restaurant', 'Direcciones': 'bus', 'Trabajo': 'briefcase',
    'Compras': 'shopping', 'Salud': 'stethoscope', 'Tiempo libre': 'movie',
    'Posesión': 'key', 'Preferencias': 'coffee', 'Condicional 0/1': 'rain',
    'Conversación': 'speech', 'Personalizado': 'books',
    'HTML': 'books', 'CSS': 'briefcase', 'JavaScript': 'books', 'Consola y Git': 'briefcase',
    'Python': 'books', 'SQL y Bases de Datos': 'briefcase'
  };

  const EMOJI_TO_SCENE = {
    '👋': 'hello', '🙋': 'hello', '🤝': 'hello', '🙏': 'hello', '🥹': 'hello', '👍': 'hello', '🌻': 'hello',
    '🪪': 'profile', '👤': 'profile', '🧑‍🎓': 'profile', '🌎': 'travel', '🗺️': 'map', '🇺🇸': 'profile',
    '😊': 'chat', '😄': 'chat', '🤗': 'chat', '🥳': 'celebration', '🎉': 'celebration', '🗣️': 'chat', '💬': 'chat', '🔁': 'chat',
    '🚫': 'chat', '❌': 'chat', '🙅': 'chat', '😠': 'chat', '😔': 'sleep', '🥱': 'sleep', '😴': 'sleep', '🛌': 'sleep', '🛏️': 'sleep',
    '❓': 'questions', '🤔': 'questions', '🤷': 'questions', '🔤': 'study', '🆘': 'questions',
    '⌚': 'time', '🕒': 'time', '🕢': 'time', '⏰': 'time', '⏳': 'time', '⏱️': 'time', '🕕': 'time',
    '📅': 'calendar', '📆': 'calendar', '🗓️': 'calendar',
    '☕': 'coffee', '🍵': 'coffee', '🥤': 'coffee', '💧': 'coffee', '🥛': 'coffee', '🍽️': 'coffee', '🍳': 'coffee', '🥞': 'coffee', '🥗': 'coffee', '🥡': 'coffee', '🍲': 'coffee', '🍔': 'coffee', '🥪': 'coffee', '🍕': 'coffee',
    '🍎': 'coffee', '🍏': 'coffee', '🍅': 'coffee',
    '👨‍👩‍👧': 'family', '👨‍👩‍👧‍👦': 'family', '👶': 'family', '💍': 'family', '🐶': 'pet',
    '🏠': 'home', '🏡': 'houses', '🏢': 'work', '💼': 'work', '💻': 'work', '📋': 'work',
    '📚': 'book', '📖': 'book', '📜': 'book', '📝': 'study', '🔢': 'study',
    '🚗': 'car', '🚙': 'car', '🚌': 'map', '🚦': 'map', '➡️': 'map', '⬆️': 'map', '⬅️': 'map', '🚶': 'map',
    '✈️': 'travel', '🛫': 'travel', '🌴': 'travel', '🗼': 'travel',
    '☀️': 'sunny', '🌤️': 'sunny', '🥵': 'sunny', '🌧️': 'weather', '☔': 'weather', '🥶': 'weather',
    '🎬': 'movie', '🎸': 'music', '🏆': 'winners', '✨': 'winners', '📏': 'winners',
    '🩺': 'doctor', '🏥': 'doctor', '🤕': 'doctor', '🦶': 'doctor', '🏋️': 'workout', '🚴': 'bike', '🏊': 'workout',
    '🎂': 'birthday', '🎈': 'birthday', '🎁': 'gift', '💐': 'gift',
    '💰': 'wallet', '💵': 'wallet', '💳': 'card',
    '📱': 'phone', '📞': 'phone', '📧': 'mail', '📭': 'mail',
    '🛍️': 'shopping', '🛒': 'shopping', '🏷️': 'shopping', '👜': 'shopping', '🏬': 'shopping', '👕': 'shopping', '🧥': 'shopping', '👟': 'shopping',
    '🔑': 'home', '📍': 'map', '🎒': 'travel', '💺': 'car', '🧠': 'study'
  };

  const CATEGORY_TO_SCENE = {
    'Saludos': 'hello', 'Cortesía': 'hello', 'Presentación': 'profile',
    'Verbo To Be': 'chat', 'Negación': 'chat', 'Preguntas': 'questions',
    'Tiempo': 'time', 'Números': 'time', 'Comida': 'coffee',
    'Familia': 'family', 'Objetos': 'home', 'Colores': 'car',
    'Rutina': 'work', 'Lugares': 'houses', 'Habilidad': 'study',
    'Clima': 'sunny', 'Pasado Simple': 'movie', 'Pasado To Be': 'sleep',
    'Futuro (Going to)': 'travel', 'Futuro (Will)': 'phone', 'Planes': 'calendar',
    'Comparativos': 'winners', 'Superlativos': 'winners', 'Cuantificadores': 'book',
    'Descripciones': 'shopping', 'Modales': 'doctor', 'Presente Continuo': 'work',
    'Presente Perfecto': 'travel', 'Frecuencia': 'coffee', 'Conectores': 'weather',
    'Restaurante': 'coffee', 'Direcciones': 'map', 'Trabajo': 'work',
    'Compras': 'shopping', 'Salud': 'doctor', 'Tiempo libre': 'music',
    'Posesión': 'home', 'Preferencias': 'coffee', 'Condicional 0/1': 'weather',
    'Conversación': 'chat', 'Personalizado': 'study',
    'HTML': 'code', 'CSS': 'coding', 'JavaScript': 'dev', 'Consola y Git': 'bug',
    'Python': 'coding', 'SQL y Bases de Datos': 'database'
  };

  function renderSceneImg(container, sceneName, fallbackEmoji, imgClass, wrapClass = '') {
    container.textContent = '';
    if (!sceneName) {
      container.textContent = fallbackEmoji || '📝';
      return;
    }
    if (wrapClass) container.classList.add(wrapClass);
    const img = document.createElement('img');
    img.src = `./assets/scenes/${sceneName}.svg`;
    img.alt = '';
    img.className = imgClass;
    img.decoding = 'async';
    img.addEventListener('error', () => {
      if (wrapClass) container.classList.remove(wrapClass);
      container.textContent = fallbackEmoji || '📝';
    }, { once: true });
    container.appendChild(img);
  }

  function renderVisualIcon(container, emoji, category, sizeClass, scene = '', allowScene = true) {
    container.textContent = '';
    const resolvedScene = allowScene ? (scene || EMOJI_TO_SCENE[emoji] || CATEGORY_TO_SCENE[category] || '') : '';
    if (resolvedScene) {
      const wrap = document.createElement('div');
      wrap.className = 'prompt-scene-wrap';
      renderSceneImg(wrap, resolvedScene, emoji, 'scene-img-lg');
      container.appendChild(wrap);
      return;
    }
    const iconName = EMOJI_TO_ICON[emoji] || CATEGORY_TO_ICON[category] || null;
    if (!iconName) {
      container.textContent = emoji || '📝';
      return;
    }
    const img = document.createElement('img');
    img.src = `./assets/icons/${iconName}.svg`;
    img.alt = '';
    img.className = sizeClass;
    img.decoding = 'async';
    img.addEventListener('error', () => {
      container.textContent = emoji || '📝';
    }, { once: true });
    container.appendChild(img);
  }

  const CONTRACTIONS = [
    [/\bi'm\b/g, 'i am'],
    [/\byou're\b/g, 'you are'],
    [/\bhe's\b/g, 'he is'],
    [/\bshe's\b/g, 'she is'],
    [/\bit's\b/g, 'it is'],
    [/\bwe're\b/g, 'we are'],
    [/\bthey're\b/g, 'they are'],
    [/\bmy name's\b/g, 'my name is'],
    [/\bwhere's\b/g, 'where is'],
    [/\bdon't\b/g, 'do not'],
    [/\bdoesn't\b/g, 'does not'],
    [/\bdidn't\b/g, 'did not'],
    [/\bisn't\b/g, 'is not'],
    [/\baren't\b/g, 'are not'],
    [/\bwasn't\b/g, 'was not'],
    [/\bweren't\b/g, 'were not'],
    [/\bcan't\b/g, 'cannot'],
    [/\bwon't\b/g, 'will not'],
    [/\bi've\b/g, 'i have'],
    [/\bi'll\b/g, 'i will'],
    [/\bi'd\b/g, 'i would'],
    [/\bo'clock\b/g, 'o clock']
  ];

  // Definición de unidades ordenadas por nivel
  const UNITS = {
    a1: [
      { id: 'a1-u1', num: 1, title: 'Saludos y Cortesía', icon: '👋', desc: 'Hola, buenos días, gracias y por favor.', categories: ['Saludos', 'Cortesía'] },
      { id: 'a1-u2', num: 2, title: 'Presentación', icon: '🪪', desc: 'Tu nombre, de dónde eres y conocer gente.', categories: ['Presentación'] },
      { id: 'a1-u3', num: 3, title: 'Verbo To Be y Negación', icon: '🍔', desc: 'Estados básicos, edad, hambre, sed y decir que no.', categories: ['Verbo To Be', 'Negación'] },
      { id: 'a1-u4', num: 4, title: 'Preguntas y Tiempo', icon: '⌚', desc: 'Dónde está algo, precios y qué hora es.', categories: ['Preguntas', 'Tiempo'] },
      { id: 'a1-u5', num: 5, title: 'Comida, Familia y Objetos', icon: '🍎', desc: 'Gustos, posesiones y cosas cotidianas.', categories: ['Comida', 'Familia', 'Objetos'] },
      { id: 'a1-u6', num: 6, title: 'Rutina, Lugares y Clima', icon: '☀️', desc: 'Trabajo, estudio, transporte y el tiempo.', categories: ['Rutina', 'Lugares', 'Habilidad', 'Clima'] },
      { id: 'a1-u7', num: 7, title: 'Alfabeto, Números y Colores', icon: '🔢', desc: 'Vocales, deletreo, números 1–100, horas y colores.', categories: ['Alfabeto', 'Números', 'Colores'] },
      { id: 'a1-u8', num: 8, title: 'Días, Meses y Verbos Base', icon: '📅', desc: 'Semana, meses, estaciones, pronombres, to have y to do.', categories: ['Días y Meses', 'Estaciones', 'Pronombres y Verbos'] },
      { id: 'a1-u9', num: 9, title: 'Animales, Cuerpo y Cocina', icon: '🐾', desc: 'Animales comunes, partes del cuerpo y cocina diaria.', categories: ['Animales', 'Cuerpo Humano', 'Cocina'] }
    ],
    a2: [
      { id: 'a2-u1', num: 1, title: 'Pasado Simple', icon: '🎬', desc: 'Hablar de lo que hiciste ayer y verbos irregulares.', categories: ['Pasado Simple', 'Pasado To Be'] },
      { id: 'a2-u2', num: 2, title: 'Planes y Futuro', icon: '✈️', desc: 'Usar going to y will para el futuro.', categories: ['Futuro (Going to)', 'Futuro (Will)', 'Planes'] },
      { id: 'a2-u3', num: 3, title: 'Comparar y Describir', icon: '🏆', desc: 'Comparativos, superlativos y cantidades.', categories: ['Comparativos', 'Superlativos', 'Cuantificadores', 'Descripciones'] },
      { id: 'a2-u4', num: 4, title: 'Modales y Experiencias', icon: '🩺', desc: 'Consejos, obligaciones y presente perfecto.', categories: ['Modales', 'Presente Continuo', 'Presente Perfecto', 'Frecuencia'] },
      { id: 'a2-u5', num: 5, title: 'Vida diaria y Condicionales', icon: '☔', desc: 'Restaurante, compras, trabajo y condicional.', categories: ['Conectores', 'Restaurante', 'Direcciones', 'Trabajo', 'Compras', 'Tiempo', 'Salud', 'Tiempo libre', 'Posesión', 'Preferencias', 'Condicional 0/1', 'Conversación'] },
      { id: 'a2-u6', num: 6, title: 'Adverbios, To Do/Have y Hogar', icon: '🏃', desc: 'Frecuencia, obligaciones, cocina y salud práctica.', categories: ['Adverbios', 'Verbos To Do y Have', 'Vida Cotidiana'] }
    ],
    dev: [
      { id: 'dev-u1', num: 1, title: 'HTML y Formularios', icon: '📄', desc: 'Etiquetas, atributos, entradas y enlaces web.', categories: ['HTML'] },
      { id: 'dev-u2', num: 2, title: 'CSS y Diseño', icon: '🎨', desc: 'Medidas, márgenes, Flexbox, Grid y responsive.', categories: ['CSS'] },
      { id: 'dev-u3', num: 3, title: 'JavaScript y Lógica', icon: '⚡', desc: 'Tipos, arreglos, funciones, eventos y fetch.', categories: ['JavaScript'] },
      { id: 'dev-u4', num: 4, title: 'Consola, Errores y Git', icon: '🛠️', desc: 'Mensajes HTTP/CLI, .env y flujo diario en Git.', categories: ['Consola y Git'] },
      { id: 'dev-u5', num: 5, title: 'Python y Entornos', icon: '🐍', desc: 'Funciones, listas, diccionarios, venv, pip y errores.', categories: ['Python'] },
      { id: 'dev-u6', num: 6, title: 'SQL, Bases de Datos y Auth', icon: '🗄️', desc: 'Tablas, claves, consultas, RLS, políticas y APIs.', categories: ['SQL y Bases de Datos'] }
    ]
  };

  const defaultState = () => ({
    theme: 'dark',
    soundEnabled: true,
    autoAudio: true,
    direction: 'es-en',
    deck: 'a1',
    mode: 'auto',
    learnerName: '',
    globalChallengeDone: false,
    score: 0,
    streak: 0,
    bestStreak: 0,
    typeCorrectCount: 0,
    dictationCorrectCount: 0,
    progress: {},
    customCards: []
  });

  let state = loadState();
  let activeUnit = null; // null = repaso aleatorio, 'global' = desafío 260, o objeto unidad
  let sessionQueue = [];
  let sessionTotal = 0;
  let sessionDone = 0;
  let celebratedThisSession = false;
  let autoStep = 0;
  let currentCard = null;
  let currentMode = 'choice';
  let cardAnswered = false;
  let scoredThisCard = false;
  let requeuedCurrent = false;
  let hintUsedThisCard = false;
  let sessionErrors = {};
  let practiceAnyway = false;
  let enVoice = null;
  let spriteAudio = null;
  let spriteBlobUrl = '';
  let spriteBlobPromise = null;
  let spriteTimer = null;
  let spriteUnlocked = false;
  let isSpritePlaying = false;
  let activeClipBounds = null;
  let pendingSpriteClip = null;
  let clipReqToken = 0;
  let autoSpeakTimer = null;
  let repeatSeqToken = 0;
  let deferredInstallPrompt = null;
  let audioCtx = null;
  let resetRevealBtn = () => {};

  const $ = (id) => document.getElementById(id);
  const els = {
    btnHome: $('btn-home'),
    hudScore: $('hud-score'),
    hudStreak: $('hud-streak'),
    hudAchievementsBtn: $('hud-achievements-btn'),
    hudAchievements: $('hud-achievements'),
    sfxToggle: $('sfx-toggle'),
    sfxIcon: $('sfx-icon'),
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
    studyEmpty: $('study-empty'),
    emptyTitle: $('empty-title'),
    emptyDesc: $('empty-desc'),
    btnPracticeAnyway: $('btn-practice-anyway'),
    btnEmptyBack: $('btn-empty-back'),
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
    btnReveal: $('btn-reveal'),
    btnRetry: $('btn-retry'),
    btnNext: $('btn-next'),
    achievementsGrid: $('achievements-grid'),
    learnerNameInput: $('learner-name-input'),
    btnShareSummaryPng: $('btn-share-summary-png'),
    // Custom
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
    ankiFile: $('anki-file'),
    ankiMsg: $('anki-msg'),
    customCount: $('custom-count'),
    customList: $('custom-list'),
    btnExportAnki: $('btn-export-anki'),
    btnCustomClearAll: $('btn-custom-clear-all'),
    // Backup
    btnExportJson: $('btn-export-json'),
    importFile: $('import-file'),
    backupMsg: $('backup-msg'),
    btnResetProgress: $('btn-reset-progress'),
    resetMsg: $('reset-msg'),
    btnInstallPwa: $('btn-install-pwa'),
    pwaStatusText: $('pwa-status-text')
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return sanitizeState(JSON.parse(raw));
    } catch {
      return defaultState();
    }
  }

  function sanitizeState(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    if (raw.theme === 'light' || raw.theme === 'dark') base.theme = raw.theme;
    if (typeof raw.soundEnabled === 'boolean') base.soundEnabled = raw.soundEnabled;
    if (typeof raw.autoAudio === 'boolean') base.autoAudio = raw.autoAudio;
    if (raw.direction === 'es-en' || raw.direction === 'en-es') base.direction = raw.direction;
    if (['a1', 'a2', 'dev', 'custom'].includes(raw.deck)) base.deck = raw.deck;
    if (['auto', 'choice', 'blocks', 'type', 'dictation', 'match'].includes(raw.mode)) base.mode = raw.mode;
    if (typeof raw.learnerName === 'string') {
      base.learnerName = raw.learnerName.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 36);
    }
    if (typeof raw.globalChallengeDone === 'boolean') base.globalChallengeDone = raw.globalChallengeDone;
    if (typeof raw.score === 'number' && Number.isFinite(raw.score) && raw.score >= 0) {
      base.score = Math.floor(raw.score);
    }
    if (typeof raw.streak === 'number' && Number.isFinite(raw.streak) && raw.streak >= 0) {
      base.streak = Math.floor(raw.streak);
    }
    if (typeof raw.bestStreak === 'number' && Number.isFinite(raw.bestStreak) && raw.bestStreak >= 0) {
      base.bestStreak = Math.floor(raw.bestStreak);
    }
    if (typeof raw.typeCorrectCount === 'number' && Number.isFinite(raw.typeCorrectCount) && raw.typeCorrectCount >= 0) {
      base.typeCorrectCount = Math.floor(raw.typeCorrectCount);
    }
    if (typeof raw.dictationCorrectCount === 'number' && Number.isFinite(raw.dictationCorrectCount) && raw.dictationCorrectCount >= 0) {
      base.dictationCorrectCount = Math.floor(raw.dictationCorrectCount);
    }
    if (raw.progress && typeof raw.progress === 'object' && !Array.isArray(raw.progress)) {
      for (const [k, v] of Object.entries(raw.progress)) {
        if (FORBIDDEN_KEYS.has(k)) continue;
        if (v && typeof v === 'object' && Number.isFinite(v.nextReview) && v.nextReview >= 0) {
          const rawInterval = Number.isFinite(v.interval) && v.interval >= 0 ? Math.floor(v.interval) : 0;
          const rawEase = Number.isFinite(v.easeFactor) ? v.easeFactor : 2.5;
          const rawReps = Number.isFinite(v.repetitions) && v.repetitions >= 0 ? Math.floor(v.repetitions) : 0;
          base.progress[k] = {
            interval: Math.min(MAX_INTERVAL_DAYS, rawInterval),
            easeFactor: Math.min(3.0, Math.max(1.3, Number(rawEase.toFixed(2)))),
            repetitions: rawReps,
            nextReview: Math.floor(v.nextReview)
          };
        }
      }
    }
    if (Array.isArray(raw.customCards)) {
      base.customCards = raw.customCards
        .slice(0, 2000)
        .filter((c) => c && typeof c.id === 'string' && !FORBIDDEN_KEYS.has(c.id) && typeof c.es === 'string' && typeof c.en === 'string')
        .map((c) => ({
          id: c.id.slice(0, 64),
          level: 'Mío',
          category: 'Personalizado',
          emoji: typeof c.emoji === 'string' ? c.emoji.slice(0, 8) : '📝',
          es: c.es.trim().slice(0, 200),
          en: c.en.trim().slice(0, 200),
          hint: typeof c.hint === 'string' ? c.hint.trim().slice(0, 250) : '',
          example: typeof c.example === 'string' ? c.example.trim().slice(0, 250) : ''
        }))
        .filter((c) => c.es && c.en);
    }
    return base;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  function normalizeText(str) {
    let s = String(str || '')
      .toLowerCase()
      .replace(/[’‘`]/g, "'")
      .trim();

    for (const [regex, replacement] of CONTRACTIONS) {
      s = s.replace(regex, replacement);
    }

    return s
      .replace(/[.,!?¡¿"';:()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeSpanishText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[.,!?¡¿"';:()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isAnswerCorrect(userText, card, reverse = false) {
    if (reverse) {
      const normEs = normalizeSpanishText(userText);
      if (!normEs) return false;
      if (normEs === normalizeSpanishText(card.es)) return true;
      if (Array.isArray(card.altsEs)) {
        return card.altsEs.some((alt) => normalizeSpanishText(alt) === normEs);
      }
      return false;
    }
    const normUser = normalizeText(userText);
    if (!normUser) return false;
    if (normUser === normalizeText(card.en)) return true;
    if (Array.isArray(card.alts)) {
      return card.alts.some((alt) => normalizeText(alt) === normUser);
    }
    return false;
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    els.themeIcon.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
  }

  function applySfxUI() {
    els.sfxIcon.textContent = state.soundEnabled ? '🔔' : '🔕';
    els.sfxToggle.setAttribute('aria-pressed', state.soundEnabled ? 'true' : 'false');
  }

  function toggleSfx() {
    state.soundEnabled = !state.soundEnabled;
    applySfxUI();
    saveState();
    if (state.soundEnabled) playSfx('correct');
  }

  async function playSfx(kind) {
    if (!state.soundEnabled) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      const now = audioCtx.currentTime;
      const playChime = (freq, startOffset, duration, peak = 0.34, shimmer = true) => {
        const t0 = now + startOffset;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(peak, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t0);
        osc.stop(t0 + duration + 0.02);

        if (shimmer) {
          const over = audioCtx.createOscillator();
          const overGain = audioCtx.createGain();
          over.type = 'sine';
          over.frequency.setValueAtTime(freq * 2, t0);
          overGain.gain.setValueAtTime(0.0001, t0);
          overGain.gain.linearRampToValueAtTime(peak * 0.28, t0 + 0.01);
          overGain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration * 0.65);
          over.connect(overGain);
          overGain.connect(audioCtx.destination);
          over.start(t0);
          over.stop(t0 + duration + 0.02);
        }
      };

      if (kind === 'correct') {
        playChime(523.25, 0, 0.14, 0.32, true);
        playChime(659.25, 0.07, 0.16, 0.34, true);
        playChime(783.99, 0.14, 0.24, 0.34, true);
      } else if (kind === 'wrong') {
        playChime(293.66, 0, 0.14, 0.28, false);
        playChime(220.0, 0.11, 0.24, 0.3, false);
      } else if (kind === 'complete') {
        playChime(523.25, 0, 0.15, 0.32, true);
        playChime(659.25, 0.09, 0.15, 0.33, true);
        playChime(783.99, 0.18, 0.18, 0.34, true);
        playChime(1046.5, 0.27, 0.36, 0.36, true);
      }
    } catch {
      // Ignorar si Web Audio está bloqueado
    }
  }

  function launchConfetti() {
    if (!els.confettiLayer) return;
    els.confettiLayer.textContent = '';
    for (let i = 0; i < 24; i++) {
      const piece = document.createElement('span');
      piece.className = `confetti-piece confetti-c${i % 5} confetti-x${i % 10} confetti-d${i % 4}`;
      els.confettiLayer.appendChild(piece);
    }
    setTimeout(() => {
      if (els.confettiLayer) els.confettiLayer.textContent = '';
    }, 2200);
  }

  function hasCardAudio(card) {
    if (!card) return false;
    if (window.AUDIO_MAP && Array.isArray(window.AUDIO_MAP[card.id])) return true;
    return Boolean(enVoice);
  }

  function applyDirectionUI() {
    if (!els.btnDirection) return;
    const rev = state.direction === 'en-es';
    els.btnDirection.classList.toggle('is-active', rev);
    els.btnDirection.setAttribute('aria-pressed', rev ? 'true' : 'false');
    els.btnDirection.textContent = rev ? '⇄ EN→ES' : '⇄ ES→EN';
    els.btnDirection.title = rev
      ? 'Modo inverso: ves inglés y traduces al español (pulsa para cambiar)'
      : 'Modo normal: ves español y traduces al inglés (pulsa para invertir)';
  }

  function toggleDirection() {
    unlockSpriteAudio();
    state.direction = state.direction === 'en-es' ? 'es-en' : 'en-es';
    applyDirectionUI();
    saveState();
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
    els.btnAutoAudio.textContent = on ? 'Auto 🔊' : 'Auto 🔇';
  }

  function toggleAutoAudio() {
    unlockSpriteAudio();
    state.autoAudio = !state.autoAudio;
    applyAutoAudioUI();
    saveState();
    if (state.autoAudio && currentCard && currentMode !== 'match') {
      speakCardTimes(currentCard, 1);
    }
  }

  function finishActiveSlice() {
    clearTimeout(spriteTimer);
    const bounds = activeClipBounds;
    activeClipBounds = null;
    isSpritePlaying = false;
    if (spriteAudio && !spriteAudio.paused) {
      spriteAudio.pause();
    }
    if (bounds && typeof bounds.onEnded === 'function') {
      bounds.onEnded();
    }
  }

  function startClipPlayback(bounds) {
    if (!spriteAudio || activeClipBounds !== bounds) return;
    bounds.waitingSeek = false;
    spriteAudio.muted = false;
    spriteAudio.play().catch(() => {});
    clearTimeout(spriteTimer);
    const remainingMs = Math.max(250, Math.round((bounds.endSec - spriteAudio.currentTime + 0.12) * 1000));
    spriteTimer = setTimeout(() => {
      if (activeClipBounds === bounds) finishActiveSlice();
    }, remainingMs);
  }

  function preloadSpriteBlob() {
    if (spriteBlobUrl) return Promise.resolve(spriteBlobUrl);
    if (!window.location.protocol.startsWith('http')) return Promise.resolve('');
    if (spriteBlobPromise) return spriteBlobPromise;
    spriteBlobPromise = fetch('./assets/audio/voices.ogg')
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!blob) return '';
        spriteBlobUrl = URL.createObjectURL(blob);
        if (spriteAudio && !isSpritePlaying && !pendingSpriteClip && spriteAudio.src !== spriteBlobUrl) {
          spriteAudio.src = spriteBlobUrl;
          spriteAudio.load();
        }
        return spriteBlobUrl;
      })
      .catch(() => '')
      .finally(() => {
        spriteBlobPromise = null;
      });
    return spriteBlobPromise;
  }

  function ensureSpriteAudio() {
    preloadSpriteBlob();
    if (spriteAudio) return spriteAudio;
    spriteAudio = new Audio(spriteBlobUrl || './assets/audio/voices.ogg');
    spriteAudio.preload = 'auto';
    spriteAudio.addEventListener('loadedmetadata', () => {
      if (!pendingSpriteClip) return;
      const clip = pendingSpriteClip;
      pendingSpriteClip = null;
      if (clip.reqToken !== clipReqToken) return;
      playLoadedSlice(clip.startSec, clip.durSec, clip.onEnded);
    });
    spriteAudio.addEventListener('seeked', () => {
      if (activeClipBounds && activeClipBounds.waitingSeek) {
        startClipPlayback(activeClipBounds);
      }
    });
    spriteAudio.addEventListener('timeupdate', () => {
      if (activeClipBounds && !activeClipBounds.waitingSeek && spriteAudio.currentTime >= activeClipBounds.endSec) {
        finishActiveSlice();
      }
    });
    return spriteAudio;
  }

  function unlockSpriteAudio() {
    const audio = ensureSpriteAudio();
    if (spriteUnlocked) return;
    spriteUnlocked = true;
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) {
        if (!audioCtx) audioCtx = new AudioCtor();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        gain.gain.value = 0.0005;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.04);
      }
    } catch {
      // Ignorar si AudioContext no está disponible
    }
    if (audio.paused && !isSpritePlaying && !pendingSpriteClip) {
      audio.muted = true;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (!isSpritePlaying && !pendingSpriteClip) audio.pause();
          audio.muted = false;
        }).catch(() => {
          audio.muted = false;
        });
      } else {
        audio.muted = false;
      }
    }
  }

  function playLoadedSlice(startSec, durSec, onEnded = null) {
    if (!spriteAudio) return;
    clearTimeout(spriteTimer);
    isSpritePlaying = true;
    spriteAudio.muted = false;
    const seekSec = Math.max(0, startSec - 0.08);
    const endSec = startSec + durSec + 0.04;
    const bounds = { seekSec, endSec, durSec, onEnded, waitingSeek: true };
    activeClipBounds = bounds;

    if (Math.abs(spriteAudio.currentTime - seekSec) < 0.015) {
      startClipPlayback(bounds);
      return;
    }

    spriteAudio.pause();
    spriteAudio.currentTime = seekSec;
    spriteTimer = setTimeout(() => {
      if (activeClipBounds === bounds && bounds.waitingSeek) {
        startClipPlayback(bounds);
      }
    }, 2000);
  }

  function playSpriteSlice(startSec, durSec, onEnded = null) {
    const reqToken = ++clipReqToken;
    const runWithReadySrc = () => {
      if (reqToken !== clipReqToken) return;
      const audio = ensureSpriteAudio();
      if (spriteBlobUrl && audio.src !== spriteBlobUrl && !isSpritePlaying) {
        pendingSpriteClip = { startSec, durSec, onEnded, reqToken };
        audio.src = spriteBlobUrl;
        audio.load();
        return;
      }
      if (audio.readyState >= 1) {
        pendingSpriteClip = null;
        playLoadedSlice(startSec, durSec, onEnded);
      } else {
        pendingSpriteClip = { startSec, durSec, onEnded, reqToken };
        audio.load();
      }
    };

    if (!spriteBlobUrl && window.location.protocol.startsWith('http')) {
      preloadSpriteBlob().then(runWithReadySrc);
      return;
    }
    runWithReadySrc();
  }

  function clearAutoSpeak() {
    repeatSeqToken += 1;
    clipReqToken += 1;
    clearTimeout(autoSpeakTimer);
    clearTimeout(spriteTimer);
    activeClipBounds = null;
    pendingSpriteClip = null;
    isSpritePlaying = false;
    if (spriteAudio) {
      spriteAudio.pause();
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function initSpeech() {
    if (!('speechSynthesis' in window)) return;
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      enVoice =
        voices.find((v) => v.lang && v.lang.toLowerCase() === 'en-us') ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-us')) ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) ||
        null;
      if (currentCard && currentMode !== 'match' && hasCardAudio(currentCard)) {
        els.btnSpeak.hidden = false;
      }
    };
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  function speakCard(card, onEnded = null) {
    if (!card || !hasCardAudio(card)) return;
    const clip = window.AUDIO_MAP?.[card.id];
    if (Array.isArray(clip) && clip.length === 2) {
      playSpriteSlice(clip[0], clip[1], onEnded);
      return;
    }
    if (!enVoice || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(card.en);
    utter.voice = enVoice;
    utter.lang = enVoice.lang;
    utter.rate = 0.92;
    if (typeof onEnded === 'function') {
      utter.onend = () => onEnded();
    }
    window.speechSynthesis.speak(utter);
  }

  function speakCardTimes(card, times = 1, gapMs = 450) {
    if (!card || !hasCardAudio(card)) return;
    const myToken = ++repeatSeqToken;
    const playOnce = (remaining) => {
      if (myToken !== repeatSeqToken) return;
      speakCard(card, () => {
        if (myToken !== repeatSeqToken || remaining <= 1) return;
        autoSpeakTimer = setTimeout(() => {
          playOnce(remaining - 1);
        }, gapMs);
      });
    };
    playOnce(times);
  }

  function speakCurrent() {
    unlockSpriteAudio();
    clearTimeout(autoSpeakTimer);
    if (!currentCard || currentMode === 'match') return;
    speakCardTimes(currentCard, 1);
  }

  function scheduleAutoSpeak(delayMs = 0, cardOverride = null, times = 1) {
    clearTimeout(autoSpeakTimer);
    if (!state.soundEnabled || !state.autoAudio) return;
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
      autoSpeakTimer = setTimeout(run, delayMs);
    }
  }

  function getDeckCards(deckKey) {
    const a1 = Array.isArray(window.DECK_A1) ? window.DECK_A1 : [];
    const a2 = Array.isArray(window.DECK_A2) ? window.DECK_A2 : [];
    const dev = Array.isArray(window.DECK_DEV) ? window.DECK_DEV : [];
    const custom = state.customCards || [];
    if (deckKey === 'a1') return a1;
    if (deckKey === 'a2') return a2;
    if (deckKey === 'dev') return dev;
    if (deckKey === 'custom') return custom;
    return [...a1, ...a2, ...dev, ...custom];
  }

  function getOfficialCards() {
    return [...getDeckCards('a1'), ...getDeckCards('a2'), ...getDeckCards('dev')];
  }

  function getSessionCards() {
    if (activeUnit === 'global') return getOfficialCards();
    return activeUnit ? getUnitCards(state.deck, activeUnit) : getDeckCards(state.deck);
  }

  function getUnitCards(deckKey, unit) {
    const cards = getDeckCards(deckKey);
    if (!unit) return cards;
    return cards.filter((c) => unit.categories.includes(c.category));
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getDueStats(cards, now) {
    let newCount = 0;
    let reviewCount = 0;
    let mastered = 0;
    let practiced = 0;
    for (const c of cards) {
      const p = state.progress[c.id];
      if (!p) {
        newCount += 1;
      } else {
        practiced += 1;
        if ((p.repetitions || 0) >= 2) mastered += 1;
        if (p.nextReview <= now) reviewCount += 1;
      }
    }
    return { newCount, reviewCount, due: newCount + reviewCount, mastered, practiced, total: cards.length };
  }

  function getAchievements() {
    const a1 = getDeckCards('a1');
    const a2 = getDeckCards('a2');
    const dev = getDeckCards('dev');
    const now = Date.now();
    const a1Stats = getDueStats(a1, now);
    const a2Stats = getDueStats(a2, now);
    const devStats = getDueStats(dev, now);
    const officialStats = getDueStats(getOfficialCards(), now);
    const practicedTotal = Object.keys(state.progress).length;
    const bestStreak = Math.max(state.bestStreak || 0, state.streak || 0);
    const unitDone = ['a1', 'a2', 'dev'].some((lvl) =>
      (UNITS[lvl] || []).some((u) => {
        const cards = getUnitCards(lvl, u);
        const s = getDueStats(cards, now);
        return s.total > 0 && s.mastered >= s.total;
      })
    );
    const officialMastered = officialStats.total > 0 && officialStats.mastered >= officialStats.total;

    return [
      { id: 'first', icon: '🌱', title: 'Día Uno', desc: 'Practica tu primera tarjeta.', unlocked: practicedTotal >= 1 },
      { id: 'streak10', icon: '🔥', title: 'Racha de 10', desc: 'Logra 10 aciertos seguidos.', unlocked: bestStreak >= 10 },
      { id: 'explorer25', icon: '🦉', title: 'Explorador', desc: 'Practica 25 tarjetas distintas.', unlocked: practicedTotal >= 25 },
      { id: 'writer15', icon: '✍️', title: 'Escritor Activo', desc: 'Acierta 15 veces en modo Escribir.', unlocked: (state.typeCorrectCount || 0) >= 15 },
      { id: 'unit_done', icon: '🎯', title: 'Unidad Completa', desc: 'Domina al 100% cualquier unidad.', unlocked: unitDone },
      { id: 'author5', icon: '📝', title: 'Autor Propio', desc: 'Crea al menos 5 tarjetas en Mis Mazos.', unlocked: (state.customCards || []).length >= 5 },
      { id: 'score1000', icon: '🏅', title: 'Mil Puntos', desc: 'Alcanza 1,000 puntos totales.', unlocked: (state.score || 0) >= 1000 },
      { id: 'writer50', icon: '⌨️', title: 'Escritor Pro', desc: 'Acierta 50 veces en modo Escribir.', unlocked: (state.typeCorrectCount || 0) >= 50 },
      { id: 'dictation15', icon: '🎧', title: 'Oído Fino', desc: 'Acierta 15 veces en modo Dictado.', unlocked: (state.dictationCorrectCount || 0) >= 15 },
      { id: 'master100', icon: '💯', title: 'Centenario', desc: 'Domina 100 tarjetas oficiales en total.', unlocked: officialStats.mastered >= 100 },
      { id: 'master_a1', icon: '🇺🇸', title: 'Nivel A1 Completado', desc: `Domina las ${a1Stats.total} tarjetas de A1.`, unlocked: a1Stats.total > 0 && a1Stats.mastered >= a1Stats.total },
      { id: 'master_a2', icon: '🏆', title: 'Maestro A2', desc: `Domina las ${a2Stats.total} tarjetas de A2.`, unlocked: a2Stats.total > 0 && a2Stats.mastered >= a2Stats.total },
      { id: 'master_dev', icon: '💻', title: 'Maestro Dev', desc: `Domina las ${devStats.total} tarjetas de código.`, unlocked: devStats.total > 0 && devStats.mastered >= devStats.total },
      { id: 'legend_all', icon: '👑', title: 'Leyenda DayOne', desc: `Completa el Desafío Global (${officialStats.total}) o domina todo.`, unlocked: Boolean(state.globalChallengeDone) || officialMastered }
    ];
  }

  function updateHudAndProgress() {
    els.hudScore.textContent = String(state.score);
    els.hudStreak.textContent = String(state.streak);
    const achievements = getAchievements();
    const unlockedCount = achievements.filter((a) => a.unlocked).length;
    els.hudAchievements.textContent = `${unlockedCount}/${achievements.length}`;

    const now = Date.now();
    const levelNames = {
      a1: 'A1 · Básico',
      a2: 'A2 · Elemental',
      dev: 'Dev · Código',
      custom: 'Mis Tarjetas'
    };
    els.levelPills.forEach((pill) => {
      const lvl = pill.dataset.level;
      const stats = getDueStats(getDeckCards(lvl), now);
      pill.textContent = `${levelNames[lvl]} (${stats.due})`;
    });

    const stats = getDueStats(getDeckCards(state.deck), now);
    const pct = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;

    els.progressLabel.textContent = `${stats.mastered} / ${stats.total} dominadas`;
    const newWord = stats.newCount === 1 ? 'nueva' : 'nuevas';
    const reviewWord = stats.reviewCount === 1 ? 'repaso' : 'repasos';
    els.dueLabel.textContent = `${stats.newCount} ${newWord} · ${stats.reviewCount} ${reviewWord} hoy`;
    els.progressFill.style.width = `${pct}%`;
    els.progressBarWrap.setAttribute('aria-valuenow', String(pct));
  }

  function renderRoadmap() {
    clearAutoSpeak();
    els.roadmapPanel.hidden = false;
    els.lessonPanel.hidden = true;
    els.levelPills.forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.level === state.deck);
    });

    updateHudAndProgress();
    els.unitsGrid.textContent = '';

    if (state.deck === 'custom') {
      const custom = state.customCards || [];
      if (custom.length === 0) {
        const card = document.createElement('div');
        card.className = 'card empty-state';
        const p = document.createElement('p');
        p.textContent = 'Aún no tienes tarjetas personalizadas. Créalas en la pestaña "Mis Mazos".';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-primary';
        btn.textContent = 'Ir a Mis Mazos';
        btn.addEventListener('click', () => switchView('custom'));
        card.appendChild(p);
        card.appendChild(btn);
        els.unitsGrid.appendChild(card);
        return;
      }

      const customUnit = {
        id: 'custom-all',
        num: 1,
        title: 'Mis Tarjetas',
        icon: '📝',
        scene: 'study',
        desc: 'Tus frases y vocabulario propio.',
        categories: ['Personalizado']
      };
      els.unitsGrid.appendChild(createUnitCard(customUnit, custom));
      return;
    }

    const units = UNITS[state.deck] || [];
    units.forEach((unit) => {
      const cards = getUnitCards(state.deck, unit);
      els.unitsGrid.appendChild(createUnitCard(unit, cards));
    });
  }

  function createUnitCard(unit, cards) {
    const stats = getDueStats(cards, Date.now());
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

  function startSession(unit) {
    activeUnit = unit; // null = repaso aleatorio, 'global' = desafío 400
    practiceAnyway = false;
    unlockSpriteAudio();
    els.roadmapPanel.hidden = true;
    els.lessonPanel.hidden = false;
    if (unit === 'global') {
      els.lessonTitle.textContent = `Desafío Global (${getOfficialCards().length})`;
    } else if (unit) {
      els.lessonTitle.textContent = `Unidad ${unit.num} · ${unit.title}`;
    } else {
      els.lessonTitle.textContent = `Repaso aleatorio (${state.deck.toUpperCase()})`;
    }

    buildSessionQueue();
    renderNextCard();
  }

  function buildSessionQueue() {
    const cards = getSessionCards();
    const now = Date.now();
    if (activeUnit === 'global') {
      sessionQueue = shuffle([...cards]);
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

  function updateModePillsUI() {
    els.modePills.forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.mode === state.mode);
    });
  }

  function resolveMode(card) {
    const canMatch = getSessionCards().length >= 2 || getDeckCards('all').length >= 2;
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
    else if (currentMode === 'blocks') parts.push('Toca palabras en orden');
    else if (currentMode === 'match') parts.push('Une cada pareja');
    else parts.push('Enter comprobar');

    if (cardAnswered) parts.push('Enter siguiente');
    if (currentMode !== 'match' && hasCardAudio(currentCard)) parts.push('R audio');
    els.kbdLegend.textContent = `Atajos: ${parts.join(' · ')}`;
  }

  function renderNextCard() {
    clearAutoSpeak();
    updateHudAndProgress();
    updateModePillsUI();
    resetRevealBtn();

    if (sessionQueue.length === 0) {
      currentCard = null;
      els.studyCard.hidden = true;
      els.studyEmpty.hidden = false;
      els.lessonCounter.textContent = `${sessionTotal} / ${sessionTotal}`;
      const scopeStats = getDueStats(getSessionCards(), Date.now());
      if (scopeStats.total === 0) {
        els.emptyTitle.textContent = 'Sin tarjetas aún';
        els.emptyDesc.textContent = 'Añade tarjetas en este nivel para empezar.';
      } else if (scopeStats.mastered >= scopeStats.total) {
        els.emptyTitle.textContent = '¡Unidad dominada!';
        els.emptyDesc.textContent = `Dominaste ${scopeStats.mastered}/${scopeStats.total} tarjetas. ¡Excelente trabajo!`;
      } else {
        const rest = scopeStats.total - scopeStats.mastered;
        els.emptyTitle.textContent = '¡Unidad al día!';
        els.emptyDesc.textContent = `¡Hoy estás al día! Llevas ${scopeStats.mastered}/${scopeStats.total} dominadas; las ${rest} restantes volverán en su próximo repaso (mañana).`;
      }
      if (sessionTotal > 0 && sessionDone > 0 && !celebratedThisSession) {
        celebratedThisSession = true;
        if (activeUnit === 'global' && sessionDone >= getOfficialCards().length && !state.globalChallengeDone) {
          state.globalChallengeDone = true;
          saveState();
          updateHudAndProgress();
        }
        playSfx('complete');
        launchConfetti();
      }
      return;
    }

    els.studyEmpty.hidden = true;
    els.studyCard.hidden = false;

    currentCard = sessionQueue.shift();
    currentMode = resolveMode(currentCard);
    autoStep += 1;
    cardAnswered = false;
    scoredThisCard = false;
    requeuedCurrent = false;
    hintUsedThisCard = false;

    const isReverse = state.direction === 'en-es';
    const isMatch = currentMode === 'match';
    const isDictation = currentMode === 'dictation';

    const currentIndex = Math.min(sessionDone + 1, sessionTotal);
    els.lessonCounter.textContent = `${currentIndex} / ${sessionTotal}`;
    els.cardBadge.textContent = `${currentCard.level} · ${currentCard.category}`;
    els.cardEmoji.textContent = currentCard.emoji || '📝';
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
    const reverse = state.direction === 'en-es';
    if (reverse) {
      const targetNorm = normalizeSpanishText(card.es);
      const unitPool = getSessionCards();
      const deckPool = getDeckCards(activeUnit === 'global' || state.deck === 'custom' ? 'all' : state.deck);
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

    let distractors = Array.isArray(card.distractors) ? [...card.distractors] : [];
    if (distractors.length < 3) {
      const pool = getDeckCards('all')
        .filter((c) => c.id !== card.id && normalizeText(c.en) !== normalizeText(card.en))
        .map((c) => c.en);
      shuffle(pool);
      for (const item of pool) {
        if (distractors.length >= 3) break;
        if (!distractors.includes(item)) distractors.push(item);
      }
    }
    const options = [
      { text: card.en, correct: true },
      ...distractors.slice(0, 3).map((d) => ({ text: d, correct: false }))
    ];
    return shuffle(options);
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
    const deckCards = getDeckCards(activeUnit === 'global' || state.deck === 'custom' ? 'all' : state.deck);
    for (const c of deckCards) {
      if (c.id === card.id) continue;
      const src = reverse ? c.es : c.en;
      const words = src.replace(/[.,!?¡¿]/g, '').split(/\s+/).filter(Boolean);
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

    const reverse = state.direction === 'en-es';
    const targetText = reverse ? card.es : card.en;
    const targetWords = targetText.replace(/[.,!?¡¿]/g, '').split(/\s+/).filter(Boolean);
    const decoys = buildBlockDecoys(card, targetWords, reverse);
    const shuffled = shuffle([...targetWords, ...decoys]);
    shuffled.forEach((word) => {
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
    finalizeAttempt(isAnswerCorrect(chosen, currentCard, state.direction === 'en-es'));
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
      : shuffle(getDeckCards(activeUnit === 'global' ? 'all' : state.deck).filter(isDistinctPair));
    const pairs = [card];
    const seenEs = new Set([normalizeText(card.es)]);
    const seenEn = new Set([normalizeText(card.en)]);
    for (const candidate of [...extraPool, ...fallbackPool]) {
      if (pairs.length >= 4) break;
      const nEs = normalizeText(candidate.es);
      const nEn = normalizeText(candidate.en);
      if (seenEs.has(nEs) || seenEn.has(nEn)) continue;
      seenEs.add(nEs);
      seenEn.add(nEn);
      pairs.push(candidate);
    }

    const leftItems = shuffle([...pairs]);
    const rightItems = shuffle([...pairs]);

    const leftCol = document.createElement('div');
    leftCol.className = 'match-col';
    const rightCol = document.createElement('div');
    rightCol.className = 'match-col';

    let selectedLeft = null;
    let selectedRight = null;
    let matchedCount = 0;
    let mistakes = 0;

    const tryMatch = () => {
      if (!selectedLeft || !selectedRight) return;
      const lBtn = selectedLeft;
      const rBtn = selectedRight;
      selectedLeft = null;
      selectedRight = null;
      lBtn.classList.remove('is-selected');
      rBtn.classList.remove('is-selected');

      if (lBtn.dataset.cardId === rBtn.dataset.cardId) {
        lBtn.classList.add('is-correct');
        rBtn.classList.add('is-correct');
        lBtn.disabled = true;
        rBtn.disabled = true;
        matchedCount += 1;
        playSfx('correct');
        const matchedObj = pairs.find((p) => p.id === lBtn.dataset.cardId);
        if (matchedObj) scheduleAutoSpeak(220, matchedObj);

        if (matchedCount === pairs.length) {
          cardAnswered = true;
          let earned = 0;
          if (!scoredThisCard) {
            scoredThisCard = true;
            updateSm2(card.id, mistakes === 0);
            sessionDone += 1;
            if (mistakes === 0) {
              state.streak += 1;
              state.bestStreak = Math.max(state.bestStreak || 0, state.streak);
            }
            earned = Math.max(10, 20 - mistakes * 3);
            state.score += earned;
          }
          els.feedbackBox.className = 'feedback-box is-success';
          els.feedbackTitle.textContent = earned > 0 ? `¡Parejas completadas! +${earned} pts` : '¡Parejas completadas!';
          els.feedbackDetail.textContent = mistakes === 0 ? 'Sin errores en la ronda.' : `Errores en la ronda: ${mistakes}`;
          els.feedbackBox.hidden = false;
          els.btnRetry.hidden = false;
          els.btnNext.hidden = false;
          saveState();
          updateHudAndProgress();
          updateKbdLegend();
          els.btnNext.focus();
        }
      } else {
        mistakes += 1;
        state.streak = 0;
        playSfx('wrong');
        lBtn.classList.add('is-wrong');
        rBtn.classList.add('is-wrong');
        setTimeout(() => {
          lBtn.classList.remove('is-wrong');
          rBtn.classList.remove('is-wrong');
        }, 450);
      }
    };

    const reverseMatch = state.direction === 'en-es';
    leftItems.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'match-btn';
      btn.dataset.cardId = item.id;
      btn.textContent = reverseMatch ? item.en : item.es;
      btn.addEventListener('click', () => {
        if (cardAnswered || btn.disabled) return;
        if (selectedLeft) selectedLeft.classList.remove('is-selected');
        selectedLeft = selectedLeft === btn ? null : btn;
        if (selectedLeft) selectedLeft.classList.add('is-selected');
        tryMatch();
      });
      leftCol.appendChild(btn);
    });

    rightItems.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'match-btn';
      btn.dataset.cardId = item.id;
      btn.textContent = reverseMatch ? item.es : item.en;
      btn.addEventListener('click', () => {
        if (cardAnswered || btn.disabled) return;
        if (selectedRight) selectedRight.classList.remove('is-selected');
        selectedRight = selectedRight === btn ? null : btn;
        if (selectedRight) selectedRight.classList.add('is-selected');
        tryMatch();
      });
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
    finalizeAttempt(isAnswerCorrect(val, currentCard, state.direction === 'en-es'));
  }

  function updateSm2(cardId, isCorrect, quality = 'normal') {
    const prev = state.progress[cardId] || {
      interval: 0,
      easeFactor: 2.5,
      repetitions: 0,
      nextReview: Date.now()
    };

    if (isCorrect) {
      const repetitions = prev.repetitions + 1;
      const easeDelta = quality === 'strong' ? 0.15 : quality === 'hard' ? 0 : 0.08;
      const factorMult = quality === 'hard' ? Math.max(1.2, prev.easeFactor * 0.8) : prev.easeFactor;
      let interval = 1;
      if (repetitions === 2) interval = quality === 'hard' ? 2 : 3;
      else if (repetitions > 2) interval = Math.max(2, Math.round((prev.interval || 3) * factorMult));
      interval = Math.min(MAX_INTERVAL_DAYS, interval);

      state.progress[cardId] = {
        interval,
        easeFactor: Math.min(3.0, Math.max(1.3, Number((prev.easeFactor + easeDelta).toFixed(2)))),
        repetitions,
        nextReview: Date.now() + interval * DAY_MS
      };
    } else {
      const isMatureLapse = prev.interval >= 14 && prev.repetitions >= 3;
      state.progress[cardId] = {
        interval: isMatureLapse ? 1 : 0,
        easeFactor: Math.max(1.3, Number((prev.easeFactor - 0.2).toFixed(2))),
        repetitions: isMatureLapse ? 1 : 0,
        nextReview: isMatureLapse ? Date.now() + DAY_MS : Date.now()
      };
    }
  }

  function finalizeAttempt(isCorrect) {
    cardAnswered = true;
    const isReverse = state.direction === 'en-es';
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
        updateSm2(currentCard.id, true, quality);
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
      playSfx('correct');
      scheduleAutoSpeak(260, null, 2);
    } else {
      updateSm2(currentCard.id, false);
      playSfx('wrong');
      state.streak = 0;
      const errs = (sessionErrors[currentCard.id] || 0) + 1;
      sessionErrors[currentCard.id] = errs;

      els.cardAttempts.hidden = false;
      els.cardAttempts.textContent = `Errores: ${errs}`;

      els.feedbackBox.className = 'feedback-box is-error';
      if (currentMode !== 'choice' && errs < 3) {
        els.feedbackTitle.textContent = 'Incorrecto — inténtalo de nuevo';
        els.feedbackDetail.textContent = 'Pulsa "Repetir", pide una "Pista" o "Ver respuesta".';
        if (currentMode === 'dictation') scheduleAutoSpeak(260, null, 1);
      } else {
        if (currentMode === 'dictation') els.cardPrompt.hidden = false;
        els.feedbackTitle.textContent = 'Incorrecto — revisa la respuesta';
        els.feedbackDetail.textContent = `Forma correcta: "${expectedText}"`;
        els.btnReveal.hidden = true;
        scheduleAutoSpeak(260, null, 2);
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
    saveState();
    updateHudAndProgress();
    updateKbdLegend();

    if (!isCorrect && currentMode !== 'choice') {
      els.btnRetry.focus();
    } else {
      els.btnNext.focus();
    }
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
    if (currentMode === 'dictation' || (state.direction === 'en-es' && currentMode !== 'match')) {
      scheduleAutoSpeak(0, currentCard, 1);
    }
    updateKbdLegend();
  }

  function revealCurrentAnswer() {
    if (!currentCard || els.btnReveal.hidden) return;
    if (!cardAnswered) {
      state.streak = 0;
      updateSm2(currentCard.id, false);
    }
    cardAnswered = true;
    if (currentMode === 'dictation') els.cardPrompt.hidden = false;
    const expectedText = state.direction === 'en-es' ? currentCard.es : currentCard.en;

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
    els.btnReveal.hidden = true;
    els.btnRetry.hidden = true;
    els.btnNext.hidden = false;
    scheduleAutoSpeak(150, null, 2);

    saveState();
    updateHudAndProgress();
    updateKbdLegend();
    els.btnNext.focus();
  }

  function showTutorBox(card, includeExample = false) {
    const isReverse = state.direction === 'en-es';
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
    els.tutorSuggestion.textContent = `Sugerencia: Empieza con "${firstLetters}..." (${words.length} ${words.length === 1 ? 'palabra' : 'palabras'}).`;
    if (includeExample) {
      els.tutorExample.textContent = card.example ? `Ejemplo: ${card.example}` : `Ejemplo: ${card.en} — ${card.es}`;
      els.tutorExample.hidden = false;
    } else {
      els.tutorExample.textContent = '';
      els.tutorExample.hidden = true;
    }
    els.tutorBox.hidden = false;
  }

  function renderAchievementsView() {
    const achievements = getAchievements();
    const practicedCount = Object.keys(state.progress).length;
    const canDownloadPng = practicedCount >= MIN_PNG_CARDS;
    els.btnShareSummaryPng.disabled = !canDownloadPng;
    els.btnShareSummaryPng.textContent = canDownloadPng
      ? '📸 Descargar tarjeta PNG'
      : `🔒 Practica ${MIN_PNG_CARDS} tarjetas (${practicedCount}/${MIN_PNG_CARDS})`;

    els.achievementsGrid.textContent = '';
    achievements.forEach((ach) => {
      const card = document.createElement('article');
      card.className = `achievement-card ${ach.unlocked ? 'is-unlocked' : 'is-locked'}`;

      const icon = document.createElement('div');
      icon.className = 'unit-icon';
      icon.setAttribute('aria-hidden', 'true');
      renderVisualIcon(icon, ach.icon, '', 'unit-svg', '', false);

      const body = document.createElement('div');
      body.className = 'unit-body';

      const top = document.createElement('div');
      top.className = 'unit-top';

      const status = document.createElement('span');
      status.className = 'unit-num';
      status.textContent = ach.unlocked ? 'Desbloqueado ✓' : 'Bloqueado';

      top.appendChild(status);

      const title = document.createElement('h3');
      title.className = 'unit-title';
      title.textContent = ach.title;

      const desc = document.createElement('p');
      desc.className = 'unit-desc';
      desc.textContent = ach.desc;

      body.appendChild(top);
      body.appendChild(title);
      body.appendChild(desc);

      if (ach.unlocked) {
        const actions = document.createElement('div');
        actions.className = 'achievement-actions';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-secondary btn-sm';
        btn.disabled = !canDownloadPng;
        btn.textContent = canDownloadPng
          ? '📸 Descargar PNG'
          : `🔒 Requiere ${MIN_PNG_CARDS} tarjetas (${practicedCount}/${MIN_PNG_CARDS})`;
        btn.addEventListener('click', () => downloadAchievementPng(ach));
        actions.appendChild(btn);
        body.appendChild(actions);
      }

      card.appendChild(icon);
      card.appendChild(body);
      els.achievementsGrid.appendChild(card);
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function downloadAchievementPng(achievement = null) {
    if (Object.keys(state.progress).length < MIN_PNG_CARDS) return;
    const canvas = document.createElement('canvas');
    canvas.width = 2400;
    canvas.height = 1260;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(2, 2);

    const grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, '#0b1120');
    grad.addColorStop(1, '#064e3b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    // Marco interior
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 40, 40, 1120, 550, 28);
    ctx.stroke();

    // Badge D1
    ctx.fillStyle = '#10b981';
    drawRoundedRect(ctx, 84, 82, 76, 76, 18);
    ctx.fill();
    ctx.fillStyle = '#042f2e';
    ctx.font = '800 36px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('D1', 122, 132);

    // Marca
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '800 38px system-ui, sans-serif';
    ctx.fillText('DayOne — Inglés A1–A2 & Dev', 180, 126);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText('Repetición espaciada + Recuerdo activo', 180, 158);

    // Logro o progreso general
    const allCards = getOfficialCards();
    const stats = getDueStats(allCards, Date.now());
    const learner = (state.learnerName || '').trim();
    if (learner) {
      ctx.fillStyle = '#6ee7b7';
      ctx.font = '700 26px system-ui, sans-serif';
      ctx.fillText(`🎓 Estudiante: ${learner}`, 84, 224, 1032);
    }
    const heading = achievement
      ? `${achievement.icon}  Logro: ${achievement.title}`
      : '🚀  Mi progreso en DayOne';
    const subline = achievement
      ? achievement.desc
      : `Dominadas ${stats.mastered} de ${stats.total} tarjetas oficiales (A1 + A2 + Dev)`;

    ctx.fillStyle = '#10b981';
    ctx.font = '800 50px system-ui, sans-serif';
    ctx.fillText(heading, 84, 285, 1032);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 28px system-ui, sans-serif';
    ctx.fillText(subline, 84, 338, 1032);

    // Tarjetas de métricas
    const metrics = [
      `⭐ Puntos: ${state.score}`,
      `🔥 Mejor racha: ${Math.max(state.bestStreak || 0, state.streak || 0)}`,
      `✅ Dominadas: ${stats.mastered}/${stats.total}`
    ];
    metrics.forEach((label, idx) => {
      const bx = 84 + idx * 355;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      drawRoundedRect(ctx, bx, 395, 330, 82, 16);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 25px system-ui, sans-serif';
      ctx.fillText(label, bx + 24, 445);
    });

    // Footer con URL y GitHub
    const appUrl = window.location.protocol.startsWith('http')
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://kennywaddell.github.io/DayOne-EN/';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 21px system-ui, sans-serif';
    ctx.fillText(`Web: ${appUrl}`, 84, 535, 1032);
    ctx.fillText('Repo: github.com/KennyWaddell/DayOne-EN · Licencia GPLv3', 84, 566, 1032);

    const link = document.createElement('a');
    link.download = achievement ? `dayone-${achievement.id}.png` : 'dayone-progreso.png';
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function switchView(viewName) {
    if (viewName !== 'study') clearAutoSpeak();
    Object.entries(els.views).forEach(([key, section]) => {
      section.hidden = key !== viewName;
    });
    els.tabBtns.forEach((btn) => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (viewName === 'custom') renderCustomList();
    if (viewName === 'study') renderRoadmap();
    if (viewName === 'achievements') renderAchievementsView();
  }

  function renderCustomList() {
    const list = state.customCards;
    els.customCount.textContent = String(list.length);
    els.btnExportAnki.hidden = list.length === 0;
    els.btnCustomClearAll.hidden = list.length === 0;
    els.customList.textContent = '';

    if (list.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'field-help';
      empty.textContent = 'Aún no tienes tarjetas personalizadas. Crea una arriba o pega una lista.';
      els.customList.appendChild(empty);
      return;
    }

    list.forEach((card) => {
      const row = document.createElement('div');
      row.className = 'custom-item';

      const textWrap = document.createElement('div');
      textWrap.className = 'custom-item-text';

      const emojiSpan = document.createElement('span');
      emojiSpan.textContent = card.emoji || '📝';

      const pair = document.createElement('span');
      pair.textContent = `${card.es} → ${card.en}`;

      textWrap.appendChild(emojiSpan);
      textWrap.appendChild(pair);

      const actions = document.createElement('div');
      actions.className = 'custom-item-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-secondary btn-sm';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', () => startEditCustomCard(card));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger btn-sm';
      delBtn.textContent = 'Borrar';
      delBtn.addEventListener('click', () => deleteCustomCard(card.id));

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      row.appendChild(textWrap);
      row.appendChild(actions);
      els.customList.appendChild(row);
    });
  }

  function showInlineMsg(el, text) {
    const prevTimer = msgTimers.get(el);
    if (prevTimer) clearTimeout(prevTimer);
    el.textContent = text;
    el.hidden = false;
    const timer = setTimeout(() => {
      el.hidden = true;
      msgTimers.delete(el);
    }, 3500);
    msgTimers.set(el, timer);
  }

  function handleCustomSubmit(event) {
    event.preventDefault();
    const es = els.customEs.value.trim();
    const en = els.customEn.value.trim();
    if (!es || !en) return;

    const editId = els.customEditId.value;
    const payload = {
      id: editId || `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      level: 'Mío',
      category: 'Personalizado',
      emoji: els.customEmoji.value.trim() || '📝',
      es,
      en,
      hint: els.customHint.value.trim(),
      example: els.customExample.value.trim()
    };

    if (editId) {
      const idx = state.customCards.findIndex((c) => c.id === editId);
      if (idx !== -1) state.customCards[idx] = payload;
      showInlineMsg(els.customFormMsg, 'Tarjeta actualizada.');
    } else {
      state.customCards.unshift(payload);
      showInlineMsg(els.customFormMsg, 'Tarjeta guardada.');
    }

    resetCustomForm();
    saveState();
    renderCustomList();
    updateHudAndProgress();
  }

  function startEditCustomCard(card) {
    els.customFormTitle.textContent = 'Editar tarjeta';
    els.customEditId.value = card.id;
    els.customEs.value = card.es;
    els.customEn.value = card.en;
    els.customEmoji.value = card.emoji || '';
    els.customHint.value = card.hint || '';
    els.customExample.value = card.example || '';
    els.btnCustomCancel.hidden = false;
    els.customEs.focus();
  }

  function resetCustomForm() {
    els.customFormTitle.textContent = 'Nueva tarjeta';
    els.customEditId.value = '';
    els.customForm.reset();
    els.btnCustomCancel.hidden = true;
  }

  function deleteCustomCard(id) {
    state.customCards = state.customCards.filter((c) => c.id !== id);
    delete state.progress[id];
    saveState();
    renderCustomList();
    updateHudAndProgress();
  }

  function handleBulkImport() {
    const raw = els.bulkInput.value.trim();
    if (!raw) return;

    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let added = 0;

    for (const line of lines) {
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const es = line.slice(0, eqIdx).trim();
      const rest = line.slice(eqIdx + 1).trim();
      const pipeIdx = rest.indexOf('|');
      const en = (pipeIdx === -1 ? rest : rest.slice(0, pipeIdx)).trim();
      const hint = (pipeIdx === -1 ? '' : rest.slice(pipeIdx + 1)).trim();
      if (!es || !en) continue;

      state.customCards.unshift({
        id: `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        level: 'Mío',
        category: 'Personalizado',
        emoji: '📝',
        es: es.slice(0, 200),
        en: en.slice(0, 200),
        hint: hint.slice(0, 250),
        example: ''
      });
      added += 1;
    }

    if (added > 0) {
      els.bulkInput.value = '';
      if (!saveState()) {
        showInlineMsg(els.bulkMsg, 'Espacio insuficiente en localStorage.');
        return;
      }
      renderCustomList();
      updateHudAndProgress();
      showInlineMsg(els.bulkMsg, `Se importaron ${added} tarjetas.`);
    } else {
      showInlineMsg(els.bulkMsg, 'No se detectaron líneas válidas (usa "español = inglés").');
    }
  }

  function stripSimpleHtml(raw) {
    return String(raw || '')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function parseDelimitedRow(line, delimiter) {
    if (delimiter === '\t') {
      return line.split('\t').map((cell) => stripSimpleHtml(cell));
    }
    const cells = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        cells.push(stripSimpleHtml(current));
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(stripSimpleHtml(current));
    return cells;
  }

  function parseAnkiImport(text) {
    const cleanText = String(text || '').replace(/^\uFEFF/, '');
    const rawLines = cleanText.split(/\r?\n/);
    let forcedDelimiter = '';
    const dataLines = [];

    for (const line of rawLines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith('#')) {
        const lower = trimmed.toLowerCase();
        if (lower.startsWith('#separator:tab')) forcedDelimiter = '\t';
        else if (lower.startsWith('#separator:semicolon')) forcedDelimiter = ';';
        else if (lower.startsWith('#separator:comma')) forcedDelimiter = ',';
        continue;
      }
      dataLines.push(line);
    }

    if (dataLines.length === 0) return [];
    const sample = dataLines[0];
    const delimiter = forcedDelimiter || (sample.includes('\t') ? '\t' : (sample.split(';').length > sample.split(',').length ? ';' : ','));

    const cards = [];
    const headerWords = new Set(['es', 'español', 'espanol', 'front', 'pregunta', 'spanish']);
    const backWords = new Set(['en', 'inglés', 'ingles', 'back', 'respuesta', 'english']);

    dataLines.forEach((line, idx) => {
      const cols = parseDelimitedRow(line, delimiter);
      if (cols.length < 2) return;
      const es = cols[0];
      const en = cols[1];
      if (!es || !en) return;
      if (idx === 0 && headerWords.has(es.toLowerCase()) && backWords.has(en.toLowerCase())) {
        return;
      }
      cards.push({
        id: `anki-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        level: 'Mío',
        category: 'Personalizado',
        emoji: '📝',
        es: es.slice(0, 200),
        en: en.slice(0, 200),
        hint: (cols[2] || '').slice(0, 250),
        example: (cols[3] || '').slice(0, 250)
      });
    });
    return cards;
  }

  function handleAnkiImport(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      showInlineMsg(els.ankiMsg, 'El archivo supera el límite permitido (2 MB).');
      els.ankiFile.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const imported = parseAnkiImport(String(reader.result || ''));
      if (imported.length === 0) {
        showInlineMsg(els.ankiMsg, 'No se detectaron tarjetas válidas (usa columnas español, inglés).');
        els.ankiFile.value = '';
        return;
      }
      state.customCards = [...imported.reverse(), ...state.customCards];
      if (!saveState()) {
        showInlineMsg(els.ankiMsg, 'Espacio insuficiente en localStorage.');
        els.ankiFile.value = '';
        return;
      }
      renderCustomList();
      renderRoadmap();
      showInlineMsg(els.ankiMsg, `Se importaron ${imported.length} tarjetas desde Anki.`);
      els.ankiFile.value = '';
    };
    reader.readAsText(file);
  }

  function escapeCsvCell(value) {
    const raw = String(value || '');
    const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    if (/[",\r\n]/.test(safe)) {
      return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
  }

  function exportAnkiCsv() {
    if (!state.customCards.length) return;
    const rows = [
      ['es', 'en', 'hint', 'example'].join(','),
      ...state.customCards.map((c) =>
        [c.es, c.en, c.hint || '', c.example || ''].map(escapeCsvCell).join(',')
      )
    ];
    const blob = new Blob([`\uFEFF${rows.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dayone-anki-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dayone-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function importBackup(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      showInlineMsg(els.backupMsg, 'El archivo supera el límite permitido (2 MB).');
      els.importFile.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        state = sanitizeState(parsed);
        if (!saveState()) {
          showInlineMsg(els.backupMsg, 'Espacio insuficiente en localStorage para guardar todo el respaldo.');
          return;
        }
        applyTheme();
        applySfxUI();
        applyAutoAudioUI();
        applyDirectionUI();
        renderCustomList();
        renderRoadmap();
        showInlineMsg(els.backupMsg, 'Respaldo importado correctamente.');
      } catch {
        showInlineMsg(els.backupMsg, 'El archivo no es un respaldo JSON válido de DayOne.');
      }
      els.importFile.value = '';
    };
    reader.readAsText(file);
  }

  function handleGlobalKey(event) {
    if (els.views.study.hidden || els.lessonPanel.hidden) return;
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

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

    if (event.key === 'Enter' && cardAnswered && !isTyping && tag !== 'BUTTON') {
      event.preventDefault();
      renderNextCard();
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function setupTwoStepDanger(btn, baseLabel, confirmLabel, onConfirm) {
    let armed = false;
    let timer = null;
    const reset = () => {
      clearTimeout(timer);
      armed = false;
      btn.textContent = baseLabel;
    };
    btn.addEventListener('click', () => {
      if (!armed) {
        armed = true;
        btn.textContent = confirmLabel;
        timer = setTimeout(reset, 4000);
        return;
      }
      reset();
      onConfirm();
    });
    return reset;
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
    applySfxUI();
    applyAutoAudioUI();
    applyDirectionUI();
    document.addEventListener('pointerdown', unlockSpriteAudio, { once: true, passive: true });

    els.btnHome.addEventListener('click', () => switchView('study'));
    els.hudAchievementsBtn.addEventListener('click', () => switchView('achievements'));
    els.learnerNameInput.value = state.learnerName || '';
    els.learnerNameInput.addEventListener('input', () => {
      state.learnerName = els.learnerNameInput.value.slice(0, 36);
      saveState();
    });
    els.btnShareSummaryPng.addEventListener('click', () => downloadAchievementPng(null));
    els.sfxToggle.addEventListener('click', toggleSfx);
    els.themeToggle.addEventListener('click', toggleTheme);
    els.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    els.levelPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.deck = pill.dataset.level;
        saveState();
        renderRoadmap();
      });
    });

    els.btnRandomMix.addEventListener('click', () => startSession(null));
    els.btnGlobalChallenge.addEventListener('click', () => startSession('global'));
    els.btnBackRoadmap.addEventListener('click', () => {
      clearAutoSpeak();
      renderRoadmap();
    });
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
        saveState();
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
    resetRevealBtn = setupTwoStepDanger(
      els.btnReveal,
      '👁️ Ver respuesta',
      '¿Seguro? Pulsa otra vez',
      revealCurrentAnswer
    );
    els.btnRetry.addEventListener('click', retryCurrentCard);
    els.btnNext.addEventListener('click', renderNextCard);

    els.customForm.addEventListener('submit', handleCustomSubmit);
    els.btnCustomCancel.addEventListener('click', resetCustomForm);
    els.btnBulkImport.addEventListener('click', handleBulkImport);
    els.ankiFile.addEventListener('change', handleAnkiImport);
    els.btnExportAnki.addEventListener('click', exportAnkiCsv);
    setupTwoStepDanger(
      els.btnCustomClearAll,
      'Borrar todas',
      '¿Seguro? Pulsa otra vez',
      () => {
        state.customCards = [];
        saveState();
        renderCustomList();
        updateHudAndProgress();
      }
    );

    els.btnExportJson.addEventListener('click', exportBackup);
    els.importFile.addEventListener('change', importBackup);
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
        saveState();
        renderRoadmap();
        showInlineMsg(els.resetMsg, 'Progreso reiniciado.');
      }
    );

    document.addEventListener('keydown', handleGlobalKey);

    initSpeech();
    preloadSpriteBlob();
    registerServiceWorker();
    initPwaInstall();
    renderRoadmap();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
