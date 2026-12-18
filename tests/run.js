#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function rel(p) {
  return path.join(ROOT, p);
}

function makeEl(id = '', tag = 'div', dataset = {}) {
  const listeners = {};
  const cls = new Set();
  const children = [];
  let textVal = '';
  return {
    id,
    tagName: tag.toUpperCase(),
    dataset,
    hidden: false,
    disabled: false,
    value: '',
    src: '',
    alt: '',
    decoding: '',
    className: '',
    onclick: null,
    style: {},
    children,
    get lastElementChild() { return children[children.length - 1] || null; },
    get textContent() { return textVal; },
    set textContent(v) {
      textVal = String(v);
      if (v === '') children.length = 0;
    },
    classList: {
      add: (...c) => c.forEach((x) => cls.add(x)),
      remove: (...c) => c.forEach((x) => cls.delete(x)),
      toggle: (c, f) => (f === undefined ? (cls.has(c) ? cls.delete(c) : cls.add(c)) : (f ? cls.add(c) : cls.delete(c))),
      contains: (c) => cls.has(c)
    },
    setAttribute() {},
    getAttribute() { return ''; },
    appendChild(ch) {
      if (ch.parentElement && Array.isArray(ch.parentElement.children)) {
        const idx = ch.parentElement.children.indexOf(ch);
        if (idx !== -1) ch.parentElement.children.splice(idx, 1);
      }
      ch.parentElement = this;
      children.push(ch);
      return ch;
    },
    remove() {
      if (this.parentElement && Array.isArray(this.parentElement.children)) {
        const idx = this.parentElement.children.indexOf(this);
        if (idx !== -1) this.parentElement.children.splice(idx, 1);
      }
    },
    focus() {},
    reset() {},
    querySelectorAll(sel) {
      if (sel && sel.startsWith('.')) {
        const clsName = sel.slice(1);
        return children.filter((c) => c.className && c.className.split(/\s+/).includes(clsName));
      }
      return children;
    },
    addEventListener(ev, fn) { (listeners[ev] ||= []).push(fn); },
    click() {
      const ev = { preventDefault() {}, stopPropagation() {} };
      (listeners.click || []).forEach((fn) => fn(ev));
      if (typeof this.onclick === 'function') this.onclick(ev);
    },
    trigger(ev, e = {}) { (listeners[ev] || []).forEach((fn) => fn({ preventDefault() {}, ...e })); }
  };
}

class MockAudio {
  constructor() {
    this.readyState = 0;
    this.volume = 1;
    this.playbackRate = 1;
    this.preservesPitch = true;
    this.currentTime = 0;
    this.preload = 'auto';
    MockAudio.instances.push(this);
  }
  addEventListener() {}
  load() {}
  pause() {}
  play() { return Promise.resolve(); }
}
MockAudio.instances = [];

function runSyntaxChecks() {
  const jsFiles = [
    'app.js',
    'sw.js',
    ...fs.readdirSync(rel('js')).filter((f) => f.endsWith('.js')).map((f) => `js/${f}`),
    ...fs.readdirSync(rel('data')).filter((f) => f.endsWith('.js')).map((f) => `data/${f}`)
  ];
  for (const file of jsFiles) {
    execFileSync(process.execPath, ['--check', rel(file)], { stdio: 'pipe' });
  }
  return jsFiles.length;
}

