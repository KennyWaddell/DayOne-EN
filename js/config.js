(() => {
  'use strict';

  const DayOne = (window.DayOne = window.DayOne || {});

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
    '🎩': 'hello', '🤍': 'hello', '🚪': 'hello', '🧐': 'hello', '🛋️': 'home', '🤧': 'hello', '🌟': 'celebration',
    '🪪': 'profile', '👤': 'profile', '🧑‍🎓': 'profile', '🌎': 'travel', '🗺️': 'map', '🇺🇸': 'profile',
    '😊': 'chat', '😄': 'chat', '🤗': 'chat', '🥳': 'celebration', '🎉': 'celebration', '🗣️': 'chat', '💬': 'chat', '🔁': 'chat',
    '🚫': 'chat', '❌': 'chat', '🙅': 'chat', '😠': 'chat', '😔': 'sleep', '🥱': 'sleep', '😴': 'sleep', '🛌': 'sleep', '🛏️': 'sleep',
    '❓': 'questions', '🤔': 'questions', '🤷': 'questions', '🔤': 'study', '🆘': 'questions',
    '⌚': 'time', '🕒': 'time', '🕢': 'time', '⏰': 'time', '⏳': 'time', '⏱️': 'time', '🕕': 'time',
    '📅': 'calendar', '📆': 'calendar', '🗓️': 'calendar',
    '☕': 'coffee', '🍵': 'coffee', '🥤': 'coffee', '💧': 'coffee', '🥛': 'coffee', '🍽️': 'coffee', '🍳': 'coffee', '🥞': 'coffee', '🥗': 'coffee', '🥡': 'coffee', '🍲': 'coffee', '🍔': 'coffee', '🥪': 'coffee', '🍕': 'coffee',
    '🍎': 'coffee', '🍏': 'coffee', '🍅': 'coffee', '🍞': 'coffee', '🧀': 'coffee', '🍗': 'coffee', '🧂': 'coffee', '🔪': 'coffee', '🥄': 'coffee',
    '👨‍👩‍👧': 'family', '👨‍👩‍👧‍👦': 'family', '👶': 'family', '💍': 'family', '🐶': 'pet', '🐱': 'pet', '🐦': 'pet', '🐴': 'pet', '🐄': 'pet', '🐟': 'pet', '🐾': 'pet',
    '🏠': 'home', '🏡': 'houses', '🏢': 'work', '💼': 'work', '💻': 'code', '📋': 'work',
    '📚': 'book', '📖': 'book', '📜': 'book', '📝': 'study', '🔢': 'study', '🐍': 'coding', '🗄️': 'database', '🛠️': 'dev', '📄': 'code', '🎨': 'coding', '⚡': 'dev',
    '🖥️': 'server', '🌐': 'server', '☁️': 'server', '🔌': 'server', '🔒': 'server', '⚙️': 'dev', '🐛': 'bug',
    '🚗': 'car', '🚙': 'car', '🚌': 'map', '🚦': 'map', '➡️': 'map', '⬆️': 'map', '⬅️': 'map', '🚶': 'map',
    '✈️': 'travel', '🛫': 'travel', '🌴': 'travel', '🗼': 'travel',
    '☀️': 'sunny', '🌤️': 'sunny', '🥵': 'sunny', '🌧️': 'weather', '☔': 'weather', '🥶': 'weather', '🍂': 'weather', '❄️': 'weather', '🌸': 'sunny',
    '🎬': 'movie', '🎸': 'music', '🏆': 'winners', '✨': 'winners', '📏': 'winners',
    '🩺': 'doctor', '🏥': 'doctor', '🤕': 'doctor', '🦶': 'doctor', '🖐️': 'workout', '👁️': 'doctor', '👂': 'doctor', '💪': 'workout', '🏋️': 'workout', '🚴': 'bike', '🏊': 'workout', '🏃': 'workout',
    '🎂': 'birthday', '🎈': 'birthday', '🎁': 'gift', '💐': 'gift',
    '💰': 'wallet', '💵': 'wallet', '💳': 'card',
    '📱': 'phone', '📞': 'phone', '📧': 'mail', '📭': 'mail',
    '🛍️': 'shopping', '🛒': 'shopping', '🏷️': 'shopping', '👜': 'shopping', '🏬': 'shopping', '👕': 'shopping', '🧥': 'shopping', '👟': 'shopping',
    '🔑': 'home', '📍': 'map', '🎒': 'travel', '💺': 'car', '🧠': 'study'
  };

  const CATEGORY_TO_SCENE = {
    'Saludos': 'hello', 'Cortesía': 'hello', 'Presentación': 'profile',
    'Verbo To Be': 'chat', 'Negación': 'chat', 'Preguntas': 'questions',
    'Tiempo': 'time', 'Números': 'time', 'Alfabeto': 'study',
    'Días y Meses': 'calendar', 'Estaciones': 'sunny', 'Pronombres y Verbos': 'book',
    'Verbos To Do y Have': 'study', 'Animales': 'pet', 'Cuerpo Humano': 'workout',
    'Cocina': 'coffee', 'Comida': 'coffee', 'Familia': 'family',
    'Objetos': 'home', 'Colores': 'car', 'Rutina': 'work',
    'Lugares': 'houses', 'Habilidad': 'study', 'Clima': 'sunny',
    'Pasado Simple': 'movie', 'Pasado To Be': 'sleep', 'Futuro (Going to)': 'travel',
    'Futuro (Will)': 'phone', 'Planes': 'calendar', 'Comparativos': 'winners',
    'Superlativos': 'winners', 'Cuantificadores': 'book', 'Descripciones': 'shopping',
    'Modales': 'doctor', 'Presente Continuo': 'work', 'Presente Perfecto': 'travel',
    'Frecuencia': 'coffee', 'Adverbios': 'time', 'Conectores': 'weather',
    'Restaurante': 'coffee', 'Direcciones': 'map', 'Trabajo': 'work',
    'Compras': 'shopping', 'Salud': 'doctor', 'Tiempo libre': 'music',
    'Posesión': 'home', 'Preferencias': 'coffee', 'Condicional 0/1': 'weather',
    'Conversación': 'chat', 'Vida Cotidiana': 'home', 'Personalizado': 'study',
    'HTML': 'code', 'CSS': 'coding', 'JavaScript': 'dev',
    'Consola y Git': 'server', 'Python': 'coding', 'SQL y Bases de Datos': 'database'
  };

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

  function getSpanishVariants(esText) {
    const raw = String(esText || '');
    const withoutNotes = raw.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
    const parts = withoutNotes
      .split('/')
      .map((p) => p.trim())
      .filter(Boolean);
    const variants = new Set();
    if (withoutNotes) variants.add(withoutNotes);
    parts.forEach((p) => variants.add(p));
    if (raw.trim()) variants.add(raw.trim());
    return [...variants];
  }

  function getPrimarySpanishPhrase(esText) {
    const clean = String(esText || '')
      .replace(/\([^)]*\)/g, ' ')
      .split('/')[0]
      .replace(/\s+/g, ' ')
      .trim();
    return clean || String(esText || '').trim();
  }

  function normalizeSpanishText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[.,!?¡¿"';:()/\\]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isAnswerCorrect(userText, card, reverse = false) {
    if (reverse) {
      const normEs = normalizeSpanishText(userText);
      if (!normEs) return false;
      if (getSpanishVariants(card.es).some((v) => normalizeSpanishText(v) === normEs)) return true;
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

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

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

  DayOne.config = {
    STORAGE_KEY,
    DAY_MS,
    MAX_INTERVAL_DAYS,
    MIN_PNG_CARDS,
    MAX_BACKUP_BYTES,
    FORBIDDEN_KEYS,
    EMOJI_TO_ICON,
    CATEGORY_TO_ICON,
    EMOJI_TO_SCENE,
    CATEGORY_TO_SCENE,
    CONTRACTIONS,
    UNITS
  };

  DayOne.utils = {
    normalizeText,
    normalizeSpanishText,
    getSpanishVariants,
    getPrimarySpanishPhrase,
    isAnswerCorrect,
    shuffle,
    renderSceneImg,
    renderVisualIcon,
    showInlineMsg,
    setupTwoStepDanger
  };
})();
