(() => {
  'use strict';

  const TG_BASE = 'https://t.me/Propamyatt';
  const MAX_BASE = 'https://max.ru/u/f9LHodD0cOI6-hne9Z6NyxtyfuGJ4Bj68QRPIFWhKhix7OLCXuSNkWGtgCU';

  const track = (goal) => {
    if (typeof window.GMTrack === 'function') {
      try { window.GMTrack(goal); } catch {}
    }
  };

  // 1. Interactive Mini-Gallery Switcher inside the 3 Base Starter Cards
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

  // 2. Unified Premium Native-Snap Swipe Carousel Controller
  //    (used for Complex Turnkey Offers, Mobile Base Forms, and Genuine 2GIS Screenshots)
  function initCarousel({ trackId, cardSel, prevId, nextId, dotsId, pagerId, itemNoun }) {
    const el = document.getElementById(trackId);
    if (!el) return;
    const cards = [...el.querySelectorAll(cardSel)];
    if (!cards.length) return;
    const prevBtn = prevId ? document.getElementById(prevId) : null;
    const nextBtn = nextId ? document.getElementById(nextId) : null;
    const dotsWrap = dotsId ? document.getElementById(dotsId) : null;
    const dots = dotsWrap ? [...dotsWrap.querySelectorAll('button[data-slide-idx]')] : [];
    const pager = pagerId ? document.getElementById(pagerId) : null;
    const stage = el.closest('[data-swipe-stage]');

    const stepPx = () => {
      const first = cards[0];
      if (!first) return 340;
      const cs = getComputedStyle(el);
      const gap = parseFloat(cs.columnGap || cs.gap || '16') || 16;
      return first.getBoundingClientRect().width + gap;
    };

    const sync = () => {
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const step = Math.max(1, stepPx());
      const maxIdx = Math.max(0, cards.length - 1);
      const atStart = el.scrollLeft <= 6;
      const atEnd = maxScroll > 0 && el.scrollLeft >= maxScroll - 10;
      const idx = maxScroll <= 2
        ? 0
        : (atEnd ? maxIdx : Math.min(maxIdx, Math.max(0, Math.round(el.scrollLeft / step))));

      dots.forEach((d, i) => {
        const active = i === idx;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-selected', String(active));
      });
      if (prevBtn) prevBtn.disabled = atStart;
      if (nextBtn) nextBtn.disabled = atEnd || maxScroll <= 2;
      if (stage) {
        stage.classList.toggle('is-scrolled-start', atStart);
        stage.classList.toggle('is-scrolled-end', atEnd || maxScroll <= 2);
      }
      if (pager) {
        const touch = window.matchMedia('(pointer: coarse)').matches;
        const verb = touch ? 'Свайпайте вбок' : 'Листайте';
        pager.textContent = `${itemNoun} ${idx + 1} из ${cards.length} · ${verb} ← →`;
      }
    };

    prevBtn?.addEventListener('click', () => {
      el.scrollBy({ left: -stepPx(), behavior: 'smooth' });
    });
    nextBtn?.addEventListener('click', () => {
      el.scrollBy({ left: stepPx(), behavior: 'smooth' });
    });
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.slideIdx || 0);
        el.scrollTo({ left: idx * stepPx(), behavior: 'smooth' });
      });
    });

    // Smooth keyboard arrow navigation when track is focused
    el.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); el.scrollBy({ left: stepPx(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); el.scrollBy({ left: -stepPx(), behavior: 'smooth' }); }
    });

    // Subtle pointer drag on mouse desktops (never interferes with touch inertia or buttons/links)
    let dragging = false;
    let dragged = false;
    let startX = 0;
    let startLeft = 0;
    el.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || el.scrollWidth <= el.clientWidth + 4) return;
      if (e.target.closest('a, button, input, select, textarea')) return;
      dragging = true;
      dragged = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
      el.classList.add('is-dragging');
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) dragged = true;
      el.scrollLeft = startLeft - dx;
    });
    window.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove('is-dragging');
      if (dragged) {
        setTimeout(() => { dragged = false; }, 50);
      }
    });

    let rafId = 0;
    el.addEventListener('scroll', () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        sync();
      });
    }, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    sync();
  }

  initCarousel({
    trackId: 'v6-offers-track',
    cardSel: '.v4-offer-card',
    prevId: null,
    nextId: null,
    dotsId: 'v6-offers-dots',
    pagerId: 'v6-offers-pager',
    itemNoun: 'Модель',
  });

  initCarousel({
    trackId: 'v6-complex-track',
    cardSel: '.v6-pkg-card',
    prevId: 'v6-complex-prev',
    nextId: 'v6-complex-next',
    dotsId: 'v6-complex-dots',
    pagerId: 'v6-complex-pager',
    itemNoun: 'Комплект',
  });

  initCarousel({
    trackId: 'v4-2gis-track',
    cardSel: '.v4-2gis-shot-card',
    prevId: 'v4-2gis-prev',
    nextId: 'v4-2gis-next',
    dotsId: 'v5-2gis-dots',
    pagerId: 'v5-2gis-pager',
    itemNoun: 'Отзыв',
  });

  // 3. Stone Breed Full-Stele <-> Macro Grain Toggle (starts on stele; ignores accidental vertical swipe)
  document.querySelectorAll('.v4-stone-btn').forEach((btn) => {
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

  // 4. Live Cemetery Works Budget Filter (21 stone/3D objects + 1 concrete object) + "Show all" toggle
  const filterBtns = [...document.querySelectorAll('[data-work-filter]')];
  const workCards = [...document.querySelectorAll('.v4-work-card[data-work-group]')];
  const filterStatus = document.getElementById('gm-works-count');
  const toggleMoreBtn = document.getElementById('v6-works-more');

  if (filterBtns.length && workCards.length) {
    let currentGroup = 'all';
    let expandedAll = !toggleMoreBtn; // On /nashi-raboty/ show all immediately

    const applyFilter = (group, expand = expandedAll) => {
      currentGroup = group;
      expandedAll = expand;
      let matchedTotal = 0;
      let shown = 0;
      workCards.forEach((card) => {
        const groups = (card.dataset.workGroup || '').split(/\s+/);
        const isMatch = group === 'all'
          ? !groups.includes('concrete-only')
          : groups.includes(group);
        if (!isMatch) {
          card.hidden = true;
          return;
        }
        matchedTotal += 1;
        const isExtra = card.dataset.workExtra === '1';
        const hideExtra = group === 'all' && !expandedAll && isExtra;
        card.hidden = hideExtra;
        if (!hideExtra) shown += 1;
      });
      filterBtns.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.workFilter === group));
      });
      if (toggleMoreBtn) {
        const remaining = matchedTotal - shown;
        if (group === 'all' && remaining > 0) {
          toggleMoreBtn.hidden = false;
          toggleMoreBtn.textContent = `Показать все ${matchedTotal} работ из гранита (+${remaining})`;
        } else if (group === 'all' && expandedAll && workCards.some((c) => c.dataset.workExtra === '1')) {
          toggleMoreBtn.hidden = false;
          toggleMoreBtn.textContent = 'Свернуть до главных 9 работ';
        } else {
          toggleMoreBtn.hidden = true;
        }
      }
      if (filterStatus) {
        filterStatus.textContent = `Показано готовых работ: ${shown}`;
      }
    };

    filterBtns.forEach((b) => {
      b.addEventListener('click', () => applyFilter(b.dataset.workFilter, b.dataset.workFilter !== 'all' ? true : expandedAll));
    });
    toggleMoreBtn?.addEventListener('click', () => {
      applyFilter('all', !expandedAll);
    });
    applyFilter('all', !toggleMoreBtn);
  }

  // 5. Friendly 4-Click Estimator (Open price range & matching real works BEFORE phone!)
  const BRANCHES = {
    single_ground: {
      range: '39 000 – 62 500 ₽ с установкой на кладбище',
      sub: 'Прямой гранит по акции без монтажа — 23 990 ₽ (хранение 0 ₽). В заказах 39 000 – 62 500 ₽ уже учтены памятник, оформление и установка.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-39000-640.webp', price: '39 000 ₽', title: 'Прямой гранит с надписью и установкой' },
        { img: '/granitmaster-preview/assets/gm-work-59000-640.webp', price: '59 000 ₽', title: 'Гранит с портретом и отсыпкой' },
        { img: '/granitmaster-preview/assets/gm-work-62500-640.webp', price: '62 500 ₽', title: 'Резной гранит с крестом и портретом' },
      ],
    },
    single_slab: {
      range: '72 500 – 159 900 ₽ на монолитной бетонной плите',
      sub: 'Плита 15 см защищает от проседания и травы — можно оставить в бетоне или облицевать керамогранитом либо натуральным гранитом.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-72500-640.webp', price: '72 500 ₽', title: 'Комбинированный гранит + плита 1,2×2,1 м' },
        { img: '/granitmaster-preview/assets/gm-work-124900-640.webp', price: '124 900 ₽', title: 'Плита 2,1×2,4 м в плитке, уголки и лавка' },
        { img: '/granitmaster-preview/assets/gm-work-159900-granit-640.webp', price: '159 900 ₽', title: 'Плита 2,1×2,4 м в граните + лавка' },
      ],
    },
    family: {
      range: 'от 32 000 ₽ (камень) · от 154 800 ₽ семейный участок',
      sub: 'Двойная горизонтальная стела 70×90 см без монтажа — от 32 000 ₽. Полностью благоустроенный участок на двоих под ключ — от 154 800 до 319 000 ₽.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-kit-double-32000-640.webp', price: 'от 32 000 ₽', title: 'Двойной горизонтальный памятник 70×90 см' },
        { img: '/granitmaster-preview/assets/gm-work-154800-640.webp', price: '154 800 ₽', title: '2 памятника на общей плите 3,0×2,4 м' },
        { img: '/granitmaster-preview/assets/gm-work-319000-640.webp', price: '319 000 ₽', title: 'Плита 3,0×2,4 м в граните, ограда, стол и лавка' },
      ],
    },
    svo: {
      range: '410 000 – 1 000 000 ₽ · воинские мемориалы с 3D',
      sub: 'Одиночные и двухстельные комплексы с портретом в стекле, фрезеровкой и 3D-видом участка. Полный пакет документов для военкомата.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-410000-640.webp', price: '410 000 ₽', title: 'Стела 160×70 см с цветным портретом' },
        { img: '/granitmaster-preview/assets/gm-3d-svo-photo-640.webp', price: '459 000 ₽', title: '2 стелы 140 см в стекле по 3D-проекту' },
        { img: '/granitmaster-preview/assets/gm-work-590000-soldier-640.webp', price: '590 000 ₽', title: '180×90 см с фрезеровкой и гранитным забором' },
      ],
    },
    tilt: {
      range: 'Точная оценка после осмотра уклона на месте',
      sub: 'Николай лично приедет посмотреть уклон земли, снимет старую стелу и надёжно переустановит на ровное бетонное основание.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-72500-640.webp', price: '72 500 ₽', title: 'Участок на монолитной бетонной плите 15 см' },
        { img: '/granitmaster-preview/assets/gm-work-94000-640.webp', price: '94 000 ₽', title: 'Обновлённый участок 2,1×2,4 м в керамограните' },
      ],
    },
    economy: {
      range: '19 500 ₽ с табличкой и установкой',
      sub: 'Бетонный памятник для строго ограниченного бюджета. Рядом для сравнения — натуральный гранит по акции 23 990 ₽ (от 39 000 ₽ с установкой).',
      goal: 'lead_economy_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-19500-640.webp', price: '19 500 ₽', title: 'Бетонный памятник с табличкой и установкой' },
        { img: '/granitmaster-preview/assets/gm-work-39000-640.webp', price: '39 000 ₽', title: 'Для сравнения: гранит с установкой' },
      ],
    },
  };

  const stepPanels = [...document.querySelectorAll('[data-calc-step]')];
  if (stepPanels.length) {
    const state = {
      step: 1,
      task: 'single',
      base: 'slab',
      portrait: 'engraving',
      place: 'Кладбище в Красноярске',
    };
    const badgeEl = document.getElementById('v4-step-badge');
    const backBtn = document.getElementById('v4-calc-back');
    const nextBtn = document.getElementById('v4-calc-next');
    const resRange = document.getElementById('v4-res-range');
    const resDesc = document.getElementById('v4-res-desc');
    const resEx = document.getElementById('v4-res-examples');
    const calcSummaryField = document.getElementById('v4-calc-summary');
    const calcGoalField = document.getElementById('v4-calc-goal');
    const barFill = document.getElementById('v5-calc-bar-fill');
    const calcTabs = [...document.querySelectorAll('.v5-calc-tab[data-jump-step]')];
    let quizStartedTracked = false;
    let quizCompletedTracked = false;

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
        if (idx >= 0 && idx < list.length - 1) state.step = list[idx + 1];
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
  }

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

  // 7. Quick 1-Field Lead Modal (works on homepage, /nashi-raboty/, and inner catalog pages!)
  const quickDlg = document.getElementById('quick-lead-dialog');
  const retentionDlg = document.getElementById('smart-retention-dialog');
  const floatBtn = document.getElementById('v5-float-cta');
  const qlTitle = document.getElementById('ql-title');
  const qlSub = document.getElementById('ql-sub');
  const qlSource = document.getElementById('ql-source');
  const qlSummary = document.getElementById('ql-summary');
  const qlGoal = document.getElementById('ql-goal');

  document.querySelectorAll('[data-open-quick]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      userEngaged = true;
      const src = trigger.dataset.openQuick || 'quick_modal';
      if (qlTitle && trigger.dataset.quickTitle) qlTitle.textContent = trigger.dataset.quickTitle;
      if (qlSub && trigger.dataset.quickSub) qlSub.textContent = trigger.dataset.quickSub;
      if (qlSource) qlSource.value = src;
      if (qlGoal) qlGoal.value = trigger.dataset.quickGoal || 'lead_submitted';
      if (qlSummary) qlSummary.value = trigger.dataset.quickSummary || `Быстрая форма (${src}): ${trigger.dataset.quickTitle || 'расчёт сметы 2026'}`;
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

  // 8. Smart Mobile Sticky Bar & Desktop Float Pill + Gentle Retention Popup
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
    if (mobBar && document.body.dataset.page === 'homepage') {
      mobBar.classList.toggle('v19-action-hidden', !(r >= 0.14 && !formVis));
    }
    if (floatBtn) {
      floatBtn.classList.toggle('is-hidden', !(r >= 0.32 && !formVis));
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

  document.addEventListener('mouseout', (e) => {
    if (!isDesktop()) return;
    if (e.clientY <= 6 && !e.relatedTarget) {
      if ((Date.now() - loadedAt) >= 25000 && maxRatio >= 0.30) {
        openRetention(false);
      }
    }
  });

  setTimeout(() => {
    if (!isDesktop() && maxRatio >= 0.45) {
      openRetention(false);
    }
  }, 55500);

  if (new URLSearchParams(window.location.search).get('demo_popup') === '1') {
    setTimeout(() => openRetention(true), 250);
  }
})();
