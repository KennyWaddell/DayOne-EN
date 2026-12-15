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
  let clipReqToken = 0;
  let autoSpeakTimer = null;
  let repeatSeqToken = 0;
  let audioCtx = null;
  let sfxCompressor = null;

  function getSfxOutput() {
    if (!audioCtx) return null;
    if (!sfxCompressor && typeof audioCtx.createDynamicsCompressor === 'function') {
      sfxCompressor = audioCtx.createDynamicsCompressor();
      sfxCompressor.threshold.setValueAtTime(-12, audioCtx.currentTime);
      sfxCompressor.knee.setValueAtTime(12, audioCtx.currentTime);
      sfxCompressor.ratio.setValueAtTime(4, audioCtx.currentTime);
      sfxCompressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
      sfxCompressor.release.setValueAtTime(0.15, audioCtx.currentTime);
      sfxCompressor.connect(audioCtx.destination);
    }
    return sfxCompressor || audioCtx.destination;
  }

  async function playSfx(kind, soundEnabled = true) {
    if (!soundEnabled) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    try {
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state !== 'running') {
        await audioCtx.resume();
      }

      const now = audioCtx.currentTime;
      const outNode = getSfxOutput();
      const playChime = (freq, startOffset, duration, peak = 0.62, shimmer = true) => {
        const t0 = now + startOffset;
        const sustainEnd = t0 + Math.max(0.035, duration * 0.58);
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(peak, t0 + 0.012);
        gain.gain.linearRampToValueAtTime(peak * 0.88, sustainEnd);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(t0);
        osc.stop(t0 + duration + 0.02);

        if (shimmer) {
          const over = audioCtx.createOscillator();
          const overGain = audioCtx.createGain();
          over.type = 'sine';
          over.frequency.setValueAtTime(freq * 2, t0);
          overGain.gain.setValueAtTime(0.0001, t0);
          overGain.gain.linearRampToValueAtTime(peak * 0.34, t0 + 0.01);
          overGain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration * 0.72);
          over.connect(overGain);
          overGain.connect(outNode);
          over.start(t0);
          over.stop(t0 + duration + 0.02);
        }
      };

      if (kind === 'correct') {
        playChime(587.33, 0, 0.14, 0.6, true);
        playChime(783.99, 0.08, 0.16, 0.62, true);
        playChime(1046.5, 0.16, 0.24, 0.65, true);
      } else if (kind === 'wrong') {
        playChime(349.23, 0, 0.16, 0.58, true);
        playChime(246.94, 0.12, 0.28, 0.62, true);
      } else if (kind === 'complete') {
        playChime(523.25, 0, 0.15, 0.6, true);
        playChime(659.25, 0.09, 0.15, 0.62, true);
        playChime(783.99, 0.18, 0.18, 0.64, true);
        playChime(1046.5, 0.27, 0.38, 0.68, true);
      }
    } catch {
      // Ignorar si Web Audio está bloqueado
    }
  }

  function hasCardAudio(card) {
    if (!card) return false;
    if (window.AUDIO_MAP && Array.isArray(window.AUDIO_MAP[card.id])) return true;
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

  DayOne.audio = {
    playSfx,
    hasCardAudio,
    preloadSpriteBlob,
    unlockSpriteAudio,
    speakCard,
    speakCardTimes,
    clearAutoSpeak,
    clearAutoSpeakTimer,
    setAutoSpeakTimeout,
    initSpeech
  };
})();
