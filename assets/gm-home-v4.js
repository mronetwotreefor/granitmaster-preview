(() => {
  'use strict';

  const TG_BASE = 'https://t.me/Propamyatt';
  const MAX_BASE = 'https://max.ru/u/f9LHodD0cOI6-hne9Z6NyxtyfuGJ4Bj68QRPIFWhKhix7OLCXuSNkWGtgCU';

  const track = (goal) => {
    if (typeof window.GMTrack === 'function') {
      try { window.GMTrack(goal); } catch {}
    }
  };

  // 1. Interactive Mini-Gallery Switcher inside the 3 Base Starter Cards (kamen-lazurit.ru pattern!)
  document.querySelectorAll('.v4-offer-card').forEach((card) => {
    const mainImg = card.querySelector('[data-offer-main]');
    const thumbs = [...card.querySelectorAll('.v4-mini-thumb[data-src]')];
    if (!mainImg || !thumbs.length) return;
    thumbs.forEach((btn) => {
      btn.addEventListener('click', () => {
        mainImg.src = btn.dataset.src;
        mainImg.srcset = '';
        mainImg.classList.toggle('is-photo-mode', btn.dataset.mode === 'photo');
        thumbs.forEach((t) => t.setAttribute('aria-pressed', String(t === btn)));
      });
    });
  });

  // 2. Horizontal Real 2GIS Screenshots Carousel (arrows + keyboard + swipe + live dots & counter)
  const gisTrack = document.getElementById('v4-2gis-track');
  const gisPrevBtn = document.getElementById('v4-2gis-prev');
  const gisNextBtn = document.getElementById('v4-2gis-next');
  const gisDots = [...document.querySelectorAll('.v5-2gis-dot[data-gis-idx]')];
  const gisPager = document.getElementById('v5-2gis-pager');
  if (gisTrack) {
    const cards = [...gisTrack.querySelectorAll('.v4-2gis-shot-card')];
    const stepPx = () => {
      const first = cards[0];
      if (!first) return 360;
      const gap = parseFloat(getComputedStyle(gisTrack).columnGap || getComputedStyle(gisTrack).gap || '16') || 16;
      return first.getBoundingClientRect().width + gap;
    };
    const syncDots = () => {
      const step = Math.max(1, stepPx());
      const maxIdx = Math.max(0, cards.length - 1);
      const nearEnd = gisTrack.scrollLeft + gisTrack.clientWidth >= gisTrack.scrollWidth - 12;
      const idx = nearEnd ? maxIdx : Math.min(maxIdx, Math.max(0, Math.round(gisTrack.scrollLeft / step)));
      gisDots.forEach((d, i) => {
        const active = i === idx;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-selected', String(active));
      });
      if (gisPager) {
        gisPager.textContent = `Отзыв ${idx + 1} из ${cards.length} · Листайте вбок ← →`;
      }
    };
    gisPrevBtn?.addEventListener('click', () => {
      gisTrack.scrollBy({ left: -stepPx(), behavior: 'smooth' });
    });
    gisNextBtn?.addEventListener('click', () => {
      gisTrack.scrollBy({ left: stepPx(), behavior: 'smooth' });
    });
    gisDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.gisIdx || 0);
        gisTrack.scrollTo({ left: idx * stepPx(), behavior: 'smooth' });
      });
    });
    let rafId = 0;
    gisTrack.addEventListener('scroll', () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        syncDots();
      });
    }, { passive: true });
    syncDots();
  }

  // 3. Stone Breed Full-Stele <-> Macro Grain Toggle (starts on stele; ignores accidental vertical swipe!)
  const stoneBtns = [...document.querySelectorAll('.v4-stone-btn')];
  stoneBtns.forEach((btn) => {
    let startY = 0;
    let moved = false;
    btn.addEventListener('touchstart', (e) => {
      startY = e.touches?.[0]?.clientY || 0;
      moved = false;
    }, { passive: true });
    btn.addEventListener('touchmove', (e) => {
      if (Math.abs((e.touches?.[0]?.clientY || 0) - startY) > 8) moved = true;
    }, { passive: true });
    btn.addEventListener('click', () => {
      if (moved) { moved = false; return; }
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!pressed));
      const txt = btn.querySelector('.v4-stone-hint-txt');
      if (txt) txt.textContent = !pressed ? 'Вид памятника' : 'Текстура камня';
      document.querySelectorAll('.v4-stone-hint.is-hint-pulse').forEach((h) => h.classList.remove('is-hint-pulse'));
    });
  });

  // 4. Live Cemetery Works Budget Filter (14 stone objects + 1 concrete object)
  const filterBtns = [...document.querySelectorAll('[data-work-filter]')];
  const workCards = [...document.querySelectorAll('.v4-work-card[data-work-group]')];
  const filterStatus = document.getElementById('gm-works-count');

  if (filterBtns.length && workCards.length) {
    const applyFilter = (group) => {
      let shown = 0;
      workCards.forEach((card) => {
        const groups = (card.dataset.workGroup || '').split(/\s+/);
        const match = group === 'all'
          ? !groups.includes('concrete-only')
          : groups.includes(group);
        card.hidden = !match;
        if (match) shown += 1;
      });
      filterBtns.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.workFilter === group));
      });
      if (filterStatus) {
        filterStatus.textContent = `Показано готовых работ: ${shown}`;
      }
    };
    filterBtns.forEach((b) => {
      b.addEventListener('click', () => applyFilter(b.dataset.workFilter));
    });
  }

  // 5. Friendly 4-Click Estimator (Open price range & matching real works BEFORE phone!)
  const BRANCHES = {
    single_ground: {
      range: '39 000 – 62 500 ₽ с установкой на кладбище',
      sub: 'Классический прямой памятник по акции без установки — 23 990 ₽ (с бесплатным хранением до весны). В готовых заказах за 39 000 – 62 500 ₽ уже учтены памятник из натурального гранита, надпись или портрет и установка.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-39000-640.webp', price: '39 000 ₽', title: 'Прямой гранитный памятник с надписью и установкой' },
        { img: '/granitmaster-preview/assets/gm-work-59000-640.webp', price: '59 000 ₽', title: 'Гранитный памятник с портретом, отсыпкой и установкой' },
        { img: '/granitmaster-preview/assets/gm-work-62500-640.webp', price: '62 500 ₽', title: 'Резной гранит с крестом, портретом и установкой' },
      ],
    },
    single_slab: {
      range: '72 500 – 129 000 ₽ на монолитной бетонной плите',
      sub: 'Лучшее решение, чтобы участок не проседал весной и не зарастал травой: прочная бетонная плита 15 см под весь участок с облицовкой керамогранитом или натуральным гранитом.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-72500-640.webp', price: '72 500 ₽', title: 'Комбинированный гранит с портретом и бетонной плитой 1,2×2,1 м' },
        { img: '/granitmaster-preview/assets/gm-work-99000-640.webp', price: '99 000 ₽', title: 'Компактный гранит и плита 1,2×2,1 м в натуральном граните' },
        { img: '/granitmaster-preview/assets/gm-work-129000-640.webp', price: '129 000 ₽', title: 'Фигурный гранит, плита 2,4×2,1 м в плитке, стол и скамья' },
      ],
    },
    family: {
      range: 'от 32 000 ₽ (двойной камень) · от 154 800 ₽ семейный участок',
      sub: 'Двойной горизонтальный памятник 70×90 см без монтажа — от 32 000 ₽. Полностью благоустроенный семейный участок на двоих на общей бетонной плите 3,0×2,4 м с установкой — от 154 800 ₽.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-kit-double-32000-640.webp', price: 'от 32 000 ₽', title: 'Двойной горизонтальный памятник 70×90 см' },
        { img: '/granitmaster-preview/assets/gm-work-154800-640.webp', price: '154 800 ₽', title: 'Два памятника с портретами на общей плите 3,0×2,4 м' },
        { img: '/granitmaster-preview/assets/gm-work-279000-640.webp', price: '279 000 ₽', title: 'Семейный участок со светлым гранитом, портретом в стекле и скамьёй' },
      ],
    },
    svo: {
      range: 'Индивидуальный расчёт · мемориалы с 3D-проектом 410 000 – 459 000+ ₽',
      sub: 'Подготовим строгий одиночный памятник или двухстельный мемориал с портретом в полный рост в стекле триплекс и бесплатным 3D-видом участка. Выдаём полный пакет документов для военкомата.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-3d-svo-plan-640.webp', price: 'Шаг 1 · Размеры', title: 'Точный чертёж стел и основания под участок' },
        { img: '/granitmaster-preview/assets/gm-3d-svo-render-640.webp', price: 'Шаг 2 · 3D-вид', title: 'Спокойное согласование каждой детали с семьёй' },
        { img: '/granitmaster-preview/assets/gm-3d-svo-photo-640.webp', price: '459 000 ₽ · Готово', title: 'Установленный двухстельный воинский мемориал' },
      ],
    },
    tilt: {
      range: 'Оценка на месте после осмотра уклона Николаем',
      sub: 'Если старый памятник наклонился после зимы, по фотографии цену не угадываем — Николай лично приедет посмотреть уклон участка, снимет стелу и надёжно переустановит на ровное основание.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-72500-640.webp', price: '72 500 ₽', title: 'Пример участка на надёжной бетонной плите 15 см' },
        { img: '/granitmaster-preview/assets/gm-work-94000-640.webp', price: '94 000 ₽', title: 'Обновлённый участок 2,1×2,4 м в нескользящем керамограните' },
      ],
    },
    economy: {
      range: '19 500 ₽ с табличкой и установкой',
      sub: 'Аккуратный бетонный памятник для строго ограниченного бюджета. Если хочется поставить камень на десятилетия, рядом покажем стартовый натуральный гранит по акции 23 990 ₽ (от 39 000 ₽ с установкой).',
      goal: 'lead_economy_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-19500-640.webp', price: '19 500 ₽', title: 'Бетонный памятник с крестом, табличкой и установкой' },
        { img: '/granitmaster-preview/assets/gm-work-39000-640.webp', price: '39 000 ₽', title: 'Для сравнения: памятник из натурального гранита с установкой' },
      ],
    },
  };

  const state = {
    step: 1,
    task: 'single',
    base: 'slab',
    portrait: 'engraving',
    place: 'Кладбище в Красноярске',
  };

  const stepPanels = [...document.querySelectorAll('[data-calc-step]')];
  const badgeEl = document.getElementById('v4-step-badge');
  const backBtn = document.getElementById('v4-calc-back');
  const nextBtn = document.getElementById('v4-calc-next');
  const resRange = document.getElementById('v4-res-range');
  const resDesc = document.getElementById('v4-res-desc');
  const resEx = document.getElementById('v4-res-examples');
  const calcSummaryField = document.getElementById('v4-calc-summary');
  const calcGoalField = document.getElementById('v4-calc-goal');

  const stepsForState = () => {
    if (state.task === 'economy') return [1, 4];
    if (state.task === 'tilt' || state.base === 'tilted') return [1, 2, 4];
    return [1, 2, 3, 4];
  };

  const currentBranch = () => {
    if (state.task === 'economy') return 'economy';
    if (state.task === 'svo') return 'svo';
    if (state.task === 'family') return 'family';
    if (state.task === 'tilt' || state.base === 'tilted') return 'tilt';
    if (state.base === 'ground') return 'single_ground';
    return 'single_slab';
  };

  const renderResult = () => {
    const b = BRANCHES[currentBranch()] || BRANCHES.single_slab;
    if (resRange) resRange.textContent = b.range;
    if (resDesc) resDesc.textContent = b.sub;
    if (resEx) {
      resEx.innerHTML = b.examples.map((ex) => `
        <article class="v4-mini-ex">
          <img src="${ex.img}" width="640" height="480" loading="lazy" decoding="async" alt="${ex.title}"/>
          <div><strong>${ex.price}</strong><span>${ex.title}</span></div>
        </article>
      `).join('');
    }
    if (calcSummaryField) {
      calcSummaryField.value = `Подбор на сайте: ${state.task}, основание: ${state.base}, портрет: ${state.portrait}, место: ${state.place} (${b.range})`;
    }
    if (calcGoalField) calcGoalField.value = b.goal;
  };

  const barFill = document.getElementById('v5-calc-bar-fill');
  const calcTabs = [...document.querySelectorAll('.v5-calc-tab[data-jump-step]')];
  let quizStartedTracked = false;
  let quizCompletedTracked = false;

  const syncCalc = () => {
    stepPanels.forEach((p) => { p.hidden = Number(p.dataset.calcStep) !== state.step; });
    const list = stepsForState();
    const pos = Math.max(1, list.indexOf(state.step) + 1);
    if (badgeEl) badgeEl.textContent = `Шаг ${state.step} из 4`;
    if (barFill) barFill.style.width = `${Math.min(100, Math.max(25, state.step * 25))}%`;
    calcTabs.forEach((tab) => {
      const s = Number(tab.dataset.jumpStep || 1);
      tab.classList.toggle('is-active', s === state.step);
      tab.classList.toggle('is-done', s < state.step);
    });
    if (backBtn) backBtn.hidden = pos <= 1;
    if (nextBtn) nextBtn.textContent = state.step === 4 ? 'Смотреть расчёт ниже ↓' : 'Далее →';
    renderResult();
  };

  calcTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.step = Number(tab.dataset.jumpStep || 1);
      syncCalc();
    });
  });

  document.querySelectorAll('[data-calc-field]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!quizStartedTracked) { quizStartedTracked = true; track('quiz_started'); }
      const f = btn.dataset.calcField;
      state[f] = btn.dataset.calcValue;
      document.querySelectorAll(`[data-calc-field="${f}"]`).forEach((s) => {
        s.setAttribute('aria-pressed', String(s === btn));
      });
      const list = stepsForState();
      const idx = list.indexOf(state.step);
      if (idx >= 0 && idx < list.length - 1) {
        state.step = list[idx + 1];
      }
      if (state.step === 4 && !quizCompletedTracked) {
        quizCompletedTracked = true;
        track('quiz_completed');
      }
      syncCalc();
    });
  });

  backBtn?.addEventListener('click', () => {
    const list = stepsForState();
    const idx = list.indexOf(state.step);
    if (idx > 0) { state.step = list[idx - 1]; syncCalc(); }
  });

  nextBtn?.addEventListener('click', () => {
    const list = stepsForState();
    const idx = list.indexOf(state.step);
    if (idx >= 0 && idx < list.length - 1) {
      state.step = list[idx + 1];
      syncCalc();
    } else {
      document.getElementById('v4-calc-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  document.querySelectorAll('[data-preset-calc]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const p = el.dataset.presetCalc;
      if (p === 'ground') { state.task = 'single'; state.base = 'ground'; }
      else if (p === 'slab') { state.task = 'single'; state.base = 'slab'; }
      else if (p === 'family') { state.task = 'family'; state.base = 'slab'; }
      else if (p === 'svo') { state.task = 'svo'; state.base = 'slab'; }
      else if (p === 'tilt') { state.task = 'tilt'; state.base = 'tilted'; }
      else if (p === 'economy') { state.task = 'economy'; }
      ['task', 'base'].forEach((f) => {
        document.querySelectorAll(`[data-calc-field="${f}"]`).forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.calcValue === state[f]));
        });
      });
      state.step = 4;
      syncCalc();
      document.getElementById('podbor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  syncCalc();

  // 6. Lead Forms Validation & Honest Thank-You Dialog
  const tyDialog = document.getElementById('thankyou-dialog');
  const tyIdSpan = document.getElementById('ty-lead-id');
  const tyChannelSpan = document.getElementById('ty-channel-label');
  const tyTgLink = document.getElementById('ty-tg-bridge');
  const tyMaxLink = document.getElementById('ty-max-bridge');
  const tySlotNote = document.getElementById('ty-slot-note');

  const cleanDigits = (v) => {
    const d = String(v || '').replace(/\D+/g, '');
    if (d.length === 10) return '7' + d;
    if (d.length === 11 && (d.startsWith('7') || d.startsWith('8'))) return '7' + d.slice(1);
    return '';
  };

  // Capture UTM & yclid for attribution inside /api/lead.php
  const getUtm = () => {
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'];
    const params = new URLSearchParams(window.location.search);
    const saved = (() => { try { return JSON.parse(sessionStorage.getItem('gm_utm') || '{}'); } catch { return {}; } })();
    let changed = false;
    keys.forEach((k) => {
      const v = params.get(k);
      if (v) { saved[k] = v; changed = true; }
    });
    if (changed) { try { sessionStorage.setItem('gm_utm', JSON.stringify(saved)); } catch {} }
    return saved;
  };
  getUtm();

  let formStartedTracked = false;
  let userEngaged = false;

  document.querySelectorAll('[data-pdf-guide]').forEach((a) => {
    a.addEventListener('click', () => track('pdf_guide_downloaded'));
  });

  document.querySelectorAll('.v4-lead-form').forEach((form) => {
    const phoneIn = form.querySelector('input[name="phone"]');
    const pdnIn = form.querySelector('input[name="pdn_consent"]');
    const phoneErr = form.querySelector('[data-err="phone"]');
    const pdnErr = form.querySelector('[data-err="pdn"]');
    const subBtn = form.querySelector('button[type="submit"]');

    const clear = () => {
      if (phoneErr) phoneErr.hidden = true;
      if (pdnErr) pdnErr.hidden = true;
    };
    phoneIn?.addEventListener('focus', () => {
      userEngaged = true;
      if (!formStartedTracked) { formStartedTracked = true; track('form_started'); }
    });
    phoneIn?.addEventListener('input', clear);
    pdnIn?.addEventListener('change', clear);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clear();
      const digits = cleanDigits(phoneIn?.value);
      if (!digits) {
        if (phoneErr) phoneErr.hidden = false;
        phoneIn?.focus();
        return;
      }
      if (!pdnIn?.checked) {
        if (pdnErr) pdnErr.hidden = false;
        pdnIn?.focus();
        return;
      }

      userEngaged = true;
      try { sessionStorage.setItem('gm_v5_retention_shown', '1'); } catch {}
      const channel = form.querySelector('input[name="channel"]:checked')?.value || 'В мессенджер MAX';
      const goal = form.querySelector('input[name="metrika_goal"]')?.value || 'lead_submitted';
      const extraGoal = form.querySelector('input[name="extra_goal"]')?.value || '';
      const sourceBlock = form.querySelector('input[name="source_block"]')?.value || 'homepage';
      const code = 'ГМ-' + String(Math.floor(1000 + Math.random() * 9000));

      if (subBtn) subBtn.disabled = true;
      let accepted = false;
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 2500);
        const res = await fetch('/api/lead.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: ctrl.signal,
          body: JSON.stringify({
            lead_id: code,
            phone: '+' + digits,
            name: (form.querySelector('input[name="name"]')?.value || '').trim(),
            channel,
            source_block: sourceBlock,
            page_url: window.location.pathname,
            utm: getUtm(),
            wishes: (form.querySelector('[name="wishes"]')?.value || '').trim(),
            summary: (form.querySelector('[name="calc_summary"]')?.value || '').trim(),
            pdn_consent: true,
            promo_consent: Boolean(form.querySelector('input[name="promo_consent"]')?.checked),
          }),
        });
        clearTimeout(t);
        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          if (data?.ok === true) {
            accepted = true;
            track(goal);
            if (extraGoal) track(extraGoal);
          }
        }
      } catch {}
      if (subBtn) subBtn.disabled = false;

      const parentDlg = form.closest('dialog');
      if (parentDlg?.open) parentDlg.close();

      if (tyIdSpan) tyIdSpan.textContent = '#' + code;
      if (tyChannelSpan) tyChannelSpan.textContent = channel;
      const anonMsg = encodeURIComponent(`Здравствуйте, Николай! Мой расчёт #${code} на сайте ГранитМастер.`);
      if (tyTgLink) tyTgLink.href = `${TG_BASE}?text=${anonMsg}`;
      if (tyMaxLink) tyMaxLink.href = MAX_BASE;
      const standBadge = document.getElementById('ty-stand-note');
      if (standBadge) standBadge.hidden = accepted;
      if (tyDialog && typeof tyDialog.showModal === 'function') tyDialog.showModal();
    });
  });

  document.querySelectorAll('[data-slot]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-slot]').forEach((s) => s.setAttribute('aria-pressed', String(s === b)));
      if (tySlotNote) {
        tySlotNote.textContent = `Удобное время («${b.dataset.slot}») отмечено.`;
        tySlotNote.hidden = false;
      }
    });
  });

  document.querySelectorAll('[data-close-ty]').forEach((b) => {
    b.addEventListener('click', () => { if (tyDialog?.open) tyDialog.close(); });
  });

  // 7. Quick 1-Field Lead Modal, Desktop Floating Pill & Gentle Retention Popup
  const quickDlg = document.getElementById('quick-lead-dialog');
  const retentionDlg = document.getElementById('smart-retention-dialog');
  const floatBtn = document.getElementById('v5-float-cta');
  const qlTitle = document.getElementById('ql-title');
  const qlSub = document.getElementById('ql-sub');
  const qlSource = document.getElementById('ql-source');
  const qlSummary = document.getElementById('ql-summary');

  document.querySelectorAll('[data-open-quick]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      userEngaged = true;
      const src = trigger.dataset.openQuick || 'quick_modal';
      if (qlTitle && trigger.dataset.quickTitle) qlTitle.textContent = trigger.dataset.quickTitle;
      if (qlSub && trigger.dataset.quickSub) qlSub.textContent = trigger.dataset.quickSub;
      if (qlSource) qlSource.value = src;
      if (qlSummary) qlSummary.value = `Быстрая форма (${src}): ${trigger.dataset.quickTitle || 'расчёт сметы 2026'}`;
      track('quick_form_opened');
      if (quickDlg && typeof quickDlg.showModal === 'function') quickDlg.showModal();
    });
  });

  [quickDlg, retentionDlg].forEach((dlg) => {
    if (!dlg) return;
    dlg.querySelectorAll('[data-close-modal]').forEach((b) => {
      b.addEventListener('click', () => { if (dlg.open) dlg.close(); });
    });
    dlg.addEventListener('click', (e) => {
      const rect = dlg.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
        if (dlg.open) dlg.close();
      }
    });
  });

  // 8. Smart Mobile Sticky Bar & Desktop Float Pill + Retention Timing (25s exit-intent PC / 55s + 45% scroll mobile, max 1x/session)
  const mobBar = document.querySelector('.mobile-action');
  const loadedAt = Date.now();
  let formVis = false;
  let maxRatio = 0;

  const currentRatio = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return window.scrollY / maxScroll;
  };

  const canShowRetention = () => {
    if (!retentionDlg || userEngaged || formVis) return false;
    if (document.querySelector('dialog[open]')) return false;
    try { if (sessionStorage.getItem('gm_v5_retention_shown') === '1') return false; } catch {}
    return true;
  };

  const openRetention = (force = false) => {
    if (!retentionDlg || typeof retentionDlg.showModal !== 'function') return;
    if (!force && !canShowRetention()) return;
    try { sessionStorage.setItem('gm_v5_retention_shown', '1'); } catch {}
    track('popup_shown');
    retentionDlg.showModal();
  };

  const isDesktop = () => window.innerWidth >= 960 && window.matchMedia('(pointer: fine)').matches;

  const syncBars = () => {
    const r = currentRatio();
    if (r > maxRatio) maxRatio = r;
    if (mobBar) {
      mobBar.classList.toggle('v19-action-hidden', !(r >= 0.14 && !formVis));
    }
    if (floatBtn) {
      floatBtn.classList.toggle('is-hidden', !(r >= 0.35 && !formVis));
    }
    if (!isDesktop() && (Date.now() - loadedAt) >= 55000 && maxRatio >= 0.45) {
      openRetention(false);
    }
  };

  const zones = ['#podbor', '#v4-calc-form-wrap', '#contacts', '#site-footer'].map((s) => document.querySelector(s)).filter(Boolean);
  if ('IntersectionObserver' in window && zones.length) {
    const vis = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { en.isIntersecting ? vis.add(en.target) : vis.delete(en.target); });
      formVis = vis.size > 0;
      syncBars();
    }, { threshold: 0.08 });
    zones.forEach((z) => io.observe(z));
  }
  window.addEventListener('scroll', syncBars, { passive: true });
  syncBars();

  // Desktop exit-intent: >= 25 seconds on page and >= 30% scrolled
  document.addEventListener('mouseout', (e) => {
    if (!isDesktop()) return;
    if (e.clientY <= 6 && !e.relatedTarget) {
      if ((Date.now() - loadedAt) >= 25000 && maxRatio >= 0.30) {
        openRetention(false);
      }
    }
  });

  // Mobile gentle bottom-sheet check after 55 seconds (only triggers if scrolled >= 45%)
  setTimeout(() => {
    if (!isDesktop() && maxRatio >= 0.45) {
      openRetention(false);
    }
  }, 55500);

  // Explicit preview flag for QA screenshots (?demo_popup=1)
  if (new URLSearchParams(window.location.search).get('demo_popup') === '1') {
    setTimeout(() => openRetention(true), 250);
  }
})();
