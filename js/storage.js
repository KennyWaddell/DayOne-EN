(() => {
  'use strict';

  const DayOne = (window.DayOne = window.DayOne || {});
  const { STORAGE_KEY, DAY_MS, MAX_INTERVAL_DAYS, FORBIDDEN_KEYS, UNITS } = DayOne.config;

  function defaultState() {
    return {
      theme: 'dark',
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
      storyProgress: {},
      customCards: []
    };
  }

  function sanitizeState(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    if (raw.theme === 'light' || raw.theme === 'dark') base.theme = raw.theme;
    if (typeof raw.autoAudio === 'boolean') base.autoAudio = raw.autoAudio;
    if (raw.direction === 'es-en' || raw.direction === 'en-es' || raw.direction === 'mix') base.direction = raw.direction;
    if (['a1', 'a2', 'dev', 'custom', 'stories', 'sounds'].includes(raw.deck)) base.deck = raw.deck;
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
          const rawLapses = Number.isFinite(v.lapses) && v.lapses >= 0 ? Math.floor(v.lapses) : 0;
          base.progress[k] = {
            interval: Math.min(MAX_INTERVAL_DAYS, rawInterval),
            easeFactor: Math.min(3.0, Math.max(1.3, Number(rawEase.toFixed(2)))),
            repetitions: rawReps,
            lapses: rawLapses,
            nextReview: Math.floor(v.nextReview)
          };
        }
      }
    }
    if (raw.storyProgress && typeof raw.storyProgress === 'object' && !Array.isArray(raw.storyProgress)) {
      for (const [k, v] of Object.entries(raw.storyProgress)) {
        if (FORBIDDEN_KEYS.has(k)) continue;
        if (v === 'perfect' || v === 'withErrors') {
          base.storyProgress[k.slice(0, 32)] = v;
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

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return sanitizeState(JSON.parse(raw));
    } catch {
      return defaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  function getDeckCards(state, deckKey) {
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
    const a1 = Array.isArray(window.DECK_A1) ? window.DECK_A1 : [];
    const a2 = Array.isArray(window.DECK_A2) ? window.DECK_A2 : [];
    const dev = Array.isArray(window.DECK_DEV) ? window.DECK_DEV : [];
    return [...a1, ...a2, ...dev];
  }

  function getUnitCards(state, deckKey, unit) {
    const cards = getDeckCards(state, deckKey);
    if (!unit) return cards;
    return cards.filter((c) => unit.categories.includes(c.category));
  }

  function getDueStats(state, cards, now = Date.now()) {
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

  function updateSm2(state, cardId, isCorrect, quality = 'normal') {
    const prev = state.progress[cardId] || {
      interval: 0,
      easeFactor: 2.5,
      repetitions: 0,
      lapses: 0,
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
        lapses: prev.lapses || 0,
        nextReview: Date.now() + interval * DAY_MS
      };
    } else {
      const isMatureLapse = prev.interval >= 14 && prev.repetitions >= 3;
      state.progress[cardId] = {
        interval: isMatureLapse ? 1 : 0,
        easeFactor: Math.max(1.3, Number((prev.easeFactor - 0.2).toFixed(2))),
        repetitions: isMatureLapse ? 1 : 0,
        lapses: (prev.lapses || 0) + 1,
        nextReview: isMatureLapse ? Date.now() + DAY_MS : Date.now()
      };
    }
  }

  function isHardCard(state, card, sessionErrors = {}) {
    if (!card) return false;
    if ((sessionErrors[card.id] || 0) > 0) return true;
    const p = state.progress[card.id];
    if (!p) return false;
    if ((p.lapses || 0) > 0 && (p.repetitions || 0) < 3) return true;
    return p.easeFactor < 2.45;
  }

  function getHardCards(state, sessionErrors = {}) {
    return getDeckCards(state, 'all')
      .filter((c) => isHardCard(state, c, sessionErrors))
      .sort((a, b) => {
        const pa = state.progress[a.id];
        const pb = state.progress[b.id];
        const ea = pa ? pa.easeFactor : 2.5;
        const eb = pb ? pb.easeFactor : 2.5;
        if (ea !== eb) return ea - eb;
        return ((pb && pb.lapses) || 0) - ((pa && pa.lapses) || 0);
      });
  }

  function getAchievements(state) {
    const now = Date.now();
    const a1Stats = getDueStats(state, getDeckCards(state, 'a1'), now);
    const a2Stats = getDueStats(state, getDeckCards(state, 'a2'), now);
    const devStats = getDueStats(state, getDeckCards(state, 'dev'), now);
    const officialStats = getDueStats(state, getOfficialCards(), now);
    const practicedTotal = Object.keys(state.progress).length;
    const bestStreak = Math.max(state.bestStreak || 0, state.streak || 0);
    const unitDone = ['a1', 'a2', 'dev'].some((lvl) =>
      (UNITS[lvl] || []).some((u) => {
        const cards = getUnitCards(state, lvl, u);
        const s = getDueStats(state, cards, now);
        return s.total > 0 && s.mastered >= s.total;
      })
    );
    const officialMastered = officialStats.total > 0 && officialStats.mastered >= officialStats.total;
    const userCustomCount = (state.customCards || []).filter((c) => !String(c.id || '').startsWith('sample-')).length;
    const stories = Array.isArray(window.DECK_STORIES) ? window.DECK_STORIES : [];
    const storiesPerfect = stories.filter((st) => state.storyProgress?.[st.id] === 'perfect').length;

    return [
      { id: 'first', icon: '🌱', title: 'Día Uno', desc: 'Practica tu primera tarjeta.', unlocked: practicedTotal >= 1 },
      { id: 'streak10', icon: '🔥', title: 'Racha de 10', desc: 'Logra 10 aciertos seguidos.', unlocked: bestStreak >= 10 },
      { id: 'explorer25', icon: '🦉', title: 'Explorador', desc: 'Practica 25 tarjetas distintas.', unlocked: practicedTotal >= 25 },
      { id: 'writer15', icon: '✍️', title: 'Escritor Activo', desc: 'Acierta 15 veces en modo Escribir.', unlocked: (state.typeCorrectCount || 0) >= 15 },
      { id: 'unit_done', icon: '🎯', title: 'Unidad Completa', desc: 'Domina al 100% cualquier unidad.', unlocked: unitDone },
      { id: 'author5', icon: '📝', title: 'Autor Propio', desc: 'Crea o importa al menos 5 tarjetas propias en Mis Mazos.', unlocked: userCustomCount >= 5 },
      { id: 'score1000', icon: '🏅', title: 'Mil Puntos', desc: 'Alcanza 1,000 puntos totales.', unlocked: (state.score || 0) >= 1000 },
      { id: 'writer50', icon: '⌨️', title: 'Escritor Pro', desc: 'Acierta 50 veces en modo Escribir.', unlocked: (state.typeCorrectCount || 0) >= 50 },
      { id: 'dictation15', icon: '🎧', title: 'Oído Fino', desc: 'Acierta 15 veces en modo Dictado.', unlocked: (state.dictationCorrectCount || 0) >= 15 },
      { id: 'master100', icon: '💯', title: 'Centenario', desc: 'Domina 100 tarjetas oficiales en total.', unlocked: officialStats.mastered >= 100 },
      { id: 'master_a1', icon: '🇺🇸', title: 'Nivel A1 Completado', desc: `Domina las ${a1Stats.total} tarjetas de A1.`, unlocked: a1Stats.total > 0 && a1Stats.mastered >= a1Stats.total },
      { id: 'master_a2', icon: '🏆', title: 'Maestro A2', desc: `Domina las ${a2Stats.total} tarjetas de A2.`, unlocked: a2Stats.total > 0 && a2Stats.mastered >= a2Stats.total },
      { id: 'master_dev', icon: '💻', title: 'Maestro Dev', desc: `Domina las ${devStats.total} tarjetas de código.`, unlocked: devStats.total > 0 && devStats.mastered >= devStats.total },
      { id: 'story_first', icon: '🎭', title: 'Primer Relato', desc: 'Completa tu primer relato sin errores.', unlocked: storiesPerfect >= 1 },
      { id: 'storyteller', icon: '📖', title: 'Cuentacuentos', desc: `Completa los ${stories.length || 4} relatos sin errores.`, unlocked: stories.length > 0 && storiesPerfect >= stories.length },
      { id: 'legend_all', icon: '👑', title: 'Leyenda DayOne', desc: `Completa el Desafío Global (${officialStats.total}) o domina todo.`, unlocked: Boolean(state.globalChallengeDone) || officialMastered }
    ];
  }

  DayOne.storage = {
    defaultState,
    sanitizeState,
    loadState,
    saveState,
    getDeckCards,
    getOfficialCards,
    getUnitCards,
    getDueStats,
    updateSm2,
    isHardCard,
    getHardCards,
    getAchievements
  };
})();
