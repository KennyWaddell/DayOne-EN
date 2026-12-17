(() => {
  'use strict';

  const DayOne = (window.DayOne = window.DayOne || {});

  const SOUND_GUIDE = [
    {
      id: 'g01',
      title: 'TH suave',
      ipa: '/θ/',
      example: 'think, thank you',
      phonetic: 'zink, zank yu',
      tip: 'Coloca la punta de la lengua entre los dientes y sopla suave, como la "z" de España (no suena como "t" ni "s").',
      audio: './assets/audio/guide/g01.ogg'
    },
    {
      id: 'g02',
      title: 'TH sonora',
      ipa: '/ð/',
      example: 'this, brother',
      phonetic: 'dis, bró-der',
      tip: 'Misma posición de lengua entre los dientes, pero haciendo vibrar la garganta (suena parecido a una "d" suave).',
      audio: './assets/audio/guide/g02.ogg'
    },
    {
      id: 'g03',
      title: 'SH vs CH',
      ipa: '/ʃ/ · /tʃ/',
      example: 'she, chair',
      phonetic: 'shi, cher',
      tip: 'Para "sh" sopla continuo como pidiendo silencio ("shhh"); para "ch" apoya primero la lengua arriba y suelta de golpe.',
      audio: './assets/audio/guide/g03.ogg'
    },
    {
      id: 'g04',
      title: 'V vs B',
      ipa: '/v/ · /b/',
      example: 'very, best',
      phonetic: 'véri, best',
      tip: 'En inglés se distinguen: para "v" toca suavemente el labio inferior con los dientes de arriba y haz vibrar el aire.',
      audio: './assets/audio/guide/g04.ogg'
    },
    {
      id: 'g05',
      title: 'H aspirada',
      ipa: '/h/',
      example: 'hello, house',
      phonetic: 'je-lóu, jaus',
      tip: 'Nunca es muda: exhala aire suave desde la garganta, como empañando un cristal (más suave que la "j" española).',
      audio: './assets/audio/guide/g05.ogg'
    },
    {
      id: 'g06',
      title: 'R americana',
      ipa: '/ɹ/',
      example: 'red, car',
      phonetic: 'red, kar',
      tip: 'La lengua no toca el paladar ni vibra: dóblala ligeramente hacia atrás en el aire.',
      audio: './assets/audio/guide/g06.ogg'
    },
    {
      id: 'g07',
      title: 'Vocal corta vs larga',
      ipa: '/ɪ/ · /iː/',
      example: 'ship, sheep',
      phonetic: 'ship, shiip',
      tip: '"ship" (barco) es una "i" breve y relajada; "sheep" (oveja) alarga la "i" estirando un poco los labios.',
      audio: './assets/audio/guide/g07.ogg'
    },
    {
      id: 'g08',
      title: 'Letras mudas',
      ipa: 'Silent',
      example: 'Wednesday, know',
      phonetic: 'wénz-dei, nou',
      tip: 'Muchas letras escritas no se dicen: en "Wednesday" la "d" desaparece y en "know" la "k" inicial es muda.',
      audio: './assets/audio/guide/g08.ogg'
    },
    {
      id: 'g09',
      title: 'Final -ED (pasado)',
      ipa: '/t/ /d/ /ɪd/',
      example: 'worked, played, needed',
      phonetic: 'workt, pleid, níi-did',
      tip: 'Nunca digas "-ed" como en español: suena /t/ en "workt", /d/ en "pleid" y /ɪd/ solo tras "t" o "d" ("níidid").',
      audio: './assets/audio/guide/g09.ogg'
    },
    {
      id: 'g10',
      title: 'Vocal neutra (Schwa)',
      ipa: '/ə/',
      example: 'about, comfortable',
      phonetic: 'a-báut, kámf-ter-bol',
      tip: 'Es el sonido más común del inglés: las sílabas sin acento se relajan en una "a/e" muy breve y rápida.',
      audio: './assets/audio/guide/g10.ogg'
    }
  ];

  function createAudioBtn(label, rate, item, ariaDesc) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-ghost btn-sm guide-audio-btn';
    btn.textContent = label;
    btn.setAttribute('aria-label', `${ariaDesc}: ${item.example}`);
    btn.addEventListener('click', () => {
      if (DayOne.audio && typeof DayOne.audio.playClipFile === 'function') {
        DayOne.audio.playClipFile(item.audio, null, rate);
      }
    });
    return btn;
  }

  function renderPronunciationGuide(container) {
    if (!container) return;
    container.textContent = '';
    for (const item of SOUND_GUIDE) {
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

      const tip = document.createElement('p');
      tip.className = 'guide-sound-tip';
      tip.textContent = item.tip;

      const actions = document.createElement('div');
      actions.className = 'guide-sound-actions';
      actions.appendChild(createAudioBtn('🔊 1.0x', 1.0, item, 'Escuchar a velocidad normal'));
      actions.appendChild(createAudioBtn('🐢 0.70x', 0.70, item, 'Escuchar lento a 0.70x'));

      card.appendChild(head);
      card.appendChild(exRow);
      card.appendChild(tip);
      card.appendChild(actions);
      container.appendChild(card);
    }
  }

  DayOne.guide = {
    SOUND_GUIDE,
    renderPronunciationGuide
  };
})();
