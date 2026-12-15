(() => {
  'use strict';

  const DayOne = (window.DayOne = window.DayOne || {});
  const { MAX_BACKUP_BYTES } = DayOne.config;
  const { showInlineMsg } = DayOne.utils;
  const { saveState, sanitizeState } = DayOne.storage;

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

  function handleAnkiImport(event, state, els, onDataChanged) {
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
    resetCustomForm,
    startEditCustomCard,
    renderCustomList,
    handleCustomSubmit,
    handleBulkImport,
    stripSimpleHtml,
    parseDelimitedRow,
    parseAnkiImport,
    handleAnkiImport,
    escapeCsvCell,
    exportAnkiCsv,
    exportBackup,
    importBackup
  };
})();
