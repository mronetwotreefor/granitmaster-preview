(() => {
  'use strict';

  const TG_BASE = 'https://t.me/Propamyatt';
  const MAX_BASE = 'https://max.ru/u/f9LHodD0cOI6-hne9Z6NyxtyfuGJ4Bj68QRPIFWhKhix7OLCXuSNkWGtgCU';

  const track = (goal) => {
    if (typeof window.GMTrack === 'function') {
      try { window.GMTrack(goal); } catch {}
    }
  };

  // =========================================================================
  // 1. SAFE SCROLL-REVEAL (never permanently hides content)
  // =========================================================================
  const revealEls = [...document.querySelectorAll('[data-reveal]')];
  const noAnim = new URLSearchParams(window.location.search).get('no_anim') === '1'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealEls.length && !noAnim && 'IntersectionObserver' in window) {
    const vh = window.innerHeight || 900;
    const pending = [];
    revealEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.96) {
        el.classList.add('is-revealed');
      } else {
        el.classList.add('will-reveal');
        pending.push(el);
      }
    });
    if (pending.length) {
      const rio = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting || en.boundingClientRect.top < window.innerHeight * 0.98) {
            en.target.classList.add('is-revealed');
            en.target.classList.remove('will-reveal');
            rio.unobserve(en.target);
          }
        });
      }, { threshold: 0.04, rootMargin: '0px 0px 40px 0px' });
      pending.forEach((el) => rio.observe(el));

      const sweepVisible = () => {
        const limit = (window.innerHeight || 900) * 1.06;
        pending.forEach((el) => {
          if (el.classList.contains('will-reveal') && el.getBoundingClientRect().top < limit) {
            el.classList.add('is-revealed');
            el.classList.remove('will-reveal');
            rio.unobserve(el);
          }
        });
      };
      window.addEventListener('scroll', sweepVisible, { passive: true });
      window.addEventListener('hashchange', () => setTimeout(sweepVisible, 60));
    }
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  // =========================================================================
  // 2. HERO 3-SLIDE INTERACTIVE SHOWCASE (manual, smooth, mobile-friendly)
  // =========================================================================
  const heroTrack = document.getElementById('v8-hero-track');
  if (heroTrack) {
    const slides = [...heroTrack.querySelectorAll('.v8-hero-slide')];
    const tabs = [...document.querySelectorAll('[data-hero-tab]')];
    const prev = document.getElementById('v8-hero-prev');
    const next = document.getElementById('v8-hero-next');
    let curSlide = 0;

    const slideW = () => Math.max(1, heroTrack.clientWidth);
    const syncHero = () => {
      const idx = Math.min(slides.length - 1, Math.max(0, Math.round(heroTrack.scrollLeft / slideW())));
      curSlide = idx;
      tabs.forEach((t, i) => {
        const active = i === idx;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (prev) prev.disabled = idx <= 0;
      if (next) next.disabled = idx >= slides.length - 1;
    };
    const goHero = (idx) => {
      const target = Math.min(slides.length - 1, Math.max(0, idx));
      curSlide = target;
      heroTrack.scrollTo({ left: target * slideW(), behavior: 'smooth' });
      syncHero();
    };
    prev?.addEventListener('click', () => goHero(curSlide - 1));
    next?.addEventListener('click', () => goHero(curSlide + 1));
    tabs.forEach((t) => t.addEventListener('click', () => goHero(Number(t.dataset.heroTab || 0))));

    let hRaf = 0;
    heroTrack.addEventListener('scroll', () => {
      if (hRaf) return;
      hRaf = requestAnimationFrame(() => { hRaf = 0; syncHero(); });
    }, { passive: true });
    window.addEventListener('resize', () => {
      heroTrack.scrollLeft = curSlide * slideW();
      syncHero();
    }, { passive: true });

    const reqSlide = new URLSearchParams(window.location.search).get('slide');
    if (reqSlide && ['1', '2', '3'].includes(reqSlide)) {
      setTimeout(() => goHero(Number(reqSlide) - 1), 60);
    } else {
      syncHero();
    }
  }

  // =========================================================================
  // 3. PROPRIETARY 23 990 ₽ / 39 000 ₽ KIT TOGGLE
  // =========================================================================
  const kitCard = document.getElementById('v8-promo-kit');
  if (kitCard) {
    const modeBtns = [...kitCard.querySelectorAll('[data-kit-mode]')];
    const imgEl = kitCard.querySelector('[data-kit-img]');
    const priceEl = kitCard.querySelector('[data-kit-price]');
    const subEl = kitCard.querySelector('[data-kit-sub]');
    const specsEl = kitCard.querySelector('[data-kit-specs]');
    const ctaBtn = kitCard.querySelector('[data-kit-cta]');

    const KIT_DATA = {
      stone: {
        img: '/granitmaster-preview/assets/gm-cutout-classic.webp',
        cover: false,
        price: '23 990 ₽',
        sub: 'Комплект натурального гранита 100 см · хранение 0 ₽',
        specs: ['Полированная стела 100×50×5 см', 'Тумба и цветник в комплекте', 'Фиксация закупочной цены 2026 года'],
        cta: 'Зафиксировать 23 990 ₽',
        title: 'Зафиксировать акцию: гранит 100 см за 23 990 ₽',
      },
      installed: {
        img: '/granitmaster-preview/assets/gm-v8-work-39000-1-640.webp',
        cover: true,
        price: 'от 39 000 ₽',
        sub: 'С надписью, доставкой и установкой на кладбище',
        specs: ['Стела 100×50×5 см, тумба и цветник', 'Гравировка имени и дат', 'Доставка, пропуск 0 ₽ и монтаж'],
        cta: 'Рассчитать под ключ от 39 000 ₽',
        title: 'Расчёт памятника с установкой от 39 000 ₽',
      },
    };

    modeBtns.forEach((b) => {
      b.addEventListener('click', () => {
        const d = KIT_DATA[b.dataset.kitMode] || KIT_DATA.stone;
        modeBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        if (imgEl) {
          imgEl.src = d.img;
          imgEl.classList.toggle('is-cover', d.cover);
        }
        if (priceEl) priceEl.textContent = d.price;
        if (subEl) subEl.textContent = d.sub;
        if (specsEl) specsEl.innerHTML = d.specs.map((s) => `<li>${s}</li>`).join('');
        if (ctaBtn) {
          ctaBtn.textContent = d.cta;
          ctaBtn.dataset.quickTitle = d.title;
        }
      });
    });
  }

  // =========================================================================
  // 4. INSIDE-CARD MULTI-PHOTO GALLERIES (Starter forms + Work Stories)
  // =========================================================================
  document.querySelectorAll('[data-card-gallery]').forEach((card) => {
    const mainImg = card.querySelector('[data-gallery-main]');
    const badgeEl = card.querySelector('[data-gallery-tag]');
    const thumbs = [...card.querySelectorAll('[data-gallery-thumb]')];
    const prevBtn = card.querySelector('[data-gallery-prev]');
    const nextBtn = card.querySelector('[data-gallery-next]');
    if (!mainImg || !thumbs.length) return;
    let idx = 0;

    const show = (nextIdx) => {
      idx = (nextIdx + thumbs.length) % thumbs.length;
      const btn = thumbs[idx];
      if (!btn) return;
      mainImg.src = btn.dataset.src || mainImg.src;
      mainImg.srcset = btn.dataset.srcset || '';
      if (btn.dataset.alt) mainImg.alt = btn.dataset.alt;
      mainImg.classList.toggle('is-photo-mode', btn.dataset.mode === 'photo');
      if (badgeEl && btn.dataset.tag) badgeEl.textContent = btn.dataset.tag;
      thumbs.forEach((t, i) => t.setAttribute('aria-pressed', String(i === idx)));
    };
    thumbs.forEach((btn, i) => btn.addEventListener('click', () => show(i)));
    prevBtn?.addEventListener('click', (e) => { e.stopPropagation(); show(idx - 1); });
    nextBtn?.addEventListener('click', (e) => { e.stopPropagation(); show(idx + 1); });
  });

  // =========================================================================
  // 5. MULTI-PHOTO WORK PROJECT MODAL (#work-gallery-dialog)
  //    Clicking ANY work card opens full-aspect multi-angle / 3D gallery!
  // =========================================================================
  const wgDlg = document.getElementById('work-gallery-dialog');
  const wgDataEl = document.getElementById('gm-works-gallery-data');
  let wgMap = {};
  if (wgDataEl) {
    try { wgMap = JSON.parse(wgDataEl.textContent || '{}'); } catch {}
  }

  if (wgDlg) {
    const wgImg = document.getElementById('wg-main-img');
    const wgTag = document.getElementById('wg-tag');
    const wgCounter = document.getElementById('wg-counter');
    const wgCap = document.getElementById('wg-caption');
    const wgThumbs = document.getElementById('wg-thumbs');
    const wgPrev = document.getElementById('wg-prev');
    const wgNext = document.getElementById('wg-next');
    const wgBadge = document.getElementById('wg-badge');
    const wgTitle = document.getElementById('wg-title');
    const wgPrice = document.getElementById('wg-price');
    const wgKind = document.getElementById('wg-kind');
    const wgDesc = document.getElementById('wg-desc');
    const wgFacts = document.getElementById('wg-facts');
    const wgCalcBtn = document.getElementById('wg-calc-btn');

    let curPhotos = [];
    let curIdx = 0;

    const renderPhoto = (nextIdx) => {
      if (!curPhotos.length) return;
      curIdx = (nextIdx + curPhotos.length) % curPhotos.length;
      const item = curPhotos[curIdx];
      if (wgImg) {
        wgImg.src = item.full || item.s960 || item.s640;
        wgImg.alt = item.cap || '';
      }
      if (wgTag) wgTag.textContent = item.chip || 'Фото работы';
      if (wgCounter) wgCounter.textContent = `${curIdx + 1} / ${curPhotos.length}`;
      if (wgCap) wgCap.textContent = item.cap || '';
      const multi = curPhotos.length > 1;
      if (wgPrev) wgPrev.hidden = !multi;
      if (wgNext) wgNext.hidden = !multi;
      if (wgThumbs) {
        wgThumbs.querySelectorAll('.v8-wg-thumb').forEach((tb, i) => tb.setAttribute('aria-pressed', String(i === curIdx)));
      }
    };

    const openWorkModal = (workId, startIndex = 0) => {
      const w = wgMap[workId];
      if (!w || !w.photos?.length) return;
      curPhotos = w.photos;
      if (wgBadge) wgBadge.textContent = w.badge || 'Готовая работа';
      if (wgTitle) wgTitle.textContent = w.title || '';
      if (wgPrice) wgPrice.textContent = w.price || '';
      if (wgKind) wgKind.textContent = w.kindNote || 'пример выполненного заказа';
      if (wgDesc) wgDesc.textContent = w.desc || '';
      if (wgFacts) {
        wgFacts.innerHTML = (w.facts || []).map((f) => `<li>${f}</li>`).join('');
      }
      if (wgThumbs) {
        wgThumbs.hidden = curPhotos.length <= 1;
        wgThumbs.innerHTML = curPhotos.map((p, i) => `
          <button type="button" class="v8-wg-thumb" data-wg-idx="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">
            <img src="${p.s640}" width="160" height="120" loading="lazy" alt=""/>
            <span>${p.chip}</span>
          </button>
        `).join('');
        wgThumbs.querySelectorAll('[data-wg-idx]').forEach((b) => {
          b.addEventListener('click', () => renderPhoto(Number(b.dataset.wgIdx || 0)));
        });
      }
      if (wgCalcBtn) {
        wgCalcBtn.dataset.quickTitle = `Рассчитать похожий: ${w.price}`;
        wgCalcBtn.dataset.quickSub = `${w.title}. Укажите номер — уточним размеры участка и подготовим смету.`;
        wgCalcBtn.dataset.quickSummary = `Готовая работа: ${w.title} (${w.price})`;
        wgCalcBtn.dataset.quickGoal = w.goal || 'lead_submitted';
      }
      renderPhoto(startIndex);
      if (typeof wgDlg.showModal === 'function') wgDlg.showModal();
    };

    wgPrev?.addEventListener('click', () => renderPhoto(curIdx - 1));
    wgNext?.addEventListener('click', () => renderPhoto(curIdx + 1));
    wgDlg.querySelectorAll('[data-close-wg]').forEach((b) => b.addEventListener('click', () => wgDlg.close()));
    wgDlg.addEventListener('click', (e) => {
      if (e.target === wgDlg) wgDlg.close();
    });
    wgDlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') renderPhoto(curIdx - 1);
      if (e.key === 'ArrowRight') renderPhoto(curIdx + 1);
    });
    wgCalcBtn?.addEventListener('click', () => {
      if (wgDlg.open) wgDlg.close();
    });

    document.querySelectorAll('[data-open-work]').forEach((el) => {
      el.addEventListener('click', () => {
        openWorkModal(el.dataset.openWork, Number(el.dataset.workSlide || 0));
      });
    });
  }

  // =========================================================================
  // 6. CAROUSELS (Turnkey 6 packages + 2GIS screenshots)
  // =========================================================================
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

    const stepPx = () => {
      const first = cards[0];
      if (!first) return 340;
      const cs = getComputedStyle(el);
      const gap = parseFloat(cs.columnGap || cs.gap || '18') || 18;
      return first.getBoundingClientRect().width + gap;
    };
    const sync = () => {
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const step = Math.max(1, stepPx());
      const maxIdx = Math.max(0, cards.length - 1);
      const atStart = el.scrollLeft <= 6;
      const atEnd = maxScroll > 0 && el.scrollLeft >= maxScroll - 10;
      const idx = maxScroll <= 2 ? 0 : (atEnd ? maxIdx : Math.min(maxIdx, Math.max(0, Math.round(el.scrollLeft / step))));
      dots.forEach((d, i) => {
        d.classList.toggle('is-active', i === idx);
        d.setAttribute('aria-selected', String(i === idx));
      });
      if (prevBtn) prevBtn.disabled = atStart;
      if (nextBtn) nextBtn.disabled = atEnd || maxScroll <= 2;
      if (pager) {
        const touch = window.matchMedia('(pointer: coarse)').matches;
        pager.textContent = `${itemNoun} ${idx + 1} из ${cards.length} · ${touch ? 'листайте вбок' : 'листайте или тяните'} ← →`;
      }
    };
    prevBtn?.addEventListener('click', () => el.scrollBy({ left: -stepPx(), behavior: 'smooth' }));
    nextBtn?.addEventListener('click', () => el.scrollBy({ left: stepPx(), behavior: 'smooth' }));
    dots.forEach((dot) => dot.addEventListener('click', () => el.scrollTo({ left: Number(dot.dataset.slideIdx || 0) * stepPx(), behavior: 'smooth' })));

    let dragging = false, startX = 0, startLeft = 0;
    el.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || el.scrollWidth <= el.clientWidth + 4 || e.target.closest('a, button, input')) return;
      dragging = true; startX = e.clientX; startLeft = el.scrollLeft; el.classList.add('is-dragging');
    });
    window.addEventListener('mousemove', (e) => { if (dragging) el.scrollLeft = startLeft - (e.clientX - startX); });
    window.addEventListener('mouseup', () => { if (dragging) { dragging = false; el.classList.remove('is-dragging'); } });

    let rafId = 0;
    el.addEventListener('scroll', () => { if (!rafId) rafId = requestAnimationFrame(() => { rafId = 0; sync(); }); }, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    sync();
  }

  initCarousel({ trackId: 'v8-complex-track', cardSel: '.v8-pkg-card', prevId: 'v8-complex-prev', nextId: 'v8-complex-next', dotsId: 'v8-complex-dots', pagerId: 'v8-complex-pager', itemNoun: 'Комплект' });
  initCarousel({ trackId: 'v8-2gis-track', cardSel: '.v8-2gis-card', prevId: 'v8-2gis-prev', nextId: 'v8-2gis-next', dotsId: 'v8-2gis-dots', pagerId: 'v8-2gis-pager', itemNoun: 'Отзыв' });

  // =========================================================================
  // 7. STONES TOGGLE + EXPAND ALL 17 SAMPLES + 22 WORKS FILTER
  // =========================================================================
  document.querySelectorAll('.v8-stone-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!pressed));
      const txt = btn.querySelector('.v8-stone-hint-txt');
      if (txt) txt.textContent = !pressed ? 'Вид стелы' : 'Срез вблизи';
    });
  });

  const stones17Toggle = document.getElementById('v8-toggle-stones17');
  const stones17Wrap = document.getElementById('v8-stones17-drawer');
  if (stones17Toggle && stones17Wrap) {
    stones17Toggle.addEventListener('click', () => {
      const opening = stones17Wrap.hidden;
      stones17Wrap.hidden = !opening;
      stones17Toggle.setAttribute('aria-expanded', String(opening));
      stones17Toggle.textContent = opening ? 'Скрыть дополнительные образцы ↑' : 'Показать все 17 образцов камня прямо здесь ↓';
    });
  }

  const allWorksToggle = document.getElementById('v8-toggle-all-works');
  const allWorksWrap = document.getElementById('v8-all-works-drawer');
  if (allWorksToggle && allWorksWrap) {
    allWorksToggle.addEventListener('click', () => {
      const opening = allWorksWrap.hidden;
      allWorksWrap.hidden = !opening;
      allWorksToggle.setAttribute('aria-expanded', String(opening));
      allWorksToggle.textContent = opening ? 'Свернуть полный список работ ↑' : 'Открыть все 22 работы с фильтром по бюджету прямо здесь ↓';
    });
  }

  const filterBtns = [...document.querySelectorAll('[data-work-filter]')];
  const workCards = [...document.querySelectorAll('.v8-work-card[data-work-group]')];
  const filterStatus = document.getElementById('gm-works-count');
  if (filterBtns.length && workCards.length) {
    const applyFilter = (group) => {
      let shown = 0;
      workCards.forEach((card) => {
        const groups = (card.dataset.workGroup || '').split(/\s+/);
        const match = group === 'all' ? !groups.includes('concrete-only') : groups.includes(group);
        card.hidden = !match;
        if (match) shown += 1;
      });
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.workFilter === group)));
      if (filterStatus) filterStatus.textContent = `Показано работ: ${shown}`;
    };
    filterBtns.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.workFilter)));
    applyFilter('all');
  }

  // =========================================================================
  // 8. OPEN 4-STEP ESTIMATOR (Partial Gate — instant range & real v8 photos!)
  // =========================================================================
  const BRANCHES = {
    single_ground: {
      range: '39 000 – 62 500 ₽ с установкой на кладбище',
      sub: 'Прямой гранит 100 см по акции без монтажа — 23 990 ₽ (хранение 0 ₽). В заказах 39 000 – 62 500 ₽ учтены памятник, оформление и установка.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-v8-work-39000-1-640.webp', price: '39 000 ₽', title: 'Прямой гранит с надписью и установкой' },
        { img: '/granitmaster-preview/assets/gm-v8-work-59000-1-640.webp', price: '59 000 ₽', title: 'Гранит с портретом и отсыпкой' },
        { img: '/granitmaster-preview/assets/gm-v8-work-62500-1-640.webp', price: '62 500 ₽', title: 'Резной гранит с крестом и портретом' },
      ],
    },
    single_slab: {
      range: '72 500 – 159 900 ₽ на монолитной бетонной плите',
      sub: 'Армированная плита 15 см защищает от проседания грунта и травы. Можно оставить в бетоне или облицевать керамогранитом либо гранитом.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-v8-work-72500-1-640.webp', price: '72 500 ₽', title: 'Комбинированный гранит + плита 1,2×2,1 м' },
        { img: '/granitmaster-preview/assets/gm-v8-work-124900-1-640.webp', price: '124 900 ₽', title: 'Плита 2,1×2,4 м в плитке, уголки и лавка' },
        { img: '/granitmaster-preview/assets/gm-v8-work-159900-granit-1-640.webp', price: '159 900 ₽', title: 'Плита 2,1×2,4 м в граните + лавка' },
      ],
    },
    family: {
      range: 'от 32 000 ₽ (камень) · от 154 800 ₽ семейный участок',
      sub: 'Двойная горизонтальная стела 70×90 см без монтажа — от 32 000 ₽. Благоустроенный участок на двоих под ключ — от 154 800 до 319 000 ₽.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-kit-double-32000-640.webp', price: 'от 32 000 ₽', title: 'Двойной горизонтальный памятник 70×90 см' },
        { img: '/granitmaster-preview/assets/gm-v8-work-154800-1-640.webp', price: '154 800 ₽', title: '2 памятника на общей плите 3,0×2,4 м' },
        { img: '/granitmaster-preview/assets/gm-v8-work-319000-1-640.webp', price: '319 000 ₽', title: 'Плита 3,0×2,4 м в граните, ограда и стол' },
      ],
    },
    svo: {
      range: '410 000 – 1 000 000 ₽ · воинские мемориалы с 3D',
      sub: 'Одиночные и двухстельные комплексы с портретом в стекле, фрезеровкой и 3D-макетом. Выдаём документы для обращения в военкомат.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-v8-work-459000-1-640.webp', price: '459 000 ₽', title: '2 стелы 140 см в стекле по 3D-проекту' },
        { img: '/granitmaster-preview/assets/gm-v8-work-590000-soldier-1-640.webp', price: '590 000 ₽', title: '180×90 см с фрезеровкой и гранитным забором' },
        { img: '/granitmaster-preview/assets/gm-v8-work-1000000-1-640.webp', price: '1 000 000 ₽', title: 'Две стелы 160 и 140 см с оградой и столом' },
      ],
    },
    tilt: {
      range: 'Точная оценка после осмотра уклона на месте',
      sub: 'Николай осмотрит участок, снимет старую стелу и переустановит памятник на ровное армированное основание.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-v8-work-72500-1-640.webp', price: '72 500 ₽', title: 'Участок на монолитной плите 15 см' },
        { img: '/granitmaster-preview/assets/gm-v8-work-94000-1-640.webp', price: '94 000 ₽', title: 'Участок 2,1×2,4 м в керамограните' },
      ],
    },
    economy: {
      range: '19 500 ₽ с табличкой и установкой',
      sub: 'Бетонный памятник для строго ограниченного бюджета. Рядом для сравнения — натуральный гранит по акции 23 990 ₽.',
      goal: 'lead_economy_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-v8-work-19500-1-640.webp', price: '19 500 ₽', title: 'Бетонный памятник с табличкой и установкой' },
        { img: '/granitmaster-preview/assets/gm-v8-work-39000-1-640.webp', price: '39 000 ₽', title: 'Для сравнения: гранит с установкой' },
      ],
    },
  };

  const stepPanels = [...document.querySelectorAll('[data-calc-step]')];
  if (stepPanels.length) {
    const state = { step: 1, task: 'single', base: 'slab', portrait: 'engraving', place: 'Красноярск' };
    const badgeEl = document.getElementById('v4-step-badge');
    const backBtn = document.getElementById('v4-calc-back');
    const nextBtn = document.getElementById('v4-calc-next');
    const resRange = document.getElementById('v4-res-range');
    const resDesc = document.getElementById('v4-res-desc');
    const resEx = document.getElementById('v4-res-examples');
    const summaryField = document.getElementById('v4-calc-summary');
    const goalField = document.getElementById('v4-calc-goal');
    const barFill = document.getElementById('v5-calc-bar-fill');
    const calcTabs = [...document.querySelectorAll('.v8-calc-tab[data-jump-step]')];
    let qStarted = false, qDone = false;

    const stepsList = () => state.task === 'economy' ? [1, 4] : ((state.task === 'tilt' || state.base === 'tilted') ? [1, 2, 4] : [1, 2, 3, 4]);
    const branchKey = () => {
      if (state.task === 'economy') return 'economy';
      if (state.task === 'svo') return 'svo';
      if (state.task === 'family') return 'family';
      if (state.task === 'tilt' || state.base === 'tilted') return 'tilt';
      return state.base === 'ground' ? 'single_ground' : 'single_slab';
    };
    const renderRes = () => {
      const b = BRANCHES[branchKey()] || BRANCHES.single_slab;
      if (resRange) resRange.textContent = b.range;
      if (resDesc) resDesc.textContent = b.sub;
      if (resEx) {
        resEx.innerHTML = b.examples.map((ex) => `
          <article class="v8-mini-ex">
            <img src="${ex.img}" width="640" height="480" loading="lazy" decoding="async" alt="${ex.title}"/>
            <div><strong class="num">${ex.price}</strong><span>${ex.title}</span></div>
          </article>
        `).join('');
      }
      if (summaryField) summaryField.value = `Подбор v8: ${state.task}, основание: ${state.base}, портрет: ${state.portrait}, место: ${state.place} (${b.range})`;
      if (goalField) goalField.value = b.goal;
    };
    const syncCalc = () => {
      stepPanels.forEach((p) => { p.hidden = Number(p.dataset.calcStep) !== state.step; });
      const list = stepsList();
      const pos = Math.max(1, list.indexOf(state.step) + 1);
      if (badgeEl) badgeEl.textContent = `Шаг ${state.step} из 4`;
      if (barFill) barFill.style.width = `${Math.min(100, Math.max(25, state.step * 25))}%`;
      calcTabs.forEach((tab) => {
        const s = Number(tab.dataset.jumpStep || 1);
        tab.classList.toggle('is-active', s === state.step);
        tab.classList.toggle('is-done', s < state.step);
      });
      if (backBtn) backBtn.hidden = pos <= 1;
      if (nextBtn) nextBtn.textContent = state.step === 4 ? 'Перейти к расчёту ↓' : 'Далее →';
      renderRes();
    };
    calcTabs.forEach((tab) => tab.addEventListener('click', () => { state.step = Number(tab.dataset.jumpStep || 1); syncCalc(); }));
    document.querySelectorAll('[data-calc-field]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!qStarted) { qStarted = true; track('quiz_started'); }
        const f = btn.dataset.calcField;
        state[f] = btn.dataset.calcValue;
        document.querySelectorAll(`[data-calc-field="${f}"]`).forEach((s) => s.setAttribute('aria-pressed', String(s === btn)));
        const list = stepsList();
        const i = list.indexOf(state.step);
        if (i >= 0 && i < list.length - 1) state.step = list[i + 1];
        if (state.step === 4 && !qDone) { qDone = true; track('quiz_completed'); }
        syncCalc();
      });
    });
    backBtn?.addEventListener('click', () => { const l = stepsList(), i = l.indexOf(state.step); if (i > 0) { state.step = l[i - 1]; syncCalc(); } });
    nextBtn?.addEventListener('click', () => {
      const l = stepsList(), i = l.indexOf(state.step);
      if (i >= 0 && i < l.length - 1) { state.step = l[i + 1]; syncCalc(); }
      else document.getElementById('v4-calc-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
        ['task', 'base'].forEach((f) => document.querySelectorAll(`[data-calc-field="${f}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.calcValue === state[f]))));
        state.step = 4;
        syncCalc();
        document.getElementById('podbor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    syncCalc();
  }

  // =========================================================================
  // 9. FORMS, QUICK MODAL & THANK-YOU DIALOG (152-ФЗ)
  // =========================================================================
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
    keys.forEach((k) => { const v = params.get(k); if (v) { saved[k] = v; changed = true; } });
    if (changed) { try { sessionStorage.setItem('gm_utm', JSON.stringify(saved)); } catch {} }
    return saved;
  };
  getUtm();

  let formStartedTracked = false;
  let userEngaged = false;

  document.querySelectorAll('[data-pdf-guide]').forEach((a) => a.addEventListener('click', () => track('pdf_guide_downloaded')));

  document.querySelectorAll('.v4-lead-form').forEach((form) => {
    const phoneIn = form.querySelector('input[name="phone"]');
    const pdnIn = form.querySelector('input[name="pdn_consent"]');
    const phoneErr = form.querySelector('[data-err="phone"]');
    const pdnErr = form.querySelector('[data-err="pdn"]');
    const subBtn = form.querySelector('button[type="submit"]');
    const clear = () => { if (phoneErr) phoneErr.hidden = true; if (pdnErr) pdnErr.hidden = true; };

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
      if (!digits) { if (phoneErr) phoneErr.hidden = false; phoneIn?.focus(); return; }
      if (!pdnIn?.checked) { if (pdnErr) pdnErr.hidden = false; pdnIn?.focus(); return; }
      userEngaged = true;
      try { sessionStorage.setItem('gm_v8_modal_shown', '1'); } catch {}

      const channel = form.querySelector('input[name="channel"]:checked')?.value || 'В мессенджер MAX';
      const goal = form.querySelector('input[name="metrika_goal"]')?.value || 'lead_submitted';
      const extraGoal = form.querySelector('input[name="extra_goal"]')?.value || '';
      const sourceBlock = form.querySelector('input[name="source_block"]')?.value || 'site_v8';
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
            summary: (form.querySelector('[name="calc_summary"]')?.value || '').trim(),
            pdn_consent: true,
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
      if (tySlotNote) { tySlotNote.textContent = `Удобное время («${b.dataset.slot}») отмечено.`; tySlotNote.hidden = false; }
    });
  });
  document.querySelectorAll('[data-close-ty]').forEach((b) => b.addEventListener('click', () => { if (tyDialog?.open) tyDialog.close(); }));

  const quickDlg = document.getElementById('quick-lead-dialog');
  const retentionDlg = document.getElementById('smart-retention-dialog');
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
    dlg.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', () => { if (dlg.open) dlg.close(); }));
    dlg.addEventListener('click', (e) => {
      const rect = dlg.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
        if (dlg.open) dlg.close();
      }
    });
  });

  // =========================================================================
  // 10. FLOATING PILL DOCK + SCROLL-TOP + CALM 120s MODAL
  // =========================================================================
  const dock = document.getElementById('v8-float-dock');
  const dockBtn = document.getElementById('v8-float-toggle');
  if (dock && dockBtn) {
    dockBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = dock.classList.toggle('is-open');
      dockBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', () => {
      if (dock.classList.contains('is-open')) {
        dock.classList.remove('is-open');
        dockBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const topBtn = document.getElementById('v8-scroll-top');
  topBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const mobBar = document.querySelector('.mobile-action');
  let formVis = false;
  const syncScrollWidgets = () => {
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = window.scrollY / maxS;
    if (topBtn) topBtn.classList.toggle('is-hidden', ratio < 0.16);
    if (mobBar && document.body.dataset.page === 'homepage') {
      mobBar.classList.toggle('v19-action-hidden', !(ratio >= 0.14 && !formVis));
    }
  };
  const hideZones = ['#podbor', '#v8-fix-banner', '#contacts', '#site-footer'].map((s) => document.querySelector(s)).filter(Boolean);
  if ('IntersectionObserver' in window && hideZones.length) {
    const vis = new Set();
    const zio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { en.isIntersecting ? vis.add(en.target) : vis.delete(en.target); });
      formVis = vis.size > 0;
      syncScrollWidgets();
    }, { threshold: 0.08 });
    hideZones.forEach((z) => zio.observe(z));
  }
  window.addEventListener('scroll', syncScrollWidgets, { passive: true });
  syncScrollWidgets();

  const openCalmModal = (force = false) => {
    if (!retentionDlg || typeof retentionDlg.showModal !== 'function') return;
    if (!force) {
      if (userEngaged || formVis || document.querySelector('dialog[open]')) return;
      try { if (sessionStorage.getItem('gm_v8_modal_shown') === '1') return; } catch {}
    }
    try { sessionStorage.setItem('gm_v8_modal_shown', '1'); } catch {}
    track('popup_shown');
    retentionDlg.showModal();
  };
  setTimeout(() => openCalmModal(false), 120000);
  if (new URLSearchParams(window.location.search).get('demo_popup') === '1') {
    setTimeout(() => openCalmModal(true), 250);
  }
})();
