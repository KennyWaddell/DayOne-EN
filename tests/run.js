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
    style: {},
    children,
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
    remove() {},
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
    click() { (listeners.click || []).forEach((fn) => fn({ preventDefault() {} })); },
    trigger(ev, e = {}) { (listeners[ev] || []).forEach((fn) => fn({ preventDefault() {}, ...e })); }
  };
}

class MockAudio {
  constructor() {
    this.readyState = 0;
    this.volume = 1;
    this.currentTime = 0;
    this.preload = 'auto';
  }
  addEventListener() {}
  load() {}
  pause() {}
  play() { return Promise.resolve(); }
}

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
  for (const f of ['data/a1.js', 'data/a2.js', 'data/dev.js', 'data/audio_map.js']) {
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
    assert(Array.isArray(span) && span.length === 2 && span[1] > 0.1, `Invalid AUDIO_MAP entry for ${card.id}`);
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

  const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  for (const codePath of ['app.js', ...fs.readdirSync(rel('js')).map((f) => `js/${f}`)]) {
    const src = fs.readFileSync(rel(codePath), 'utf8');
    for (const m of src.matchAll(/\$\('([^']+)'\)/g)) {
      assert(htmlIds.has(m[1]), `${codePath} references missing HTML id #${m[1]}`);
    }
  }

  const swCode = fs.readFileSync(rel('sw.js'), 'utf8');
  const swAssets = new Set([...swCode.matchAll(/'(\.\/[^']+)'/g)].map((m) => m[1]));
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
  const levelPills = ['a1', 'a2', 'dev', 'custom'].map((l) => makeEl('', 'button', { level: l }));
  const modePills = ['choice', 'blocks', 'type', 'dictation', 'match', 'auto'].map((m) => makeEl('', 'button', { mode: m }));
  const tabBtns = ['study', 'custom', 'guide', 'backup'].map((v) => makeEl('', 'button', { view: v }));
  const storage = {};
  const docListeners = {};
  let domLoadedCb = null;

  const ctx = {
    window: {
      DECK_A1: winData.DECK_A1,
      DECK_A2: winData.DECK_A2,
      DECK_DEV: winData.DECK_DEV,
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
    'app.js'
  ];
  for (const s of scripts) {
    vm.runInNewContext(fs.readFileSync(rel(s), 'utf8'), ctx);
  }
  domLoadedCb();
  return { ctx, elements, levelPills, modePills, storage };
}

async function runUnitAndFlowTests(winData, allCards, sceneFiles) {
  const { ctx, elements, modePills, storage } = createAppVm(winData);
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

  // 5. Anki parser & CSV formula defense
  const anki = DayOne.custom.parseAnkiImport('#separator:tab\nes\ten\thint\nHola\tHello\t<b>Saludo</b>\n');
  assert.strictEqual(anki.length, 1);
  assert.strictEqual(anki[0].es, 'Hola');
  assert.strictEqual(anki[0].hint, 'Saludo');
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
