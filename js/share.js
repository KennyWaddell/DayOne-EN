(() => {
  'use strict';

  const DayOne = (window.DayOne = window.DayOne || {});
  const { MIN_PNG_CARDS } = DayOne.config;
  const { renderVisualIcon } = DayOne.utils;
  const { getOfficialCards, getDueStats, getAchievements } = DayOne.storage;

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function downloadAchievementPng(state, achievement = null) {
    if (Object.keys(state.progress).length < MIN_PNG_CARDS) return;
    const canvas = document.createElement('canvas');
    canvas.width = 3840;
    canvas.height = 2016;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(3.2, 3.2);

    const grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, '#0b1120');
    grad.addColorStop(1, '#064e3b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 40, 40, 1120, 550, 28);
    ctx.stroke();

    ctx.fillStyle = '#10b981';
    drawRoundedRect(ctx, 84, 82, 76, 76, 18);
    ctx.fill();
    ctx.fillStyle = '#042f2e';
    ctx.font = '800 36px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('D1', 122, 132);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '800 38px system-ui, sans-serif';
    ctx.fillText('DayOne — Inglés A1–A2 & Dev', 180, 126);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText('Repetición espaciada + Recuerdo activo', 180, 158);

    const allCards = getOfficialCards();
    const stats = getDueStats(state, allCards, Date.now());
    const learner = (state.learnerName || '').trim();
    if (learner) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 26px system-ui, sans-serif';
      ctx.fillText(`🎓 Estudiante: ${learner}`, 84, 224, 630);
    }
    const heading = achievement
      ? `${achievement.icon}  Logro: ${achievement.title}`
      : '🚀  Mi progreso en DayOne';
    const subline = achievement
      ? achievement.desc
      : `Dominadas ${stats.mastered} de ${stats.total} tarjetas oficiales (A1 + A2 + Dev)`;

    ctx.fillStyle = '#10b981';
    ctx.font = '800 50px system-ui, sans-serif';
    ctx.fillText(heading, 84, 285, 630);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 28px system-ui, sans-serif';
    ctx.fillText(subline, 84, 338, 630);

    // Gancho social limpio (sin recuadro ni emoji) a la derecha para invitar a entrar
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText('¿Crees que puedes', 778, 250, 312);
    ctx.fillText('superarme en inglés?', 778, 282, 312);
    ctx.fillStyle = '#34d399';
    ctx.font = '700 21px system-ui, sans-serif';
    ctx.fillText('¡Entra y demuéstralo hoy!', 778, 324, 312);

    const metrics = [
      `⭐ Puntos: ${state.score}`,
      `🔥 Mejor racha: ${Math.max(state.bestStreak || 0, state.streak || 0)}`,
      `✅ Dominadas: ${stats.mastered}/${stats.total}`
    ];
    metrics.forEach((label, idx) => {
      const bx = 84 + idx * 355;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      drawRoundedRect(ctx, bx, 395, 330, 82, 16);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 25px system-ui, sans-serif';
      ctx.fillText(label, bx + 24, 445);
    });

    const appUrl = window.location.protocol.startsWith('http')
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://kennywaddell.github.io/DayOne-EN/';
    ctx.fillStyle = '#34d399';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText(`Web: ${appUrl}`, 84, 535, 1032);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText('Repo: github.com/KennyWaddell/DayOne-EN · Licencia GPLv3', 84, 568, 1032);

    const link = document.createElement('a');
    link.download = achievement ? `dayone-${achievement.id}.png` : 'dayone-progreso.png';
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function renderAchievementsView(state, els) {
    const achievements = getAchievements(state);
    const practicedCount = Object.keys(state.progress).length;
    const canDownloadPng = practicedCount >= MIN_PNG_CARDS;
    els.btnShareSummaryPng.disabled = !canDownloadPng;
    els.btnShareSummaryPng.textContent = canDownloadPng
      ? '📸 Descargar tarjeta PNG'
      : `🔒 Practica ${MIN_PNG_CARDS} tarjetas (${practicedCount}/${MIN_PNG_CARDS})`;

    els.achievementsGrid.textContent = '';
    achievements.forEach((ach) => {
      const card = document.createElement('article');
      card.className = `achievement-card ${ach.unlocked ? 'is-unlocked' : 'is-locked'}`;

      const icon = document.createElement('div');
      icon.className = 'unit-icon';
      icon.setAttribute('aria-hidden', 'true');
      renderVisualIcon(icon, ach.icon, '', 'unit-svg', '', false);

      const body = document.createElement('div');
      body.className = 'unit-body';

      const top = document.createElement('div');
      top.className = 'unit-top';

      const status = document.createElement('span');
      status.className = 'unit-num';
      status.textContent = ach.unlocked ? 'Desbloqueado ✓' : 'Bloqueado';

      top.appendChild(status);

      const title = document.createElement('h3');
      title.className = 'unit-title';
      title.textContent = ach.title;

      const desc = document.createElement('p');
      desc.className = 'unit-desc';
      desc.textContent = ach.desc;

      body.appendChild(top);
      body.appendChild(title);
      body.appendChild(desc);

      if (ach.unlocked) {
        const actions = document.createElement('div');
        actions.className = 'achievement-actions';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-secondary btn-sm';
        btn.disabled = !canDownloadPng;
        btn.textContent = canDownloadPng
          ? '📸 Descargar PNG'
          : `🔒 Requiere ${MIN_PNG_CARDS} tarjetas (${practicedCount}/${MIN_PNG_CARDS})`;
        btn.addEventListener('click', () => downloadAchievementPng(state, ach));
        actions.appendChild(btn);
        body.appendChild(actions);
      }

      card.appendChild(icon);
      card.appendChild(body);
      els.achievementsGrid.appendChild(card);
    });
  }

  DayOne.share = {
    renderAchievementsView,
    downloadAchievementPng
  };
})();