function runDatasetAndAssetChecks() {
  const win = {};
  for (const f of ['data/a1.js', 'data/a2.js', 'data/dev.js', 'data/audio_map.js', 'data/stories.js']) {
    vm.runInNewContext(fs.readFileSync(rel(f), 'utf8'), { window: win });
  }

  const all = [...(win.DECK_A1 || []), ...(win.DECK_A2 || []), ...(win.DECK_DEV || [])];
  assert(all.length >= 400, `Expected at least 400 official cards, got ${all.length}`);

  const ids = new Set();
  for (const card of all) {
    assert(card.id && typeof card.id === 'string', 'Card missing id');
    assert(!ids.has(card.id), `Duplicate card id: ${card.id}`);
    ids.add(card.id);
    for (const field of ['level', 'category', 'es', 'en', 'hint', 'example']) {
      assert(typeof card[field] === 'string' && card[field].trim().length > 0, `Card ${card.id} missing ${field}`);
    }
    const span = win.AUDIO_MAP[card.id];
    const isSprite = Array.isArray(span) && span.length === 2 && span[1] > 0.1;
    const isClipFile = typeof span === 'string' && span.startsWith('./assets/audio/clips/') && fs.existsSync(rel(span.slice(2)));
    assert(isSprite || isClipFile, `Invalid AUDIO_MAP entry for ${card.id}`);
  }
  assert.strictEqual(Object.keys(win.AUDIO_MAP).length, all.length, 'AUDIO_MAP count must match official cards');

  const sceneFiles = fs.readdirSync(rel('assets/scenes')).filter((f) => f.endsWith('.svg')).map((f) => f.replace(/\.svg$/, ''));
  assert.strictEqual(sceneFiles.length, 40, 'Expected 40 scene SVGs');
  for (const sf of sceneFiles) {
    const svg = fs.readFileSync(rel(`assets/scenes/${sf}.svg`), 'utf8');
    assert(!svg.includes('var('), `Unresolved CSS var() in assets/scenes/${sf}.svg`);
  }

  const html = fs.readFileSync(rel('index.html'), 'utf8');
  const scriptPaths = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  for (const sp of scriptPaths) {
    assert(fs.existsSync(rel(sp)), `Missing script referenced in index.html: ${sp}`);
  }

  const htmlIdList = [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  const htmlIds = new Set();
  for (const idAttr of htmlIdList) {
    assert(!htmlIds.has(idAttr), `Duplicate HTML id in index.html: #${idAttr}`);
    htmlIds.add(idAttr);
  }
  for (const codePath of ['app.js', ...fs.readdirSync(rel('js')).map((f) => `js/${f}`)]) {
    const src = fs.readFileSync(rel(codePath), 'utf8');
    for (const m of src.matchAll(/\$\('([^']+)'\)/g)) {
      assert(htmlIds.has(m[1]), `${codePath} references missing HTML id #${m[1]}`);
    }
  }

  const swCode = fs.readFileSync(rel('sw.js'), 'utf8');
  const swAssets = new Set([...swCode.matchAll(/'(\.\/[^']+)'/g)].map((m) => m[1]));
  assert(Array.isArray(win.DECK_STORIES) && win.DECK_STORIES.length === 4, 'Expected 4 stories in DECK_STORIES');
  for (const st of win.DECK_STORIES) {
    const lineCount = (st.steps || []).filter((s) => s.type === 'line').length;
    const challengeCount = (st.steps || []).filter((s) => s.type === 'question' || s.dictation || s.blank).length;
    assert.strictEqual(lineCount, 18, `Story ${st.id} must have 18 dialogue lines`);
    assert.strictEqual(challengeCount, 12, `Story ${st.id} must have 12 interactive challenges`);
    for (const step of st.steps) {
      if (step.type === 'question') {
        assert.strictEqual(step.options.length, 4, `Story ${st.id} question must have 4 options`);
      }
      if (step.type === 'line') {
        const clipRel = `assets/audio/stories/${step.id}.ogg`;
        assert(fs.existsSync(rel(clipRel)), `Missing story audio clip: ${clipRel}`);
        assert(swAssets.has(`./${clipRel}`), `sw.js missing story clip ./${clipRel}`);
      }
    }
  }
  for (const asset of swAssets) {
    if (asset === './') continue;
    assert(fs.existsSync(rel(asset.slice(2))), `Missing sw.js cached asset: ${asset}`);
  }
  for (const sf of sceneFiles) {
    assert(swAssets.has(`./assets/scenes/${sf}.svg`), `sw.js missing scene ./assets/scenes/${sf}.svg`);
  }
  for (const jsFile of fs.readdirSync(rel('js')).filter((f) => f.endsWith('.js'))) {
    assert(swAssets.has(`./js/${jsFile}`), `sw.js missing module ./js/${jsFile}`);
  }

  const manifest = JSON.parse(fs.readFileSync(rel('manifest.json'), 'utf8'));
  assert(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'manifest.json must declare icons');
  for (const ic of manifest.icons) {
    assert(fs.existsSync(rel(ic.src.replace(/^\.\//, ''))), `Missing manifest icon: ${ic.src}`);
  }

  return { win, all, sceneFiles };
}

function createAppVm(winData) {
  const html = fs.readFileSync(rel('index.html'), 'utf8');
  const elements = new Map();
  for (const m of html.matchAll(/id="([^"]+)"/g)) {
    elements.set(m[1], makeEl(m[1]));
  }
  const levelPills = ['a1', 'a2', 'dev', 'stories', 'custom', 'sounds'].map((l) => makeEl('', 'button', { level: l }));
  const modePills = ['choice', 'blocks', 'type', 'dictation', 'match', 'auto'].map((m) => makeEl('', 'button', { mode: m }));
  const tabBtns = ['study', 'custom', 'guide', 'backup'].map((v) => makeEl('', 'button', { view: v }));
  const storage = {};
  const docListeners = {};
  let domLoadedCb = null;

  let seed = 1337;
  const seededRandom = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const ctx = {
    Math: Object.assign(Object.create(Math), { random: seededRandom }),
    window: {
      DECK_A1: winData.DECK_A1,
      DECK_A2: winData.DECK_A2,
      DECK_DEV: winData.DECK_DEV,
      DECK_STORIES: winData.DECK_STORIES,
      AUDIO_MAP: winData.AUDIO_MAP,
      location: { protocol: 'file:' },
      addEventListener() {}
    },
    document: {
      body: makeEl('body', 'body'),
      documentElement: { setAttribute() {} },
      getElementById: (id) => elements.get(id) || makeEl(id),
      createElement: (tag) => makeEl('', tag),
      querySelectorAll: (sel) => (
        sel === '.level-pill' ? levelPills
          : sel === '.mode-pill' ? modePills
            : sel === '.tab-btn' ? tabBtns
              : []
      ),
      addEventListener(ev, fn) {
        if (ev === 'DOMContentLoaded') domLoadedCb = fn;
        (docListeners[ev] ||= []).push(fn);
      },
      trigger(ev, e = {}) { (docListeners[ev] || []).forEach((fn) => fn({ preventDefault() {}, ...e })); },
      activeElement: null
    },
    localStorage: {
      getItem: (k) => (k in storage ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); }
    },
    Audio: MockAudio,
    navigator: {},
    WeakMap, Set, Map, Date, Math, Array, Object, JSON, Number, String, Boolean, Error,
    setTimeout, clearTimeout,
    URL: { createObjectURL: () => '', revokeObjectURL() {} },
    Blob: class {}
  };
  ctx.window.document = ctx.document;

  const scripts = [
    'js/config.js',
    'js/storage.js',
    'js/audio.js',
    'js/share.js',
    'js/custom.js',
    'js/stories.js',
    'js/guide.js',
    'app.js'
  ];
  for (const s of scripts) {
    vm.runInNewContext(fs.readFileSync(rel(s), 'utf8'), ctx);
  }
  domLoadedCb();
  return { ctx, elements, levelPills, modePills, storage };
}

async function runUnitAndFlowTests(winData, allCards, sceneFiles) {
  const { ctx, elements, levelPills, modePills, storage } = createAppVm(winData);
  const { DayOne } = ctx.window;

  // 1. Category & Scene coverage
  const cats = new Set(allCards.map((c) => c.category));
  for (const c of cats) {
    assert(DayOne.config.CATEGORY_TO_SCENE[c], `Category unmapped in CATEGORY_TO_SCENE: ${c}`);
  }
  const mappedScenes = new Set([
    ...Object.values(DayOne.config.EMOJI_TO_SCENE),
    ...Object.values(DayOne.config.CATEGORY_TO_SCENE)
  ]);
  for (const sf of sceneFiles) {
    assert(mappedScenes.has(sf), `Scene SVG unused in maps: ${sf}`);
  }

  // 2. Normalization & answer matching
  assert.strictEqual(DayOne.utils.normalizeText("Don't worry!"), 'do not worry');
  assert.strictEqual(DayOne.utils.normalizeSpanishText('¡Buenos días, José!'), 'buenos dias jose');
  assert.strictEqual(
    DayOne.utils.isAnswerCorrect("I'm sorry.", { en: 'I am sorry', alts: ['sorry'] }, false),
    true
  );
  assert.strictEqual(
    DayOne.utils.isAnswerCorrect('Como estas', { es: '¿Cómo estás?' }, true),
    true
  );
  assert.strictEqual(
    DayOne.utils.isAnswerCorrect('Disculpa', { es: 'Disculpa / Con permiso' }, true),
    true
  );
  assert.strictEqual(
    DayOne.utils.isAnswerCorrect('Con permiso', { es: 'Disculpa / Con permiso' }, true),
    true
  );
  assert.strictEqual(
    DayOne.utils.isAnswerCorrect('Buenas noches', { es: 'Buenas noches (al despedirse)' }, true),
    true
  );
  assert.strictEqual(DayOne.utils.getPrimarySpanishPhrase('Perdone / Disculpe (formal)'), 'Perdone');
  const afterYou = winData.DECK_A1.find((c) => c.id === 'a1-183');
  assert.strictEqual(DayOne.utils.isAnswerCorrect('Después de ti', afterYou, true), true);

  // 3. SM-2 cap (31d) & mature lapse
  const s = DayOne.storage.defaultState();
  DayOne.storage.updateSm2(s, 't1', true, 'normal');
  assert.strictEqual(s.progress.t1.interval, 1);
  DayOne.storage.updateSm2(s, 't1', true, 'normal');
  assert.strictEqual(s.progress.t1.interval, 3);
  for (let i = 0; i < 6; i++) DayOne.storage.updateSm2(s, 't1', true, 'strong');
  assert.strictEqual(s.progress.t1.interval, 31, 'Interval must cap at 31 days');
  DayOne.storage.updateSm2(s, 't1', false);
  assert.strictEqual(s.progress.t1.interval, 1, 'Mature card lapses to 1 day');
  assert.strictEqual(s.progress.t1.lapses, 1, 'Lapse counter increments');

  // 4. Prototype pollution guard in sanitizeState
  const raw = JSON.parse('{"score":42,"progress":{"__proto__":{"nextReview":1},"a1-001":{"interval":999,"easeFactor":5,"repetitions":2,"nextReview":100}}}');
  const clean = DayOne.storage.sanitizeState(raw);
  assert.strictEqual(clean.score, 42);
  assert.strictEqual(Object.prototype.hasOwnProperty.call(clean.progress, '__proto__'), false);
  assert.strictEqual(clean.progress['a1-001'].interval, 31);
  assert.strictEqual(clean.progress['a1-001'].easeFactor, 3.0);

  // 5. Anki parser (metadata columns, multiline quotes, en-es order, IO filter) & CSV formula defense
  const anki = DayOne.custom.parseAnkiImport('#separator:tab\nes\ten\thint\nHola\tHello\t<b>Saludo</b>\n');
  assert.strictEqual(anki.length, 1);
  assert.strictEqual(anki[0].es, 'Hola');
  assert.strictEqual(anki[0].hint, 'Saludo');
  const ankiMeta = DayOne.custom.parseAnkiImport('#separator:tab\n#guid column:1\n#notetype column:2\n#deck column:3\n#tags column:6\nabc1\tBasic\tDeck\tHola\tHello\t\n');
  assert.strictEqual(ankiMeta.length, 1);
  assert.strictEqual(ankiMeta[0].es, 'Hola');
  assert.strictEqual(ankiMeta[0].en, 'Hello');
  const ankiEnEs = DayOne.custom.parseAnkiImport('#separator:tab\n"Zero\n\n"\tCero\n<div id="io-wrapper"><script>x</script></div>\t<img>\n', 'en-es');
  assert.strictEqual(ankiEnEs.length, 1);
  assert.strictEqual(ankiEnEs[0].es, 'Cero');
  assert.strictEqual(ankiEnEs[0].en, 'Zero');
  assert.strictEqual(DayOne.custom.escapeCsvCell('=CMD()'), "'=CMD()");

  // 6. End-to-end UI flow: scenes, Ya me la sé, Difíciles & achievements safety
  assert.strictEqual(elements.get('btn-global-challenge').textContent, `🔥 Desafío Global (${allCards.length})`);
  assert.strictEqual(elements.get('btn-hard-review').textContent, '🎯 Difíciles (0)');
  assert.strictEqual(elements.get('btn-hard-review').disabled, true);

  modePills.find((p) => p.dataset.mode === 'type').click();
  elements.get('btn-random-mix').click();
  const cardWrap = elements.get('card-emoji').children[0];
  assert(cardWrap && cardWrap.className === 'prompt-scene-wrap', 'Study card should render unDraw scene');

  elements.get('hud-achievements-btn').click();
  const achIcon = elements.get('achievements-grid').children[0].children[0];
  assert(!achIcon.children.some((c) => c.className === 'prompt-scene-wrap'), 'Achievements must not embed prompt-scene-wrap');

  elements.get('btn-home').click();
  elements.get('btn-random-mix').click();
  const startScore = Number(elements.get('hud-score').textContent);
  elements.get('btn-known').click();
  assert.strictEqual(Number(elements.get('hud-score').textContent), startScore + 5);
  assert.strictEqual(elements.get('toast-banner').hidden, false);

  const saved = JSON.parse(storage.dayone_state_v1);
  const knownId = Object.keys(saved.progress)[0];
  assert.strictEqual(saved.progress[knownId].interval, 31);
  assert.strictEqual(saved.progress[knownId].lapses, 0);

  // Choice mode ES->EN, EN->ES & Mix
  assert.strictEqual(DayOne.storage.sanitizeState({ direction: 'mix' }).direction, 'mix');
  modePills.find((p) => p.dataset.mode === 'choice').click();
  assert.strictEqual(elements.get('choice-grid').children.length, 4, 'Choice renders 4 options');
  elements.get('btn-direction').click();
  assert.strictEqual(elements.get('btn-direction').textContent, '⇄ EN→ES');
  assert.strictEqual(elements.get('choice-grid').children.length, 4, 'Reverse choice renders 4 options');
  elements.get('btn-direction').click();
  assert.strictEqual(elements.get('btn-direction').textContent, '⇄ Mix');
  assert.strictEqual(elements.get('choice-grid').children.length, 4, 'Mix choice renders 4 options');
  elements.get('btn-direction').click();
  assert.strictEqual(elements.get('btn-direction').textContent, '⇄ ES→EN');

  // Blocks mode EN->ES renders clean chips without '/' or '()' + supports Backspace & Enter
  elements.get('btn-direction').click(); // -> EN->ES
  modePills.find((p) => p.dataset.mode === 'blocks').click();
  const bankChips = elements.get('blocks-bank').children;
  assert(bankChips.length >= 2, 'Blocks renders word chips');
  assert(!bankChips.some((c) => c.textContent === '/' || c.textContent.includes('(')), 'Blocks must not include / or () tokens');
  bankChips[0].click();
  assert.strictEqual(elements.get('blocks-answer').children.length, 1);
  ctx.document.trigger('keydown', { key: 'Backspace' });
  assert.strictEqual(elements.get('blocks-answer').children.length, 0, 'Backspace removes last block');
  bankChips[0].click();
  ctx.document.trigger('keydown', { key: 'Enter' });
  assert.strictEqual(elements.get('feedback-box').hidden, false, 'Enter submits blocks answer');
  ctx.document.trigger('keydown', { key: 'Enter' });
  assert.strictEqual(elements.get('feedback-box').hidden, true, 'Second Enter advances to next card');
  elements.get('btn-direction').click(); // -> Mix
  elements.get('btn-direction').click(); // -> ES->EN

  // Match mode: 6 pairs, strict derangement (no pair aligned), blocks re-clicking failed pair
  modePills.find((p) => p.dataset.mode === 'match').click();
  const [lCol, rCol] = elements.get('match-grid').children;
  assert.strictEqual(lCol.children.length, 6, 'Match renders 6 left pairs');
  assert.strictEqual(rCol.children.length, 6, 'Match renders 6 right pairs');
  for (let i = 0; i < 6; i++) {
    assert.notStrictEqual(lCol.children[i].dataset.cardId, rCol.children[i].dataset.cardId, `Row ${i} must not align`);
  }
  const wrongRight = rCol.children.find((rb) => rb.dataset.cardId !== lCol.children[0].dataset.cardId);
  lCol.children[0].click();
  wrongRight.click();
  assert.strictEqual(elements.get('card-attempts').textContent, 'Errores: 1');
  lCol.children[0].click();
  assert.strictEqual(wrongRight.classList.contains('is-pair-blocked'), true, 'Failed pair is blocked when re-selecting');
  wrongRight.click();
  assert.strictEqual(elements.get('card-attempts').textContent, 'Errores: 1', 'Blocked pair cannot be clicked again');
  lCol.children[0].click(); // deselect
  for (const lb of lCol.children) {
    const rb = rCol.children.find((x) => x.dataset.cardId === lb.dataset.cardId);
    lb.click();
    rb.click();
  }
  assert.strictEqual(elements.get('feedback-title').textContent, 'Incorrecto — 1 fallo al emparejar');

  // Type mode wrong -> Difíciles (3) -> Ver respuesta (2-step) -> Conquer all
  modePills.find((p) => p.dataset.mode === 'type').click();
  elements.get('type-input').value = 'completely wrong';
  elements.get('mode-type').trigger('submit');
  // 4th failure on same card triggers Leech warning in tutor
  for (let i = 0; i < 3; i++) {
    elements.get('btn-retry').click();
    elements.get('type-input').value = 'completely wrong';
    elements.get('mode-type').trigger('submit');
  }
  assert(
    elements.get('tutor-suggestion').textContent.includes('Tarjeta rebelde (4+ fallos)'),
    '4+ failures show Leech suggestion in tutor'
  );
  elements.get('btn-back-roadmap').click();
  assert.strictEqual(elements.get('btn-hard-review').textContent, '🎯 Difíciles (3)');
  assert.strictEqual(elements.get('btn-hard-review').disabled, false);

  elements.get('btn-hard-review').click();
  assert.strictEqual(elements.get('lesson-title').textContent, 'Repaso de difíciles (3)');
  // 2-step Ver respuesta confirm
  elements.get('btn-reveal').click();
  assert.strictEqual(elements.get('btn-reveal').textContent, '¿Seguro? Pulsa otra vez');
  elements.get('btn-reveal').click();
  assert.strictEqual(elements.get('feedback-title').textContent, 'Respuesta revelada');
  assert.strictEqual(elements.get('tutor-box').hidden, false);
  elements.get('btn-next').click();
  elements.get('btn-known').click();
  elements.get('btn-known').click();
  elements.get('btn-known').click();
  assert.strictEqual(elements.get('empty-title').textContent, '¡Difíciles superadas!');
  assert.strictEqual(elements.get('empty-visual').children[0].children[0].src, './assets/scenes/winners.svg');

  // Negative checks: corrupted JSON sanitize fallback & custom card progress cleanup
  assert.deepStrictEqual(DayOne.storage.sanitizeState(null), DayOne.storage.defaultState());
  elements.get('custom-es').value = 'Prueba limpia';
  elements.get('custom-en').value = 'Clean test';
  elements.get('custom-form').trigger('submit');
  const withCustom = JSON.parse(storage.dayone_state_v1);
  assert.strictEqual(withCustom.customCards.length, 1);
  const custId = withCustom.customCards[0].id;
  withCustom.progress[custId] = { interval: 1, easeFactor: 2.5, repetitions: 1, lapses: 0, nextReview: Date.now() };
  storage.dayone_state_v1 = JSON.stringify(withCustom);
  // Reload fresh VM to verify Clear All purges custom progress
  const vm2 = createAppVm(winData);
  vm2.elements.get('btn-custom-clear-all').click();
  vm2.elements.get('btn-custom-clear-all').click();
  const afterClear = JSON.parse(vm2.storage.dayone_state_v1);
  assert.strictEqual(afterClear.customCards.length, 0);
  assert.strictEqual(afterClear.progress[custId], undefined);

  // Sample deck loader (60 INGLÉS BÁSICO phrases, idempotent) + direct practice button
  assert.strictEqual(vm2.elements.get('btn-practice-custom').hidden, true, 'Practice custom button hidden when empty');
  assert.strictEqual(vm2.elements.get('btn-load-sample').hidden, false, 'Load sample button visible when empty');
  vm2.elements.get('btn-load-sample').click();
  const afterSample1 = JSON.parse(vm2.storage.dayone_state_v1);
  assert.strictEqual(afterSample1.customCards.length, 60, 'Sample loader adds 60 cards');
  assert.strictEqual(vm2.elements.get('btn-practice-custom').hidden, false, 'Practice custom button visible after loading cards');
  assert.strictEqual(vm2.elements.get('btn-practice-custom-random').hidden, false, 'Practice custom random button visible after loading cards');
  assert.strictEqual(vm2.elements.get('btn-load-sample').hidden, true, 'Load sample button hides once all 60 cards are loaded');
  vm2.elements.get('btn-load-sample').click();
  const afterSample2 = JSON.parse(vm2.storage.dayone_state_v1);
  assert.strictEqual(afterSample2.customCards.length, 60, 'Sample loader avoids duplicates');
  const achAfterSample = DayOne.storage.getAchievements(afterSample2).find((a) => a.id === 'author5');
  assert(achAfterSample && achAfterSample.unlocked === false, 'Sample cards alone must not unlock Autor Propio');
  vm2.elements.get('btn-practice-custom-random').click();
  assert.strictEqual(vm2.elements.get('lesson-panel').hidden, false, 'Practice custom random opens lesson panel');
  assert.strictEqual(vm2.elements.get('lesson-title').textContent, 'Repaso aleatorio (CUSTOM)');
  vm2.elements.get('btn-practice-custom').click();
  assert.strictEqual(vm2.elements.get('lesson-panel').hidden, false, 'Practice custom button opens lesson panel');
  assert.strictEqual(vm2.elements.get('lesson-title').textContent, 'Unidad 1 · Mis Tarjetas');

  // Individual OGG clip audio + alternating normal/slow (1.0x / 0.78x) replay check
  const clipCard = winData.DECK_A1.find((c) => c.id === 'a1-191');
  assert(clipCard && DayOne.audio.hasCardAudio(clipCard), 'Individual .ogg clip should report hasCardAudio() === true');
  MockAudio.instances.length = 0;
  DayOne.audio.clearAutoSpeak();
  DayOne.audio.speakCard(clipCard);
  await Promise.resolve();
  assert.strictEqual(MockAudio.instances[0].playbackRate, 1, '1st play uses 1.0x speed');
  DayOne.audio.speakCard(clipCard);
  await Promise.resolve();
  assert.strictEqual(MockAudio.instances[0].playbackRate, 0.70, '2nd play uses 0.70x slow speed');
  DayOne.audio.speakCard(clipCard);
  await Promise.resolve();
  assert.strictEqual(MockAudio.instances[0].playbackRate, 1, '3rd play returns to 1.0x speed');
  DayOne.audio.clearAutoSpeak();
  DayOne.audio.speakCard(clipCard);
  await Promise.resolve();
  assert.strictEqual(MockAudio.instances[0].playbackRate, 1, 'Speed resets to 1.0x after card switch');
  DayOne.audio.clearAutoSpeak();

  // PNG canvas generation test (mock 2d context)
  const origCreateEl = ctx.document.createElement;
  let pngDownloaded = false;
  let lastCanvas = null;
  ctx.document.createElement = (tag) => {
    if (tag === 'canvas') {
      lastCanvas = {
        width: 0,
        height: 0,
        getContext: () => ({
          scale() {}, fillRect() {}, stroke() {}, fill() {}, fillText() {},
          beginPath() {}, moveTo() {}, arcTo() {}, closePath() {},
          createLinearGradient: () => ({ addColorStop() {} })
        }),
        toDataURL: () => 'data:image/png;base64,ok'
      };
      return lastCanvas;
    }
    const el = origCreateEl(tag);
    if (tag === 'a') {
      el.click = () => { if (el.download && el.href.startsWith('data:image/png')) pngDownloaded = true; };
    }
    return el;
  };
  const pngState = DayOne.storage.defaultState();
  for (let i = 0; i < 15; i++) pngState.progress[`a1-00${i + 1}`] = { interval: 1, easeFactor: 2.5, repetitions: 2, nextReview: Date.now() };
  DayOne.share.downloadAchievementPng(pngState, null);
  assert.strictEqual(pngDownloaded, true, 'UHD PNG generator should emit downloadable data URL');
  assert.strictEqual(lastCanvas.width, 3840);
  assert.strictEqual(lastCanvas.height, 2016);
  ctx.document.createElement = origCreateEl;

  // SpeechRecognition mic practice (unsupported hidden, supported mismatch vs match)
  assert.strictEqual(elements.get('btn-mic').hidden, true, 'Mic button hidden when SpeechRecognition unsupported');
  const winMic = { ...winData };
  const vmMic = createAppVm(winMic);
  vmMic.ctx.window.SpeechRecognition = class {
    start() {
      if (this.onresult) {
        this.onresult({ results: [[{ transcript: 'wrong words' }]] });
      }
    }
    stop() {}
  };
  vmMic.modePills.find((p) => p.dataset.mode === 'type').click();
  vmMic.elements.get('btn-random-mix').click();
  assert.strictEqual(vmMic.elements.get('btn-mic').hidden, false, 'Mic button visible when SpeechRecognition supported');
  vmMic.elements.get('btn-mic').click();
  assert.strictEqual(vmMic.elements.get('feedback-title').textContent, '🎙️ No coincidió del todo');
  assert.strictEqual(vmMic.elements.get('btn-mic').hidden, false, 'Mismatch keeps card open for retry');
  const activeEn = vmMic.elements.get('tutor-example').textContent || 'hello';
  void activeEn;
  vmMic.ctx.window.SpeechRecognition = class {
    start() {
      const cardMatch = winData.DECK_A1.find((c) => vmMic.elements.get('card-prompt').textContent === c.es);
      if (this.onresult && cardMatch) {
        this.onresult({ results: [[{ transcript: cardMatch.en }]] });
      }
    }
    stop() {}
  };
  vmMic.elements.get('btn-mic').click();
  assert.strictEqual(vmMic.elements.get('feedback-box').className, 'feedback-box is-success');
  assert.strictEqual(vmMic.elements.get('btn-mic').hidden, true);

  // Relatos E2E flow: sanitize, step through all 21 steps of story-01 (dictation, blank, choice, 2+ errors => withErrors, clean => perfect + storyteller)
  const stClean = DayOne.storage.sanitizeState({ storyProgress: { 'story-01': 'perfect', 'story-02': 'withErrors', bad: 'hack' } });
  assert.strictEqual(stClean.storyProgress['story-01'], 'perfect');
  assert.strictEqual(stClean.storyProgress['story-02'], 'withErrors');
  assert.strictEqual(stClean.storyProgress.bad, undefined);

  const findElByTag = (root, tag) => {
    for (const c of (root.children || [])) {
      if (c.tagName === tag) return c;
      const deep = findElByTag(c, tag);
      if (deep) return deep;
    }
    return null;
  };
  const findCheckBtn = (root) => {
    for (const c of (root.children || [])) {
      if (c.tagName === 'BUTTON' && c.textContent === 'Comprobar') return c;
      const deep = findCheckBtn(c);
      if (deep) return deep;
    }
    return null;
  };
  const runStoryThrough = (vmS, storyObj, causeTwoErrors) => {
    let madeErrors = 0;
    const feed = vmS.elements.get('story-feed');
    const contBtn = vmS.elements.get('btn-story-continue');
    for (const step of storyObj.steps) {
      const node = feed.lastElementChild;
      if (step.type === 'question') {
        const correctOpt = step.options[step.correctIndex];
        const btns = node.querySelectorAll('.story-q-options')[0]?.children || [];
        assert.strictEqual(btns.length, 4, 'Story question renders 4 choices');
        const getOptText = (b) => b.children?.[1]?.textContent || b.textContent;
        if (causeTwoErrors && madeErrors < 2) {
          const wrongBtn = btns.find((b) => getOptText(b) !== correctOpt);
          wrongBtn.click();
          madeErrors += 1;
        }
        const rightBtn = btns.find((b) => getOptText(b) === correctOpt);
        rightBtn.click();
      } else if (step.dictation || step.blank) {
        const inp = findElByTag(node, 'INPUT');
        const chk = findCheckBtn(node);
        inp.value = step.dictation ? step.en : step.blank.answer;
        chk.click();
      }
      contBtn.click();
    }
  };

  const vmStories = createAppVm(winData);
  const storiesPill = vmStories.levelPills.find((p) => p.dataset.level === 'stories');
  storiesPill.click();
  assert.strictEqual(vmStories.elements.get('btn-random-mix').hidden, true, 'Random mix hidden in stories tab');
  assert.strictEqual(vmStories.elements.get('units-grid').children.length, 4, 'Stories grid renders 4 stories');
  vmStories.elements.get('units-grid').children[0].click();
  assert.strictEqual(vmStories.elements.get('story-panel').hidden, false, 'Clicking a story opens story panel');
  runStoryThrough(vmStories, winData.DECK_STORIES[0], true);
  assert.strictEqual(vmStories.elements.get('story-result').hidden, false, 'Story shows result after final step');
  assert.strictEqual(JSON.parse(vmStories.storage.dayone_state_v1).storyProgress['story-01'], 'withErrors', '2 errors marks story as withErrors');

  vmStories.elements.get('btn-story-result-repeat').click();
  runStoryThrough(vmStories, winData.DECK_STORIES[0], false);
  const afterCleanStory = JSON.parse(vmStories.storage.dayone_state_v1);
  assert.strictEqual(afterCleanStory.storyProgress['story-01'], 'perfect', '0-error replay promotes story to perfect');
  assert(afterCleanStory.score >= 35, 'Clean story completion awards XP');
  const firstStoryAch = DayOne.storage.getAchievements(afterCleanStory).find((a) => a.id === 'story_first');
  assert(firstStoryAch && firstStoryAch.unlocked === true, 'Primer Relato achievement unlocks after 1st perfect story');
  vmStories.elements.get('btn-story-back').click();
  assert.strictEqual(vmStories.elements.get('story-panel').hidden, true, 'Back button closes story panel');

  // Version badge + Pronunciation guide (30 sounds with es translations, manual speed bar + 4 collapsible groups)
  assert.strictEqual(elements.get('app-version-badge').textContent, DayOne.config.APP_VERSION, 'Footer displays APP_VERSION');
  assert.strictEqual(DayOne.guide.SOUND_GUIDE.length, 30, 'Pronunciation guide defines 30 sounds');
  const guideGrid = elements.get('guide-sounds-grid');
  assert.strictEqual(guideGrid.children.length, 5, 'Pronunciation guide renders speed bar + 4 collapsible groups');
  for (const item of DayOne.guide.SOUND_GUIDE) {
    assert(typeof item.es === 'string' && item.es.length > 0, `Guide item ${item.id} must have es translation`);
    assert(fs.existsSync(rel(item.audio.replace(/^\.\//, ''))), `Missing guide audio file: ${item.audio}`);
  }
  const speedBar = guideGrid.children[0];
  const firstSoundCard = guideGrid.children[1].children[1].children[0];
  const listenBtn = firstSoundCard.children[4].children[0];
  listenBtn.click();
  await Promise.resolve();
  assert.strictEqual(MockAudio.instances[0].playbackRate, 1, 'Guide default speed plays at 1.0x');
  speedBar.children[1].click(); // 0.50x
  listenBtn.click();
  await Promise.resolve();
  assert.strictEqual(MockAudio.instances[0].playbackRate, 0.50, 'Guide manual speed selector switches playback to 0.50x');
  speedBar.children[2].click(); // 0.70x
  ctx.document.trigger('keydown', { key: 'r' }); // should not trigger in study/a1 roadmap
  const soundsPill = levelPills.find((p) => p.dataset.level === 'sounds');
  soundsPill.click();
  assert.strictEqual(elements.get('btn-random-mix').hidden, true, 'Random mix hidden in sounds tab');
  assert.strictEqual(elements.get('units-grid').children.length, 5, 'Sounds tab in Ruta renders speed bar + 4 collapsible groups');
  ctx.document.trigger('keydown', { key: 'R' });
  await Promise.resolve();
  assert.strictEqual(MockAudio.instances[0].playbackRate, 0.70, 'Pressing R in Sonidos replays last chosen sound at selected rate');
  speedBar.children[4].click(); // reset to 1.0x

  const fullStoryState = DayOne.storage.defaultState();
  winData.DECK_STORIES.forEach((s) => { fullStoryState.storyProgress[s.id] = 'perfect'; });
  const storyteller = DayOne.storage.getAchievements(fullStoryState).find((a) => a.id === 'storyteller');
  assert(storyteller && storyteller.unlocked === true, 'Storyteller achievement unlocks when all 4 stories are perfect');
}

async function main() {
  const jsCount = runSyntaxChecks();
  const { win, all, sceneFiles } = runDatasetAndAssetChecks();
  await runUnitAndFlowTests(win, all, sceneFiles);
  console.log(`OK: ${jsCount} JS files, ${all.length} cards/audios, ${sceneFiles.length} scenes, all unit & UI flow tests passed.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
