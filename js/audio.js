(() => {
  'use strict';

  const DayOne = (window.DayOne = window.DayOne || {});

  let enVoice = null;
  let spriteAudio = null;
  let spriteBlobUrl = '';
  let spriteBlobPromise = null;
  let spriteTimer = null;
  let spriteUnlocked = false;
  let isSpritePlaying = false;
  let activeClipBounds = null;
  let pendingSpriteClip = null;
  let clipAudio = null;
  const clipBlobCache = new Map();
  let clipReqToken = 0;
  let autoSpeakTimer = null;
  let repeatSeqToken = 0;
  let audioCtx = null;
  let activeRecognition = null;
  let lastPlayKey = '';
  let playCountForKey = 0;

  function resolveReplayRate(playKey) {
    if (!playKey) return 1.0;
    if (playKey !== lastPlayKey) {
      lastPlayKey = playKey;
      playCountForKey = 1;
      return 1.0;
    }
    playCountForKey += 1;
    return playCountForKey % 2 === 0 ? 0.70 : 1.0;
  }

  function applyPlaybackRate(audio, rate) {
    if (!audio) return;
    audio.playbackRate = rate;
    if ('preservesPitch' in audio) audio.preservesPitch = true;
  }

  function hasCardAudio(card) {
    if (!card) return false;
    const clip = window.AUDIO_MAP?.[card.id];
    if (Array.isArray(clip) && clip.length === 2) return true;
    if (typeof clip === 'string' && clip.length > 0) return true;
    return Boolean(enVoice);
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
    const rate = bounds.rate || 1.0;
    applyPlaybackRate(spriteAudio, rate);
    spriteAudio.play().catch(() => {});
    clearTimeout(spriteTimer);
    const remainingMs = Math.max(250, Math.round(((bounds.endSec - spriteAudio.currentTime) / rate + 0.14) * 1000));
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
      playLoadedSlice(clip.startSec, clip.durSec, clip.onEnded, clip.rate || 1.0);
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

  function playLoadedSlice(startSec, durSec, onEnded = null, rate = 1.0) {
    if (!spriteAudio) return;
    clearTimeout(spriteTimer);
    isSpritePlaying = true;
    spriteAudio.muted = false;
    applyPlaybackRate(spriteAudio, rate);
    const seekSec = Math.max(0, startSec - 0.08);
    const endSec = startSec + durSec + 0.04;
    const bounds = { seekSec, endSec, durSec, rate, onEnded, waitingSeek: true };
    activeClipBounds = bounds;
    if (Math.abs(spriteAudio.currentTime - seekSec) < 0.02) {
      startClipPlayback(bounds);
      return;
    }
    spriteAudio.currentTime = seekSec;
    spriteTimer = setTimeout(() => {
      if (activeClipBounds === bounds && bounds.waitingSeek) {
        startClipPlayback(bounds);
      }
    }, 2000);
  }

  function stopSpritePlayback() {
    clearTimeout(spriteTimer);
    activeClipBounds = null;
    pendingSpriteClip = null;
    isSpritePlaying = false;
    if (spriteAudio && !spriteAudio.paused) {
      spriteAudio.pause();
    }
  }

  function stopClipAudio() {
    if (!clipAudio) return;
    clipAudio.onended = null;
    clipAudio.onerror = null;
    if (!clipAudio.paused) {
      clipAudio.pause();
    }
  }

  function resolveClipSrc(clipUrl) {
    if (clipBlobCache.has(clipUrl)) return Promise.resolve(clipBlobCache.get(clipUrl));
    if (!window.location.protocol.startsWith('http')) return Promise.resolve(clipUrl);
    return fetch(clipUrl)
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!blob) return clipUrl;
        const objUrl = URL.createObjectURL(blob);
        clipBlobCache.set(clipUrl, objUrl);
        return objUrl;
      })
      .catch(() => clipUrl);
  }

  function playClipFile(clipUrl, onEnded = null, rateOverride = null) {
    const rate = rateOverride || resolveReplayRate(clipUrl);
    const reqToken = ++clipReqToken;
    stopSpritePlayback();
    stopClipAudio();
    resolveClipSrc(clipUrl).then((src) => {
      if (reqToken !== clipReqToken) return;
      if (!clipAudio) {
        clipAudio = new Audio();
        clipAudio.preload = 'auto';
      }
      clipAudio.onended = () => {
        if (reqToken !== clipReqToken) return;
        clipAudio.onended = null;
        if (typeof onEnded === 'function') onEnded();
      };
      clipAudio.onerror = () => {
        if (reqToken === clipReqToken) {
          clipAudio.onended = null;
          clipAudio.onerror = null;
        }
      };
      if (clipAudio.src !== src) {
        clipAudio.src = src;
      }
      applyPlaybackRate(clipAudio, rate);
      clipAudio.currentTime = 0;
      clipAudio.play().catch(() => {});
    });
  }

  function playSpriteSlice(startSec, durSec, onEnded = null, rate = 1.0) {
    const reqToken = ++clipReqToken;
    stopClipAudio();
    const runWithReadySrc = () => {
      if (reqToken !== clipReqToken) return;
      const audio = ensureSpriteAudio();
      if (spriteBlobUrl && audio.src !== spriteBlobUrl && !isSpritePlaying) {
        pendingSpriteClip = { startSec, durSec, rate, onEnded, reqToken };
        audio.src = spriteBlobUrl;
        audio.load();
        return;
      }
      if (audio.readyState >= 1) {
        pendingSpriteClip = null;
        playLoadedSlice(startSec, durSec, onEnded, rate);
      } else {
        pendingSpriteClip = { startSec, durSec, rate, onEnded, reqToken };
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
    lastPlayKey = '';
    playCountForKey = 0;
    clearTimeout(autoSpeakTimer);
    stopSpritePlayback();
    stopClipAudio();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function clearAutoSpeakTimer() {
    clearTimeout(autoSpeakTimer);
  }

  function setAutoSpeakTimeout(fn, delayMs) {
    autoSpeakTimer = setTimeout(fn, delayMs);
  }

  function initSpeech(onVoiceReady = null) {
    if (!('speechSynthesis' in window)) return;
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      enVoice =
        voices.find((v) => v.lang && v.lang.toLowerCase() === 'en-us') ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-us')) ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) ||
        null;
      if (typeof onVoiceReady === 'function') onVoiceReady();
    };
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  function speakCard(card, onEnded = null) {
    if (!card || !hasCardAudio(card)) return;
    const rate = resolveReplayRate(card.id || card.en);
    const clip = window.AUDIO_MAP?.[card.id];
    if (Array.isArray(clip) && clip.length === 2) {
      playSpriteSlice(clip[0], clip[1], onEnded, rate);
      return;
    }
    if (typeof clip === 'string' && clip.length > 0) {
      playClipFile(clip, onEnded, rate);
      return;
    }
    if (!enVoice || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(card.en);
    utter.voice = enVoice;
    utter.lang = enVoice.lang;
    utter.rate = rate < 1 ? 0.70 : 0.92;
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

  function isSpeechRecognitionSupported() {
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function stopSpeechRecognition() {
    if (!activeRecognition) return;
    const rec = activeRecognition;
    activeRecognition = null;
    try {
      rec.stop();
    } catch {
      // Ignorar si ya estaba detenido
    }
  }

  function startSpeechRecognition({ onResult, onError, onEnd }) {
    const RecCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!RecCtor) {
      if (typeof onError === 'function') onError('Tu navegador no admite reconocimiento de voz.');
      if (typeof onEnd === 'function') onEnd();
      return false;
    }
    stopSpeechRecognition();
    const rec = new RecCtor();
    activeRecognition = rec;
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (activeRecognition === rec) activeRecognition = null;
      if (typeof onEnd === 'function') onEnd();
    };

    rec.onresult = (event) => {
      const altList = event?.results?.[0];
      const transcripts = altList
        ? Array.from(altList).map((alt) => String(alt.transcript || '').trim()).filter(Boolean)
        : [];
      if (typeof onResult === 'function') onResult(transcripts);
      finish();
    };

    rec.onerror = (event) => {
      const code = event?.error || '';
      let msg = 'No se pudo usar el micrófono en este navegador.';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        msg = 'Permiso de micrófono denegado. Actívalo en tu navegador.';
      } else if (code === 'no-speech') {
        msg = 'No se detectó voz. Acércate al micrófono e inténtalo otra vez.';
      } else if (code === 'network') {
        msg = 'Este navegador (como Brave o Chromium sin claves de Google) bloquea el servicio de voz, o falta conexión. Prueba en Google Chrome.';
      }
      if (code !== 'aborted' && typeof onError === 'function') onError(msg);
      finish();
    };

    rec.onend = finish;
    try {
      rec.start();
      return true;
    } catch {
      if (typeof onError === 'function') onError('No se pudo iniciar el micrófono.');
      finish();
      return false;
    }
  }

  DayOne.audio = {
    hasCardAudio,
    preloadSpriteBlob,
    unlockSpriteAudio,
    speakCard,
    speakCardTimes,
    playClipFile,
    clearAutoSpeak,
    clearAutoSpeakTimer,
    setAutoSpeakTimeout,
    initSpeech,
    isSpeechRecognitionSupported,
    startSpeechRecognition,
    stopSpeechRecognition
  };
})();
