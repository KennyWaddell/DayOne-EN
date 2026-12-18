(() => {
  'use strict';

  const DayOne = (window.DayOne = window.DayOne || {});

  const SPEED_OPTIONS = [0.50, 0.70, 0.85, 1.0];
  let selectedRate = 1.0;
  let lastPlayedItem = null;

  const SOUND_GUIDE = [
    {
      id: 'g01', group: 'consonants', title: 'TH suave', ipa: '/θ/',
      example: 'think, thank you', es: 'pensar, gracias', phonetic: 'th-ink, th-enk yu',
      tip: 'Coloca la punta de la lengua entre los dientes y sopla suave (no suena como "t" ni como "s").',
      audio: './assets/audio/guide/g01.ogg'
    },
    {
      id: 'g02', group: 'consonants', title: 'TH sonora', ipa: '/ð/',
      example: 'this, brother', es: 'esto, hermano', phonetic: 'dis, bró-der',
      tip: 'Misma posición de lengua entre los dientes, pero haciendo vibrar la garganta (parecido a una "d" suave).',
      audio: './assets/audio/guide/g02.ogg'
    },
    {
      id: 'g03', group: 'consonants', title: 'SH vs CH', ipa: '/ʃ/ · /tʃ/',
      example: 'she, chair', es: 'ella, silla', phonetic: 'shi, cher',
      tip: 'Para "sh" sopla continuo como pidiendo silencio ("shhh"); para "ch" apoya primero la lengua arriba y suelta de golpe.',
      audio: './assets/audio/guide/g03.ogg'
    },
    {
      id: 'g04', group: 'consonants', title: 'V vs B', ipa: '/v/ · /b/',
      example: 'very, best', es: 'muy, mejor', phonetic: 'véri, best',
      tip: 'En inglés se distinguen: para "v" toca suavemente el labio inferior con los dientes de arriba y haz vibrar el aire.',
      audio: './assets/audio/guide/g04.ogg'
    },
    {
      id: 'g05', group: 'consonants', title: 'H aspirada', ipa: '/h/',
      example: 'hello, house', es: 'hola, casa', phonetic: 'je-lóu, jaus',
      tip: 'Nunca es muda: exhala aire suave desde la garganta, como empañando un cristal (más suave que la "j" española).',
      audio: './assets/audio/guide/g05.ogg'
    },
    {
      id: 'g06', group: 'consonants', title: 'R americana', ipa: '/ɹ/',
      example: 'red, car', es: 'rojo, carro / coche', phonetic: 'red, kar',
      tip: 'La lengua no toca el paladar ni vibra: dóblala ligeramente hacia atrás en el aire.',
      audio: './assets/audio/guide/g06.ogg'
    },
    {
      id: 'g16', group: 'consonants', title: 'W inglesa (sin "g")', ipa: '/w/',
      example: 'water, what', es: 'agua, qué', phonetic: 'uó-ter, uát',
      tip: 'Redondea los labios como para decir "u", sin meter una "g" delante ("uóter", no "guóter").',
      audio: './assets/audio/guide/g16.ogg'
    },
    {
      id: 'g17', group: 'consonants', title: 'Y suave', ipa: '/j/',
      example: 'yellow, yes', es: 'amarillo, sí', phonetic: 'ié-lou, ies',
      tip: 'Empieza como una "i" rápida deslizada hacia la vocal siguiente, sin marcarla como "ll" fuerte.',
      audio: './assets/audio/guide/g17.ogg'
    },
    {
      id: 'g18', group: 'consonants', title: 'J / G fuerte', ipa: '/dʒ/',
      example: 'just, job', es: 'solo / justo, trabajo', phonetic: 'dʒast, dʒob',
      tip: 'Suena como una "d" + "y" juntas y vibrantes; nunca como la "j" española.',
      audio: './assets/audio/guide/g18.ogg'
    },
    {
      id: 'g19', group: 'consonants', title: 'S inicial sin "e"', ipa: '/s+C/',
      example: 'speak, school', es: 'hablar, escuela', phonetic: 'ssspik, ssskul',
      tip: 'Evita añadir una "e" delante ("espeak"): empieza directo con el silbido de la "s".',
      audio: './assets/audio/guide/g19.ogg'
    },
    {
      id: 'g20', group: 'consonants', title: 'Z vibrante', ipa: '/z/',
      example: 'zoo, easy', es: 'zoológico, fácil', phonetic: 'zzzú, íi-zi',
      tip: 'Como una "s" pero haciendo vibrar la garganta (como un zumbido de abeja).',
      audio: './assets/audio/guide/g20.ogg'
    },
    {
      id: 'g21', group: 'consonants', title: 'Sonido ZH', ipa: '/ʒ/',
      example: 'pleasure, usually', es: 'placer, usualmente', phonetic: 'plé-sher, yú-shua-li',
      tip: 'Es el equivalente con vibración de "sh", muy común en palabras terminadas en -sure o -sually.',
      audio: './assets/audio/guide/g21.ogg'
    },
    {
      id: 'g22', group: 'consonants', title: 'Final -NG nasal', ipa: '/ŋ/',
      example: 'sing, working', es: 'cantar, trabajando', phonetic: 'sing, uér-king',
      tip: 'Cierra la parte trasera de la lengua y deja salir el sonido por la nariz sin soltar una "g" dura al final.',
      audio: './assets/audio/guide/g22.ogg'
    },
    {
      id: 'g28', group: 'consonants', title: 'PH suena F', ipa: '/f/',
      example: 'phone, photo', es: 'teléfono, foto', phonetic: 'fóun, fóu-tou',
      tip: 'En inglés "ph" siempre suena exactamente como una "f".',
      audio: './assets/audio/guide/g28.ogg'
    },
    {
      id: 'g07', group: 'vowels', title: 'Vocal corta vs larga', ipa: '/ɪ/ · /iː/',
      example: 'ship, sheep', es: 'barco, oveja', phonetic: 'ship, shiip',
      tip: '"ship" (barco) es una "i" breve y relajada; "sheep" (oveja) alarga la "i" estirando un poco los labios.',
      audio: './assets/audio/guide/g07.ogg'
    },
    {
      id: 'g11', group: 'vowels', title: 'Live vs Leave', ipa: '/ɪ/ · /iː/',
      example: 'live, leave', es: 'vivir, irse / salir', phonetic: 'liv, liiv',
      tip: '"live" (vivir) lleva "i" corta y seca; "leave" (irse) estira la "i" casi al doble.',
      audio: './assets/audio/guide/g11.ogg'
    },
    {
      id: 'g12', group: 'vowels', title: 'Work vs Walk', ipa: '/ɜːr/ · /ɔː/',
      example: 'work, walk', es: 'trabajar, caminar', phonetic: 'uérk, uók',
      tip: 'En "work" la "r" suena clara con vocal cerrada; en "walk" la "l" es muda y suena como "uók".',
      audio: './assets/audio/guide/g12.ogg'
    },
    {
      id: 'g13', group: 'vowels', title: 'A abierta vs U corta', ipa: '/æ/ · /ʌ/',
      example: 'cat, cut', es: 'gato, cortar', phonetic: 'kaet, kat',
      tip: '"cat" abre la boca entre "a" y "e"; "cut" es un golpe seco y relajado desde el centro.',
      audio: './assets/audio/guide/g13.ogg'
    },
    {
      id: 'g14', group: 'vowels', title: 'U larga vs corta', ipa: '/uː/ · /ʊ/',
      example: 'pool, pull', es: 'piscina, halar / tirar', phonetic: 'puul, pul',
      tip: '"pool" (piscina) alarga la "u" con labios muy cerrados; "pull" (halar) es breve y relajada.',
      audio: './assets/audio/guide/g14.ogg'
    },
    {
      id: 'g10', group: 'vowels', title: 'Vocal neutra (Schwa)', ipa: '/ə/',
      example: 'about, comfortable', es: 'acerca de, cómodo', phonetic: 'a-báut, kámf-ter-bol',
      tip: 'Es el sonido más común del inglés: las sílabas sin acento se relajan en una "a/e" muy breve y rápida.',
      audio: './assets/audio/guide/g10.ogg'
    },
    {
      id: 'g08', group: 'silent', title: 'Letras mudas (kn-/d)', ipa: 'Silent',
      example: 'Wednesday, know', es: 'miércoles, saber / conocer', phonetic: 'wénz-dei, nou',
      tip: 'En "Wednesday" la "d" desaparece y en "know" la "k" inicial es muda.',
      audio: './assets/audio/guide/g08.ogg'
    },
    {
      id: 'g23', group: 'silent', title: 'WR inicial (W muda)', ipa: '/r/',
      example: 'write, wrong', es: 'escribir, equivocado', phonetic: 'ráit, rong',
      tip: 'Cuando una palabra empieza por "wr-", la "w" nunca se pronuncia: arranca directo con la "r".',
      audio: './assets/audio/guide/g23.ogg'
    },
    {
      id: 'g24', group: 'silent', title: 'Grupo -GHT (GH muda)', ipa: '/t/',
      example: 'night, bought', es: 'noche, compró', phonetic: 'náit, bot',
      tip: 'Las letras "gh" en medio o final tras vocal son mudas; solo queda el sonido claro de la "t".',
      audio: './assets/audio/guide/g24.ogg'
    },
    {
      id: 'g25', group: 'silent', title: 'L muda en -LF / -OULD', ipa: 'Silent L',
      example: 'half, could', es: 'mitad, podría', phonetic: 'jaf, kud',
      tip: 'La "l" desaparece por completo en "half", "walk", "talk", "could", "would" y "should".',
      audio: './assets/audio/guide/g25.ogg'
    },
    {
      id: 'g09', group: 'silent', title: 'Final -ED (pasado)', ipa: '/t/ /d/ /ɪd/',
      example: 'worked, played, needed', es: 'trabajó, jugó, necesitó', phonetic: 'workt, pleid, níi-did',
      tip: 'Nunca digas "-ed" como en español: suena /t/ en "workt", /d/ en "pleid" y /ɪd/ solo tras "t" o "d".',
      audio: './assets/audio/guide/g09.ogg'
    },
    {
      id: 'g26', group: 'silent', title: 'Final -S / -ES', ipa: '/s/ /z/ /ɪz/',
      example: 'watches, goes', es: 'mira / relojes, va', phonetic: 'uó-chis, gouz',
      tip: 'Tras sonidos silbantes ("ch", "sh", "s", "x") añade sílaba /ɪz/ ("uóchis"); tras vocal suena /z/ suave.',
      audio: './assets/audio/guide/g26.ogg'
    },
    {
      id: 'g27', group: 'silent', title: 'Final -LE', ipa: '/əl/',
      example: 'apple, table', es: 'manzana, mesa', phonetic: 'á-pol, téi-bol',
      tip: 'La "e" final no suena: se pronuncia una "l" oscura casi directa ("á-pol", "téi-bol").',
      audio: './assets/audio/guide/g27.ogg'
    },
    {
      id: 'g15', group: 'rhythm', title: 'T suave entre vocales', ipa: '/ɾ/',
      example: 'water, better', es: 'agua, mejor', phonetic: 'uó-rer, bé-rer',
      tip: 'En inglés americano, la "t" o "tt" entre vocales suena como una "r" suave española (como en "cara").',
      audio: './assets/audio/guide/g15.ogg'
    },
    {
      id: 'g29', group: 'rhythm', title: 'Acento: nombre vs verbo', ipa: 'Stress',
      example: 'a record (n.), to record (v.)', es: 'un registro (sust.), grabar (verbo)', phonetic: 'RÉ-kord · ri-KÓRD',
      tip: 'Misma palabra escrita, distinto significado según dónde va el acento: al inicio es sustantivo y al final es verbo.',
      audio: './assets/audio/guide/g29.ogg'
    },
    {
      id: 'g30', group: 'rhythm', title: 'Reducciones reales', ipa: 'Fast',
      example: 'want to, going to', es: 'querer (wanna), ir a (gonna)', phonetic: 'wá-na, gó-na',
      tip: 'Al hablar rápido, "want to" se enlaza como "wanna" y "going to" como "gonna" (úsalos al escuchar).',
      audio: './assets/audio/guide/g30.ogg'
    }
  ];

  const SOUND_GROUPS = [
    { id: 'consonants', title: '1. Consonantes clave', openByDefault: false },
    { id: 'vowels', title: '2. Vocales y pares mínimos', openByDefault: false },
    { id: 'silent', title: '3. Letras mudas y terminaciones', openByDefault: false },
    { id: 'rhythm', title: '4. Ritmo y acento americano', openByDefault: false }
  ];

  function playGuideFallback(text, rate) {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance !== 'function') return;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const enVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-us'))
      || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    if (enVoice) {
      utter.voice = enVoice;
      utter.lang = enVoice.lang;
    } else {
      utter.lang = 'en-US';
    }
    utter.rate = rate < 1 ? rate : 0.92;
    window.speechSynthesis.speak(utter);
  }

  function createSpeedBar() {
    const bar = document.createElement('div');
    bar.className = 'guide-speed-bar';

    const label = document.createElement('span');
    label.className = 'guide-speed-label';
    label.textContent = 'Velocidad de audio:';
    bar.appendChild(label);

    const btns = [];
    for (const rate of SPEED_OPTIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn btn-ghost btn-sm guide-speed-btn${selectedRate === rate ? ' is-active' : ''}`;
      btn.dataset.rate = String(rate);
      btn.textContent = `${rate.toFixed(2).replace(/\.00$/, '.0')}x`;
      btn.addEventListener('click', () => {
        selectedRate = rate;
        document.querySelectorAll('.guide-speed-btn').forEach((el) => {
          el.classList.toggle('is-active', Number(el.dataset.rate) === rate);
        });
        btns.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.rate) === rate));
      });
      btns.push(btn);
      bar.appendChild(btn);
    }
    return bar;
  }

  function playGuideItem(item) {
    if (!item) return false;
    lastPlayedItem = item;
    if (DayOne.audio && typeof DayOne.audio.playClipFile === 'function') {
      DayOne.audio.playClipFile(item.audio, null, selectedRate);
    } else {
      playGuideFallback(item.example, selectedRate);
    }
    return true;
  }

  function replayLastSound() {
    return playGuideItem(lastPlayedItem);
  }

  function createAudioBtn(item) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-ghost btn-sm guide-audio-btn';
    btn.textContent = '🔊 Escuchar';
    btn.setAttribute('aria-label', `Escuchar: ${item.example}`);
    btn.addEventListener('click', () => playGuideItem(item));
    return btn;
  }

  function buildSoundCard(item) {
    const card = document.createElement('article');
    card.className = 'guide-sound-card';

    const head = document.createElement('div');
    head.className = 'guide-sound-head';
    const title = document.createElement('strong');
    title.className = 'guide-sound-title';
    title.textContent = item.title;
    const ipa = document.createElement('span');
    ipa.className = 'guide-sound-ipa';
    ipa.textContent = item.ipa;
    head.appendChild(title);
    head.appendChild(ipa);

    const exRow = document.createElement('div');
    exRow.className = 'guide-sound-example';
    const enText = document.createElement('span');
    enText.className = 'guide-sound-en';
    enText.textContent = item.example;
    const phText = document.createElement('span');
    phText.className = 'guide-sound-phonetic';
    phText.textContent = `(${item.phonetic})`;
    exRow.appendChild(enText);
    exRow.appendChild(phText);

    const esLine = document.createElement('p');
    esLine.className = 'guide-sound-es';
    esLine.textContent = item.es;

    const tip = document.createElement('p');
    tip.className = 'guide-sound-tip';
    tip.textContent = item.tip;

    const actions = document.createElement('div');
    actions.className = 'guide-sound-actions';
    actions.appendChild(createAudioBtn(item));

    card.appendChild(head);
    card.appendChild(exRow);
    card.appendChild(esLine);
    card.appendChild(tip);
    card.appendChild(actions);
    return card;
  }

  function renderPronunciationGuide(container) {
    if (!container) return;
    container.textContent = '';
    container.appendChild(createSpeedBar());

    for (const group of SOUND_GROUPS) {
      const items = SOUND_GUIDE.filter((it) => it.group === group.id);
      if (items.length === 0) continue;

      const details = document.createElement('details');
      details.className = 'guide-group';
      if (group.openByDefault) details.open = true;

      const summary = document.createElement('summary');
      summary.className = 'guide-group-summary';
      const titleSpan = document.createElement('span');
      titleSpan.textContent = group.title;
      const countSpan = document.createElement('span');
      countSpan.className = 'guide-group-count';
      countSpan.textContent = `${items.length} sonidos`;
      summary.appendChild(titleSpan);
      summary.appendChild(countSpan);

      const grid = document.createElement('div');
      grid.className = 'guide-sounds-grid';
      for (const item of items) {
        grid.appendChild(buildSoundCard(item));
      }

      details.appendChild(summary);
      details.appendChild(grid);
      container.appendChild(details);
    }
  }

  DayOne.guide = {
    SOUND_GUIDE,
    SOUND_GROUPS,
    renderPronunciationGuide,
    replayLastSound
  };
})();
