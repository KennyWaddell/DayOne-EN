(() => {
  'use strict';

  const DayOne = (window.DayOne = window.DayOne || {});
  const { isAnswerCorrect, shuffle } = DayOne.utils;
  const { saveState } = DayOne.storage;
  const { playClipFile, clearAutoSpeak, unlockSpriteAudio } = DayOne.audio;

  let activeStory = null;
  let stepIdx = 0;
  let storyErrors = 0;
  let stepReady = false;
  let lastClipPath = '';
  let revealedLineIds = new Set();
  let hintsUsed = 0;
  let autoNextTimer = null;
  let advanceStepFn = null;
  let activeCleanup = null;

  function scheduleAutoAdvance(delayMs) {
    clearTimeout(autoNextTimer);
    autoNextTimer = setTimeout(() => {
      if (activeStory && stepReady && typeof advanceStepFn === 'function') {
        advanceStepFn();
      }
    }, delayMs);
  }

  function isStoryActive(els) {
    return Boolean(activeStory && els.storyPanel && !els.storyPanel.hidden);
  }

  function getStoryStats(state) {
    const stories = Array.isArray(window.DECK_STORIES) ? window.DECK_STORIES : [];
    const perfect = stories.filter((s) => state.storyProgress?.[s.id] === 'perfect').length;
    return { total: stories.length, perfect };
  }

  function renderStoriesGrid(state, els, onOpenStory) {
    const stories = Array.isArray(window.DECK_STORIES) ? window.DECK_STORIES : [];
    stories.forEach((story) => {
      const status = state.storyProgress?.[story.id] || '';
      const isPerfect = status === 'perfect';
      const hasErrors = status === 'withErrors';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `unit-card${isPerfect ? ' is-done' : ''}${hasErrors ? ' is-story-warn' : ''}`;

      const icon = document.createElement('div');
      icon.className = 'unit-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = story.icon || '📖';

      const body = document.createElement('div');
      body.className = 'unit-body';

      const top = document.createElement('div');
      top.className = 'unit-top';

      const num = document.createElement('span');
      num.className = 'unit-num';
      num.textContent = `Relato ${story.num} · ${story.level}`;

      const badge = document.createElement('span');
      badge.className = 'unit-due';
      if (isPerfect) {
        badge.textContent = '✓ Dominado · Repasar';
      } else if (hasErrors) {
        badge.textContent = '⚠️ Con errores · Reintentar';
      } else {
        badge.textContent = `${story.characters.join(' & ')}`;
      }

      top.appendChild(num);
      top.appendChild(badge);

      const title = document.createElement('h3');
      title.className = 'unit-title';
      title.textContent = `${story.title} (${story.esTitle})`;

      const desc = document.createElement('p');
      desc.className = 'unit-desc';
      desc.textContent = story.desc;

      const meta = document.createElement('div');
      meta.className = 'unit-meta';
      const lineCount = (story.steps || []).filter((s) => s.type === 'line').length;
      const challengeCount = (story.steps || []).filter((s) => s.type === 'question' || s.dictation || s.blank).length;
      meta.textContent = isPerfect
        ? `Completado limpio · ${lineCount} líneas · ${challengeCount} retos`
        : hasErrors
          ? 'Tuviste 2+ fallos · Pásalo con máx. 1 error'
          : `${lineCount} líneas · ${challengeCount} retos · Audio multi-voz`;

      body.appendChild(top);
      body.appendChild(title);
      body.appendChild(desc);
      body.appendChild(meta);

      btn.appendChild(icon);
      btn.appendChild(body);
      btn.addEventListener('click', () => onOpenStory(story));
      els.unitsGrid.appendChild(btn);
    });
  }

  function updateStoryHeader(els) {
    if (!activeStory) return;
    const total = activeStory.steps.length;
    const shown = Math.min(stepIdx + 1, total);
    els.storyTitle.textContent = `${activeStory.title} · ${activeStory.level}`;
    els.storyCounter.textContent = `${shown} / ${total}`;
    els.storyErrors.textContent = `Errores: ${storyErrors}`;
    els.storyErrors.classList.toggle('is-warn', storyErrors >= 2);
  }

  function buildInlineChallenge({ promptLabel, expectedEn, alts, hintText, onSolved }, els) {
    const wrap = document.createElement('div');
    wrap.className = 'story-inline-challenge';

    const hintLabel = document.createElement('p');
    hintLabel.className = 'story-challenge-label';
    hintLabel.textContent = promptLabel;
    wrap.appendChild(hintLabel);

    const row = document.createElement('div');
    row.className = 'type-row';

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'text-input';
    input.placeholder = 'Escribe en inglés lo que escuchas...';
    input.autocomplete = 'off';
    input.autocapitalize = 'off';
    input.spellcheck = false;

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'btn btn-primary';
    checkBtn.textContent = 'Comprobar';

    const hintBtn = document.createElement('button');
    hintBtn.type = 'button';
    hintBtn.className = 'btn btn-secondary btn-sm';
    hintBtn.textContent = '💡 Pista';

    const fb = document.createElement('p');
    fb.className = 'inline-msg';
    fb.hidden = true;

    let hintShown = false;
    hintBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (!hintShown) {
        hintShown = true;
        hintsUsed += 1;
      }
      fb.className = 'inline-msg';
      fb.textContent = `💡 ${hintText}`;
      fb.hidden = false;
      input.focus();
    });

    let localMisses = 0;
    const submit = () => {
      if (stepReady) return;
      const val = input.value.trim();
      if (!val) return;
      if (isAnswerCorrect(val, { en: expectedEn, alts: alts || [] })) {
        wrap.remove();
        onSolved();
        return;
      }
      localMisses += 1;
      storyErrors += 1;
      updateStoryHeader(els);
      fb.className = 'inline-msg is-story-err';
      fb.textContent = localMisses >= 2
        ? `✗ Respuesta esperada: "${expectedEn}". Escríbela para continuar.`
        : '✗ Casi — vuelve a escuchar (R) y revisa la pista.';
      fb.hidden = false;
      input.focus();
    };

    checkBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      submit();
    });
    input.addEventListener('click', (ev) => ev.stopPropagation());
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        submit();
      }
    });

    row.appendChild(input);
    row.appendChild(checkBtn);
    wrap.appendChild(row);
    wrap.appendChild(hintBtn);
    wrap.appendChild(fb);
    return { wrap, input };
  }

  function renderLineBubble(step, speakersOrder, state, els) {
    const bubble = document.createElement('div');
    const isNarrator = step.speaker === 'Narrator';
    if (!isNarrator && !speakersOrder.includes(step.speaker)) {
      speakersOrder.push(step.speaker);
    }
    const sideClass = isNarrator
      ? 'is-narrator'
      : speakersOrder.indexOf(step.speaker) % 2 === 0
        ? 'is-left'
        : 'is-right';
    bubble.className = `story-bubble ${sideClass}`;

    const head = document.createElement('div');
    head.className = 'story-bubble-head';

    const speaker = document.createElement('strong');
    speaker.className = 'story-speaker';
    speaker.textContent = isNarrator ? 'Narrador' : step.speaker;

    const clipPath = `./assets/audio/stories/${step.id}.ogg`;
    lastClipPath = clipPath;
    const audioBtn = document.createElement('button');
    audioBtn.type = 'button';
    audioBtn.className = 'btn btn-secondary btn-sm story-audio-btn';
    audioBtn.textContent = '🔊';
    audioBtn.title = 'Escuchar línea (R)';
    audioBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      playClipFile(clipPath);
    });

    head.appendChild(speaker);
    head.appendChild(audioBtn);

    const enP = document.createElement('p');
    enP.className = 'story-en';

    const esP = document.createElement('p');
    esP.className = 'story-es';
    esP.textContent = step.es;
    esP.hidden = true;

    const tapBtn = document.createElement('button');
    tapBtn.type = 'button';
    tapBtn.className = 'story-tap-btn';
    tapBtn.setAttribute('aria-expanded', 'false');
    tapBtn.textContent = 'Ver traducción';

    let unlocked = !step.dictation && !step.blank;
    const toggleTranslation = () => {
      if (!unlocked) return;
      esP.hidden = !esP.hidden;
      if (!esP.hidden) revealedLineIds.add(step.id);
      tapBtn.setAttribute('aria-expanded', esP.hidden ? 'false' : 'true');
      tapBtn.textContent = esP.hidden ? 'Ver traducción' : 'Ocultar traducción';
    };

    tapBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      toggleTranslation();
    });
    bubble.addEventListener('click', toggleTranslation);

    bubble.appendChild(head);
    bubble.appendChild(enP);

    if (step.dictation || step.blank) {
      stepReady = false;
      els.btnStoryContinue.hidden = true;
      tapBtn.hidden = true;
      enP.textContent = step.dictation
        ? '🎧 Escucha el audio y escribe la frase completa.'
        : `${step.blank.before} ______${step.blank.after || ''}`.trim();

      const { wrap, input } = buildInlineChallenge({
        promptLabel: step.dictation ? 'Reto de dictado:' : 'Completa el hueco según el audio:',
        expectedEn: step.dictation ? step.en : step.blank.answer,
        alts: step.dictation ? (step.alts || []) : (step.blank.alts || []),
        hintText: step.dictation ? (step.dictationHint || 'Escucha con calma pulsando R.') : step.blank.hint,
        onSolved: () => {
          unlocked = true;
          enP.textContent = step.en;
          tapBtn.hidden = false;
          stepReady = true;
          els.btnStoryContinue.hidden = false;
          els.btnStoryContinue.disabled = false;
          scheduleAutoAdvance(750);
        }
      }, els);
      bubble.appendChild(wrap);
      bubble.appendChild(esP);
      bubble.appendChild(tapBtn);
      els.storyFeed.appendChild(bubble);
      if (state.autoAudio) playClipFile(clipPath);
      input.focus();
      return;
    }

    enP.textContent = step.en;
    bubble.appendChild(esP);
    bubble.appendChild(tapBtn);
    els.storyFeed.appendChild(bubble);

    if (state.autoAudio) {
      playClipFile(clipPath);
    }
    stepReady = true;
    els.btnStoryContinue.hidden = false;
    els.btnStoryContinue.disabled = false;
  }

  function renderQuestionCard(step, els) {
    stepReady = false;
    els.btnStoryContinue.hidden = true;

    const box = document.createElement('div');
    box.className = 'story-question-card';

    const label = document.createElement('p');
    label.className = 'story-q-prompt';
    label.textContent = step.prompt;
    box.appendChild(label);

    const fb = document.createElement('p');
    fb.className = 'inline-msg';
    fb.hidden = true;

    const solveStep = () => {
      stepReady = true;
      fb.className = 'inline-msg is-story-ok';
      fb.textContent = `✓ ${step.explanation}`;
      fb.hidden = false;
      els.btnStoryContinue.hidden = false;
      els.btnStoryContinue.disabled = false;
      scheduleAutoAdvance(950);
    };

    if (step.kind === 'choice') {
      const optsWrap = document.createElement('div');
      optsWrap.className = 'story-q-options';
      const shuffledOpts = shuffle(
        step.options.map((text, origIdx) => ({ text, isCorrect: origIdx === step.correctIndex }))
      );
      shuffledOpts.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        const keyBadge = document.createElement('span');
        keyBadge.className = 'choice-key';
        keyBadge.textContent = String(idx + 1);
        const textSpan = document.createElement('span');
        textSpan.textContent = opt.text;
        btn.appendChild(keyBadge);
        btn.appendChild(textSpan);
        btn.addEventListener('click', () => {
          if (stepReady) return;
          if (opt.isCorrect) {
            btn.classList.add('is-correct');
            Array.from(optsWrap.children).forEach((b) => { b.disabled = true; });
            solveStep();
          } else {
            btn.classList.add('is-wrong');
            btn.disabled = true;
            storyErrors += 1;
            updateStoryHeader(els);
            fb.className = 'inline-msg is-story-err';
            fb.textContent = '✗ Esa no es. Intenta otra opción.';
            fb.hidden = false;
          }
        });
        optsWrap.appendChild(btn);
      });
      box.appendChild(optsWrap);
      box.appendChild(fb);
      els.storyFeed.appendChild(box);
      return null;
    }

    const sentence = document.createElement('p');
    sentence.className = 'story-fill-sentence';
    sentence.textContent = `${step.sentenceBefore} ${step.sentenceAfter || ''}`.trim();
    box.appendChild(sentence);

    const row = document.createElement('div');
    row.className = 'type-row';

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'text-input';
    input.placeholder = 'Escribe la palabra que falta...';
    input.autocomplete = 'off';
    input.autocapitalize = 'off';
    input.spellcheck = false;

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'btn btn-primary';
    checkBtn.textContent = 'Comprobar';

    const hintBtn = document.createElement('button');
    hintBtn.type = 'button';
    hintBtn.className = 'btn btn-secondary btn-sm';
    hintBtn.textContent = '💡 Pista';
    let hintShown = false;
    hintBtn.addEventListener('click', () => {
      if (!hintShown) {
        hintShown = true;
        hintsUsed += 1;
      }
      fb.className = 'inline-msg';
      fb.textContent = `💡 ${step.hint}`;
      fb.hidden = false;
      input.focus();
    });

    let localMisses = 0;
    const submitFill = () => {
      if (stepReady) return;
      const val = input.value.trim();
      if (!val) return;
      const ok = isAnswerCorrect(val, { en: step.answer, alts: step.alts || [] });
      if (ok) {
        input.disabled = true;
        checkBtn.disabled = true;
        hintBtn.disabled = true;
        sentence.textContent = `${step.sentenceBefore.replace('____', step.answer)} ${step.sentenceAfter || ''}`.trim();
        solveStep();
      } else {
        localMisses += 1;
        storyErrors += 1;
        updateStoryHeader(els);
        fb.className = 'inline-msg is-story-err';
        if (localMisses >= 2) {
          fb.textContent = `✗ Respuesta esperada: "${step.answer}". Escríbela para continuar.`;
        } else {
          fb.textContent = '✗ Casi — revisa la pista e inténtalo otra vez.';
        }
        fb.hidden = false;
        input.focus();
      }
    };

    checkBtn.addEventListener('click', submitFill);
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        submitFill();
      }
    });

    row.appendChild(input);
    row.appendChild(checkBtn);
    box.appendChild(row);
    box.appendChild(hintBtn);
    box.appendChild(fb);
    els.storyFeed.appendChild(box);
    input.focus();
    return null;
  }

  function finishStory(state, els, onFinish) {
    clearAutoSpeak();
    els.btnStoryContinue.hidden = true;
    const passedClean = storyErrors < 2;
    const prev = state.storyProgress?.[activeStory.id];
    let earnedXp = 0;

    if (passedClean) {
      state.storyProgress[activeStory.id] = 'perfect';
      const baseXp = prev === 'perfect' ? 20 : 35;
      const penalty = (revealedLineIds.size * 4) + (hintsUsed * 3);
      earnedXp = Math.max(10, baseXp - penalty);
      state.score += earnedXp;
    } else if (prev !== 'perfect') {
      state.storyProgress[activeStory.id] = 'withErrors';
    }
    saveState(state);
    if (typeof onFinish === 'function') onFinish(passedClean);

    els.storyResult.hidden = false;
    els.storyResultTitle.textContent = passedClean
      ? (storyErrors === 0 ? `🎉 ¡Relato dominado! (+${earnedXp} ⭐)` : `🎉 ¡Relato completado! (+${earnedXp} ⭐)`)
      : `⚠️ Completado con errores (${storyErrors} fallos)`;
    const penaltyDetail = (revealedLineIds.size > 0 || hintsUsed > 0)
      ? ` (ayudas usadas: ${revealedLineIds.size} trad. / ${hintsUsed} pistas)`
      : ' (sin ayudas extra)';
    els.storyResultDesc.textContent = passedClean
      ? `Terminaste "${activeStory.title}" con ${storyErrors === 0 ? '0 errores' : '1 error'}${penaltyDetail}. Puedes repetirlo cuando quieras para repasar.`
      : 'Al tener 2 o más errores, este relato queda marcado como pendiente de perfeccionar. Repítelo para pasarlo con máximo 1 error.';
    els.storyResult.className = `card story-result ${passedClean ? 'is-pass' : 'is-warn'}`;
  }

  function openStory(story, state, els, onFinish) {
    clearAutoSpeak();
    clearTimeout(autoNextTimer);
    unlockSpriteAudio();
    activeStory = story;
    stepIdx = 0;
    storyErrors = 0;
    stepReady = false;
    lastClipPath = '';
    revealedLineIds = new Set();
    hintsUsed = 0;
    advanceStepFn = null;
    if (activeCleanup) activeCleanup();

    const speakersOrder = [];
    els.roadmapPanel.hidden = true;
    els.lessonPanel.hidden = true;
    els.storyPanel.hidden = false;
    els.storyFeed.textContent = '';
    els.storyResult.hidden = true;

    const showCurrentStep = () => {
      if (!activeStory) return;
      if (stepIdx >= activeStory.steps.length) {
        finishStory(state, els, onFinish);
        return;
      }
      updateStoryHeader(els);
      const step = activeStory.steps[stepIdx];
      if (step.type === 'line') {
        renderLineBubble(step, speakersOrder, state, els);
      } else {
        renderQuestionCard(step, els);
      }
      if (els.storyFeed.lastElementChild && typeof els.storyFeed.lastElementChild.scrollIntoView === 'function') {
        els.storyFeed.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    };

    const onContinue = () => {
      clearTimeout(autoNextTimer);
      if (!activeStory || !stepReady) return;
      stepIdx += 1;
      showCurrentStep();
    };
    advanceStepFn = onContinue;

    const onRestart = () => {
      if (activeStory) openStory(activeStory, state, els, onFinish);
    };

    els.btnStoryContinue.onclick = onContinue;
    els.btnStoryRestart.onclick = onRestart;
    els.btnStoryResultRepeat.onclick = onRestart;

    activeCleanup = () => {
      els.btnStoryContinue.onclick = null;
      els.btnStoryRestart.onclick = null;
      els.btnStoryResultRepeat.onclick = null;
    };

    showCurrentStep();
  }

  function closeStory(els) {
    clearAutoSpeak();
    clearTimeout(autoNextTimer);
    activeStory = null;
    stepReady = false;
    lastClipPath = '';
    advanceStepFn = null;
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }
    if (els.storyPanel) els.storyPanel.hidden = true;
  }

  function handleStoryKey(ev, els) {
    if (!isStoryActive(els)) return false;
    const tag = ev.target?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if ((!isTyping || ev.altKey) && (ev.key === 'r' || ev.key === 'R') && lastClipPath) {
      ev.preventDefault();
      playClipFile(lastClipPath);
      return true;
    }

    if (!isTyping && ['1', '2', '3', '4'].includes(ev.key)) {
      const lastCard = els.storyFeed?.lastElementChild;
      if (lastCard && lastCard.classList?.contains('story-question-card')) {
        const btns = lastCard.querySelectorAll('.choice-btn');
        const btn = btns[Number(ev.key) - 1];
        if (btn && !btn.disabled) {
          ev.preventDefault();
          btn.click();
          return true;
        }
      }
    }

    if (ev.key === 'Enter' && !isTyping && tag !== 'BUTTON') {
      if (!els.btnStoryContinue.hidden && !els.btnStoryContinue.disabled) {
        ev.preventDefault();
        els.btnStoryContinue.click();
        return true;
      }
    }
    return false;
  }

  DayOne.stories = {
    getStoryStats,
    renderStoriesGrid,
    openStory,
    closeStory,
    isStoryActive,
    handleStoryKey
  };
})();
