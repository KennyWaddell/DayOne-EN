(() => {
  'use strict';

  const DayOne = (window.DayOne = window.DayOne || {});
  const { MAX_BACKUP_BYTES } = DayOne.config;
  const { showInlineMsg } = DayOne.utils;
  const { saveState, sanitizeState } = DayOne.storage;

  const SAMPLE_CUSTOM_CARDS = [
    { es: 'Abuelo', en: 'Grandfather', emoji: '👴', hint: 'Vocabulario de familia de INGLÉS BÁSICO (coloquialmente "grandpa").', example: 'My grandfather tells great stories.' },
    { es: 'Abuela', en: 'Grandmother', emoji: '👵', hint: 'Forma coloquial muy común: "grandma".', example: 'I visit my grandmother every Sunday.' },
    { es: 'Hija', en: 'Daughter', emoji: '👧', hint: 'La combinación "-gh-" es muda en "daughter".', example: 'Their daughter speaks English very well.' },
    { es: 'Nieto', en: 'Grandson', emoji: '👦', hint: 'Se forma con "grand-" + "son" (hijo).', example: 'He is my proud grandson.' },
    { es: 'Nieta', en: 'Granddaughter', emoji: '👧', hint: 'Se forma con "grand-" + "daughter" (hija).', example: 'She is their youngest granddaughter.' },
    { es: 'Tío', en: 'Uncle', emoji: '👨', hint: 'Hermano de tu padre o tu madre.', example: 'My uncle lives near the coast.' },
    { es: 'Tía', en: 'Aunt', emoji: '👩', hint: 'Hermana de tu padre o tu madre.', example: 'My aunt bakes the best cake.' },
    { es: 'Primo / Prima', en: 'Cousin', emoji: '🧑', hint: 'Sirve tanto para "primo" como para "prima".', example: 'My cousin and I study together.' },
    { es: 'Sobrino', en: 'Nephew', emoji: '👦', hint: 'La "ph" suena como /f/ en "nephew".', example: 'I bought a book for my nephew.' },
    { es: 'Sobrina', en: 'Niece', emoji: '👧', hint: 'Pronunciado /niːs/ (rima exacta con "peace").', example: 'My niece starts school next week.' },
    { es: 'Esposo', en: 'Husband', emoji: '💍', hint: 'Pareja casada (hombre); "wife" para esposa.', example: 'Her husband works as a chef.' },
    { es: 'Esposa', en: 'Wife', emoji: '💍', hint: 'En plural cambia a "wives" (con v).', example: 'My wife loves morning walks.' },
    { es: 'Novia', en: 'Girlfriend', emoji: '🤍', hint: 'Palabra compuesta de "girl" + "friend".', example: 'He met his girlfriend at college.' },
    { es: 'Escuela', en: 'School', emoji: '🏫', hint: 'La "ch" aquí suena como /k/: /skuːl/.', example: 'The children walk to school together.' },
    { es: 'Universidad', en: 'University', emoji: '🎓', hint: 'Empieza con sonido /j/ consonántico: "a university" (no "an").', example: 'She studies engineering at the university.' },
    { es: 'Biblioteca', en: 'Library', emoji: '📚', hint: 'No confundir con "bookstore" (librería donde se compra).', example: 'It is quiet inside the library.' },
    { es: 'Museo', en: 'Museum', emoji: '🏛️', hint: 'Se pronuncia /mjuːˈziːəm/.', example: 'We visited the history museum.' },
    { es: 'Teatro', en: 'Theater', emoji: '🎭', hint: 'Ortografía US: "theater"; UK: "theatre".', example: 'The play at the theater was amazing.' },
    { es: 'Cine', en: 'Cinema', emoji: '🎬', hint: 'También muy común en EE. UU.: "movie theater".', example: 'Let us go to the cinema tonight.' },
    { es: 'Circo', en: 'Circus', emoji: '🎪', hint: 'Sustantivo terminado en "-us".', example: 'The kids laughed a lot at the circus.' },
    { es: 'Hospital', en: 'Hospital', emoji: '🏥', hint: 'La "h" inicial se pronuncia suave (aspirada).', example: 'The doctor works at the city hospital.' },
    { es: 'Droguería / Farmacia', en: 'Drugstore', emoji: '💊', hint: 'En EE. UU. también se dice "pharmacy".', example: 'I need to stop by the drugstore.' },
    { es: 'Banco', en: 'Bank', emoji: '🏦', hint: 'Sirve para entidad financiera y también "orilla" de río.', example: 'The bank opens at nine.' },
    { es: 'Tienda', en: 'Store', emoji: '🏬', hint: 'Sinónimo frecuente en británico: "shop".', example: 'That store sells fresh fruit.' },
    { es: 'Supermercado', en: 'Supermarket', emoji: '🛒', hint: 'Se forma con "super" + "market" (mercado).', example: 'I buy groceries at the supermarket.' },
    { es: 'Oficina', en: 'Office', emoji: '🏢', hint: 'Lugar de trabajo; "home office" = oficina en casa.', example: 'She arrived at the office early.' },
    { es: 'Estadio', en: 'Stadium', emoji: '🏟️', hint: 'Recinto para deportes o conciertos.', example: 'The stadium was completely full.' },
    { es: 'Iglesia', en: 'Church', emoji: '⛪', hint: 'Empieza y termina con el sonido /tʃ/ ("ch").', example: 'The old church is on Main Street.' },
    { es: 'Hotel', en: 'Hotel', emoji: '🏨', hint: 'La sílaba fuerte va al final: ho-TEL.', example: 'Our hotel is near the beach.' },
    { es: 'Primero', en: 'First', emoji: '🥇', hint: 'Número ordinal (abreviado 1st).', example: 'This is my first trip by plane.' },
    { es: 'Segundo', en: 'Second', emoji: '🥈', hint: 'Número ordinal (2nd); también significa "segundo" de tiempo.', example: 'Take the second street on the left.' },
    { es: 'Tercero', en: 'Third', emoji: '🥉', hint: 'Número ordinal (3rd); suena la "th" suave.', example: 'Our office is on the third floor.' },
    { es: 'Cuarto', en: 'Fourth', emoji: '4️⃣', hint: 'Número ordinal (4th): cuatro ("four") + "-th".', example: 'July Fourth is a holiday in the US.' },
    { es: 'Quinto', en: 'Fifth', emoji: '5️⃣', hint: '¡Ojo! Cambia la "ve" de "five" por "f": "fifth" (5th).', example: 'This is the fifth lesson.' },
    { es: 'Sexto', en: 'Sixth', emoji: '6️⃣', hint: 'Ordinal de "six": "sixth" (6th).', example: 'He finished in sixth place.' },
    { es: 'Séptimo', en: 'Seventh', emoji: '7️⃣', hint: 'Ordinal de "seven": "seventh" (7th).', example: 'Today is the seventh of May.' },
    { es: 'Octavo', en: 'Eighth', emoji: '8️⃣', hint: 'Solo añade "-h" a "eight" (no duplica la t): "eighth".', example: 'Turn at the eighth corner.' },
    { es: 'Noveno', en: 'Ninth', emoji: '9️⃣', hint: '¡Sin la "e" de "nine"! Se escribe "ninth".', example: 'She lives on Ninth Avenue.' },
    { es: 'Décimo', en: 'Tenth', emoji: '🔟', hint: 'Ordinal de "ten": "tenth" (10th).', example: 'This is the tenth chapter.' },
    { es: 'Cerebro', en: 'Brain', emoji: '🧠', hint: 'Órgano encargado del pensamiento y la memoria.', example: 'Sleep helps your brain remember words.' },
    { es: 'Corazón', en: 'Heart', emoji: '❤️', hint: 'Pronunciado /hɑːrt/; "by heart" significa "de memoria".', example: 'Running makes your heart stronger.' },
    { es: 'Hueso', en: 'Bone', emoji: '🦴', hint: 'Vocal larga /oʊ/ gracias a la "e" final muda.', example: 'The dog is playing with a bone.' },
    { es: 'Dientes', en: 'Teeth', emoji: '🦷', hint: 'Plural irregular de "tooth" (diente).', example: 'Brush your teeth twice a day.' },
    { es: 'Lengua', en: 'Tongue', emoji: '👅', hint: 'También significa "idioma" en expresiones como "mother tongue".', example: 'Be careful not to bite your tongue.' },
    { es: 'Labios', en: 'Lips', emoji: '👄', hint: 'Singular: "lip".', example: 'She smiled with bright lips.' },
    { es: 'Pies', en: 'Feet', emoji: '🦶', hint: 'Plural irregular de "foot" (pie).', example: 'My feet are tired after walking.' },
    { es: 'Lluvioso', en: 'Rainy', emoji: '🌧️', hint: 'Adjetivo derivado de "rain" (lluvia).', example: 'Take an umbrella on a rainy day.' },
    { es: 'Nublado', en: 'Cloudy', emoji: '☁️', hint: 'Adjetivo derivado de "cloud" (nube).', example: 'The sky looks cloudy this morning.' },
    { es: 'Cálido / Caluroso', en: 'Warm', emoji: '🌤️', hint: 'Temperatura agradable o tibia, menos extrema que "hot".', example: 'I like drinking warm tea.' },
    { es: 'Otoño', en: 'Autumn', emoji: '🍂', hint: 'Sinónimo muy usado en EE. UU.: "fall".', example: 'Leaves turn orange in autumn.' },
    { es: 'Morado', en: 'Purple', emoji: '🍇', hint: 'Color entre azul y rojo.', example: 'She wore a purple jacket.' },
    { es: 'Violeta', en: 'Violet', emoji: '🌸', hint: 'Nombre de color y de flor.', example: 'The sunset turned violet.' },
    { es: 'Rosado', en: 'Pink', emoji: '🌷', hint: 'Color rosa claro o intenso.', example: 'He bought a pink shirt.' },
    { es: 'Gris', en: 'Gray', emoji: '🌫️', hint: 'Ortografía US: "gray"; UK: "grey".', example: 'Those gray clouds look heavy.' },
    { es: 'Bien / De acuerdo', en: 'Alright', emoji: '👍', hint: 'Variante cotidiana de "all right".', example: 'Everything is alright now.' },
    { es: 'Bastante', en: 'Quite', emoji: '💡', hint: '¡No confundir con "quiet" (silencioso)! Cambia la posición de la "t" y la "e".', example: 'This exercise is quite easy.' },
    { es: 'Dentro', en: 'Inside', emoji: '🏠', hint: 'Opuesto a "outside" (fuera).', example: 'Stay inside until the rain stops.' },
    { es: 'Asustado', en: 'Afraid', emoji: '😟', hint: 'Se combina con "of": "afraid of heights".', example: 'Do not be afraid to make mistakes.' },
    { es: 'Todos / Todo el mundo', en: 'Everybody', emoji: '🧑‍🤝‍🧑', hint: 'Lleva verbo en singular: "Everybody is ready".', example: 'Everybody likes good music.' },
    { es: 'Universo', en: 'Universe', emoji: '🌌', hint: 'Lleva artículo "the" al hablar del cosmos: "the universe".', example: 'Scientists study the origin of the universe.' }
  ];

  function resetCustomForm(els) {
    els.customFormTitle.textContent = 'Nueva tarjeta';
    els.customEditId.value = '';
    els.customForm.reset();
    els.btnCustomCancel.hidden = true;
  }

  function startEditCustomCard(els, card) {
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

  function renderCustomList(state, els, onDataChanged) {
    const list = state.customCards;
    els.customCount.textContent = String(list.length);
    if (els.btnPracticeCustom) els.btnPracticeCustom.hidden = list.length === 0;
    if (els.btnPracticeCustomRandom) els.btnPracticeCustomRandom.hidden = list.length === 0;
    if (els.btnLoadSample) {
      const existingEn = new Set(list.map((c) => DayOne.utils.normalizeText(c.en)));
      const hasMissingSample = SAMPLE_CUSTOM_CARDS.some((item) => !existingEn.has(DayOne.utils.normalizeText(item.en)));
      els.btnLoadSample.hidden = !hasMissingSample;
    }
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
      editBtn.addEventListener('click', () => startEditCustomCard(els, card));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger btn-sm';
      delBtn.textContent = 'Borrar';
      delBtn.addEventListener('click', () => {
        state.customCards = state.customCards.filter((c) => c.id !== card.id);
        delete state.progress[card.id];
        saveState(state);
        renderCustomList(state, els, onDataChanged);
        if (onDataChanged) onDataChanged();
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      row.appendChild(textWrap);
      row.appendChild(actions);
      els.customList.appendChild(row);
    });
  }

  function handleCustomSubmit(event, state, els, onDataChanged) {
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

    resetCustomForm(els);
    saveState(state);
    renderCustomList(state, els, onDataChanged);
    if (onDataChanged) onDataChanged();
  }

  function handleBulkImport(state, els, onDataChanged) {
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
      if (!saveState(state)) {
        showInlineMsg(els.bulkMsg, 'Espacio insuficiente en localStorage.');
        return;
      }
      renderCustomList(state, els, onDataChanged);
      if (onDataChanged) onDataChanged();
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

  function parseDelimitedRecords(text, delimiter) {
    const records = [];
    let row = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '"') {
        if (inQuotes && text[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        row.push(current);
        current = '';
      } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
        if (ch === '\r' && text[i + 1] === '\n') i += 1;
        row.push(current);
        records.push(row);
        row = [];
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.length > 0 || row.length > 0) {
      row.push(current);
      records.push(row);
    }
    return records;
  }

  function parseAnkiImport(text, order = 'es-en') {
    const cleanText = String(text || '').replace(/^\uFEFF/, '');
    const rawLines = cleanText.split(/\r?\n/);
    let forcedDelimiter = '';
    const metaCols = new Set();
    let headerLineCount = 0;

    for (const line of rawLines) {
      const trimmed = line.trim();
      if (!trimmed) {
        headerLineCount += 1;
        continue;
      }
      if (trimmed.startsWith('#')) {
        headerLineCount += 1;
        const lower = trimmed.toLowerCase();
        if (lower.startsWith('#separator:tab')) forcedDelimiter = '\t';
        else if (lower.startsWith('#separator:semicolon')) forcedDelimiter = ';';
        else if (lower.startsWith('#separator:comma')) forcedDelimiter = ',';
        const colMatch = lower.match(/^#(?:guid|notetype|deck|tags)\s+column:(\d+)/);
        if (colMatch) {
          const idx = Number(colMatch[1]) - 1;
          if (idx >= 0) metaCols.add(idx);
        }
        continue;
      }
      break;
    }

    const bodyText = rawLines.slice(headerLineCount).join('\n').trim();
    if (!bodyText) return [];
    const firstLine = bodyText.split(/\r?\n/)[0] || '';
    const delimiter = forcedDelimiter || (firstLine.includes('\t') ? '\t' : (firstLine.split(';').length > firstLine.split(',').length ? ';' : ','));

    const records = parseDelimitedRecords(bodyText, delimiter);
    const cards = [];
    const headerWords = new Set(['es', 'español', 'espanol', 'front', 'pregunta', 'spanish', 'en', 'inglés', 'ingles', 'back', 'respuesta', 'english']);

    records.forEach((rawCols, idx) => {
      const hasScriptOrIo = rawCols.some((c) => /<script|<div\s+id="io-/i.test(String(c || '')));
      if (hasScriptOrIo) return;

      const cols = rawCols
        .filter((_, colIdx) => !metaCols.has(colIdx))
        .map((cell) => stripSimpleHtml(cell));

      if (cols.length < 2) return;
      const first = cols[0];
      const second = cols[1];
      if (!first || !second) return;
      if (idx === 0 && headerWords.has(first.toLowerCase()) && headerWords.has(second.toLowerCase())) {
        return;
      }

      const es = order === 'en-es' ? second : first;
      const en = order === 'en-es' ? first : second;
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

  function handleAnkiImport(event, state, els, onDataChanged) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      showInlineMsg(els.ankiMsg, 'El archivo supera el límite permitido (2 MB).');
      els.ankiFile.value = '';
      return;
    }
    const order = els.ankiOrder ? els.ankiOrder.value : 'es-en';
    const reader = new FileReader();
    reader.onload = () => {
      const imported = parseAnkiImport(String(reader.result || ''), order);
      if (imported.length === 0) {
        showInlineMsg(els.ankiMsg, 'No se detectaron tarjetas válidas (usa columnas español, inglés).');
        els.ankiFile.value = '';
        return;
      }
      state.customCards = [...imported.reverse(), ...state.customCards];
      if (!saveState(state)) {
        showInlineMsg(els.ankiMsg, 'Espacio insuficiente en localStorage.');
        els.ankiFile.value = '';
        return;
      }
      renderCustomList(state, els, onDataChanged);
      if (onDataChanged) onDataChanged();
      showInlineMsg(els.ankiMsg, `Se importaron ${imported.length} tarjetas desde Anki.`);
      els.ankiFile.value = '';
    };
    reader.readAsText(file);
  }

  function loadSampleCustomCards(state, els, onDataChanged) {
    const existingEn = new Set((state.customCards || []).map((c) => DayOne.utils.normalizeText(c.en)));
    const fresh = [];
    SAMPLE_CUSTOM_CARDS.forEach((item, idx) => {
      const norm = DayOne.utils.normalizeText(item.en);
      if (existingEn.has(norm)) return;
      existingEn.add(norm);
      fresh.push({
        id: `sample-${Date.now()}-${idx}`,
        level: 'Mío',
        category: 'Personalizado',
        emoji: item.emoji,
        es: item.es,
        en: item.en,
        hint: item.hint,
        example: item.example
      });
    });
    if (fresh.length === 0) {
      if (els.sampleMsg) showInlineMsg(els.sampleMsg, 'Ya tienes las 60 tarjetas de ejemplo en Mis Mazos.');
      return 0;
    }
    state.customCards = [...fresh, ...(state.customCards || [])];
    if (!saveState(state)) {
      if (els.sampleMsg) showInlineMsg(els.sampleMsg, 'Espacio insuficiente en localStorage.');
      return 0;
    }
    renderCustomList(state, els, onDataChanged);
    if (onDataChanged) onDataChanged();
    if (els.sampleMsg) showInlineMsg(els.sampleMsg, `Se cargaron ${fresh.length} tarjetas de ejemplo.`);
    return fresh.length;
  }

  function escapeCsvCell(value) {
    const raw = String(value || '');
    const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    if (/[",\r\n]/.test(safe)) {
      return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
  }

  function exportAnkiCsv(state) {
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
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportBackup(state) {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dayone-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function importBackup(event, els, onImported) {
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
        const nextState = sanitizeState(parsed);
        if (!saveState(nextState)) {
          showInlineMsg(els.backupMsg, 'Espacio insuficiente en localStorage para guardar todo el respaldo.');
          return;
        }
        onImported(nextState);
        showInlineMsg(els.backupMsg, 'Respaldo importado correctamente.');
      } catch {
        showInlineMsg(els.backupMsg, 'El archivo no es un respaldo JSON válido de DayOne.');
      }
      els.importFile.value = '';
    };
    reader.readAsText(file);
  }

  DayOne.custom = {
    SAMPLE_CUSTOM_CARDS,
    resetCustomForm,
    startEditCustomCard,
    renderCustomList,
    handleCustomSubmit,
    handleBulkImport,
    stripSimpleHtml,
    parseDelimitedRecords,
    parseAnkiImport,
    handleAnkiImport,
    loadSampleCustomCards,
    escapeCsvCell,
    exportAnkiCsv,
    exportBackup,
    importBackup
  };
})();
