(() => {
  'use strict';

  // 1. Works budget/task filter
  const filterButtons = [...document.querySelectorAll('[data-work-filter]')];
  const workCards = [...document.querySelectorAll('.gm-work-card[data-work-group]')];
  const filterStatus = document.getElementById('gm-works-count');

  if (filterButtons.length && workCards.length) {
    const applyWorkFilter = (group) => {
      let shown = 0;
      workCards.forEach((card) => {
        const groups = (card.dataset.workGroup || '').split(/\s+/);
        const match = group === 'all'
          ? !groups.includes('concrete-only')
          : groups.includes(group);
        card.hidden = !match;
        if (match) shown += 1;
      });
      filterButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.workFilter === group));
      });
      if (filterStatus) {
        filterStatus.textContent = `Показано выполненных объектов: ${shown}`;
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => applyWorkFilter(btn.dataset.workFilter));
    });
  }

  // 2. Preserve selected card context when clicking top Telegram / MAX buttons inside #request-dialog
  const dialogModel = document.getElementById('request-model');
  const topMessengerLinks = [...document.querySelectorAll('#request-dialog .messenger-row a[data-contact-channel]')];
  topMessengerLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const topic = dialogModel && !dialogModel.hidden ? dialogModel.textContent.trim() : '';
      if (topic && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(`Здравствуйте! Вопрос по сайту ГранитМастер: ${topic}`).catch(() => {});
      }
    });
  });

  // 3. Quick Copy + Open Messenger helper inside #request-dialog
  const copyOpenButtons = [...document.querySelectorAll('[data-copy-and-open]')];
  const requestText = document.getElementById('request-text');
  const copyStatus = document.getElementById('copy-status');

  copyOpenButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const url = btn.dataset.copyAndOpen;
      if (requestText && requestText.value) {
        try {
          await navigator.clipboard.writeText(requestText.value);
          if (copyStatus) {
            copyStatus.textContent = 'Текст обращения скопирован в буфер обмена — вставьте его в открывшемся чате.';
          }
        } catch {
          // fallback: user still goes to chat
        }
      }
      if (url) {
        if (/^https:\/\/t\.me\//.test(url) && typeof window.GMTrack === 'function') {
          window.GMTrack('telegram_clicked');
        } else if (/^https:\/\/max\.ru\//.test(url) && typeof window.GMTrack === 'function') {
          window.GMTrack('max_clicked');
        }
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    });
  });
})();
