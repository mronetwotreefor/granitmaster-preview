(() => {
  'use strict';

  const TG_BASE = 'https://t.me/Propamyatt';
  const MAX_BASE = 'https://max.ru/u/f9LHodD0cOI6-hne9Z6NyxtyfuGJ4Bj68QRPIFWhKhix7OLCXuSNkWGtgCU';

  const track = (goal) => {
    if (typeof window.GMTrack === 'function') {
      try { window.GMTrack(goal); } catch {}
    }
  };

  const root = document.documentElement;
  root.dataset.style = 'b';

  // =========================================================================
  // 1. SAFE SCROLL-REVEAL (opposing fadeInLeft / fadeInRight / zoomIn / fadeInDown)
  //    Never permanently hides content: marks ready only for elements well below fold
  //    and exposes everything immediately for reduced-motion or ?no_anim=1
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

      // Instant-scroll safety sweep (e.g., anchor jump or programmatic scroll)
      const sweepVisible = () => {
        const limit = (window.innerHeight || 900) * 1.05;
        pending.forEach((el) => {
          if (el.classList.contains('will-reveal')) {
            const top = el.getBoundingClientRect().top;
            if (top < limit) {
              el.classList.add('is-revealed');
              el.classList.remove('will-reveal');
              rio.unobserve(el);
            }
          }
        });
      };
      window.addEventListener('scroll', sweepVisible, { passive: true });
      window.addEventListener('hashchange', () => setTimeout(sweepVisible, 60));
    }
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  // Subtle delayed fade-in reassurance caption under Hero CTA (1.6s, Lazurit touch)
  document.querySelectorAll('.v7-hero-reassure').forEach((el) => {
    if (noAnim) {
      el.classList.add('is-shown');
    } else {
      setTimeout(() => el.classList.add('is-shown'), 1500);
    }
  });

  // =========================================================================
  // 2. STYLE B HERO 3-SLIDE INTERACTIVE SHOWCASE (no annoying auto-play)
  // =========================================================================
  const heroTrack = document.getElementById('v7-hero-b-track');
  if (heroTrack) {
    const slides = [...heroTrack.querySelectorAll('.v7-hb-slide')];
    const tabs = [...document.querySelectorAll('[data-hb-tab]')];
    const dots = [...document.querySelectorAll('[data-hb-dot]')];
    const prev = document.getElementById('v7-hb-prev');
    const next = document.getElementById('v7-hb-next');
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
      dots.forEach((d, i) => {
        const active = i === idx;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-pressed', String(active));
      });
      if (prev) prev.disabled = idx <= 0;
      if (next) next.disabled = idx >= slides.length - 1;
      const mPrev = document.getElementById('v11-hb-mob-prev');
      const mNext = document.getElementById('v11-hb-mob-next');
      const mHint = document.getElementById('v11-hb-mob-hint');
      if (mPrev) mPrev.disabled = idx <= 0;
      if (mNext) mNext.disabled = idx >= slides.length - 1;
      if (mHint) {
        const labels = ['Слайд 1 из 3 · листайте: Акция и СВО →', 'Слайд 2 из 3 · Акция от 23 990 ₽', 'Слайд 3 из 3 · Комплексы и СВО'];
        mHint.textContent = labels[idx] || `Слайд ${idx + 1} из ${slides.length}`;
      }
      if (window.innerWidth <= 720 && slides[idx]) {
        heroTrack.style.height = slides[idx].offsetHeight + 'px';
      } else {
        heroTrack.style.height = '';
      }
    };

    const goHero = (idx) => {
      const target = Math.min(slides.length - 1, Math.max(0, idx));
      curSlide = target;
      heroTrack.scrollTo({ left: target * slideW(), behavior: 'smooth' });
      syncHero();
    };

    prev?.addEventListener('click', () => goHero(curSlide - 1));
    next?.addEventListener('click', () => goHero(curSlide + 1));
    document.getElementById('v11-hb-mob-prev')?.addEventListener('click', () => goHero(curSlide - 1));
    document.getElementById('v11-hb-mob-next')?.addEventListener('click', () => goHero(curSlide + 1));
    tabs.forEach((t) => t.addEventListener('click', () => goHero(Number(t.dataset.hbTab || 0))));
    dots.forEach((d) => d.addEventListener('click', () => goHero(Number(d.dataset.hbDot || 0))));

    // Pointer drag on desktop
    let hDrag = false;
    let hStartX = 0;
    let hStartLeft = 0;
    heroTrack.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.target.closest('a, button, input')) return;
      hDrag = true;
      hStartX = e.clientX;
      hStartLeft = heroTrack.scrollLeft;
      heroTrack.classList.add('is-dragging');
    });
    window.addEventListener('mousemove', (e) => {
      if (!hDrag) return;
      heroTrack.scrollLeft = hStartLeft - (e.clientX - hStartX);
    });
    window.addEventListener('mouseup', () => {
      if (!hDrag) return;
      hDrag = false;
      heroTrack.classList.remove('is-dragging');
    });

    let hRaf = 0;
    heroTrack.addEventListener('scroll', () => {
      if (hRaf) return;
      hRaf = requestAnimationFrame(() => { hRaf = 0; syncHero(); });
    }, { passive: true });
    window.addEventListener('resize', () => {
      if (root.dataset.style === 'b') {
        heroTrack.scrollLeft = curSlide * slideW();
        syncHero();
      }
    }, { passive: true });

    const reqSlide = new URLSearchParams(window.location.search).get('slide');
    if (reqSlide && ['1', '2', '3'].includes(reqSlide)) {
      setTimeout(() => goHero(Number(reqSlide) - 1), 60);
    } else {
      syncHero();
    }
  }

  // =========================================================================
  // 3. INSIDE-CARD MULTI-PHOTO GALLERIES (Starter cards + Narrative Stories)
  // =========================================================================
  document.querySelectorAll('[data-card-gallery]').forEach((card) => {
    const mainImg = card.querySelector('[data-gallery-main]');
    const zoomBtn = card.querySelector('[data-gallery-zoom]');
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
      if (zoomBtn && btn.dataset.full) zoomBtn.dataset.enlarge = btn.dataset.full;
      if (zoomBtn && btn.dataset.label) zoomBtn.dataset.imageLabel = btn.dataset.label;
      if (zoomBtn && btn.dataset.caption) zoomBtn.dataset.imageCaption = btn.dataset.caption;
      if (badgeEl && btn.dataset.tag) badgeEl.textContent = btn.dataset.tag;
      thumbs.forEach((t, i) => t.setAttribute('aria-pressed', String(i === idx)));
    };

    thumbs.forEach((btn, i) => btn.addEventListener('click', () => show(i)));
    prevBtn?.addEventListener('click', (e) => { e.stopPropagation(); show(idx - 1); });
    nextBtn?.addEventListener('click', (e) => { e.stopPropagation(); show(idx + 1); });
  });

  // =========================================================================
  // 4. INTERACTIVE HOTSPOTS ON 3D STUDIO PROCESS SCENES (hover PC + tap mobile)
  // =========================================================================
  const hotspots = [...document.querySelectorAll('.v7-hotspot')];
  if (hotspots.length) {
    hotspots.forEach((hs) => {
      const btn = hs.querySelector('.v7-hotspot-dot');
      if (!btn) return;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = hs.classList.contains('is-open');
        hotspots.forEach((other) => {
          other.classList.remove('is-open');
          other.querySelector('.v7-hotspot-dot')?.setAttribute('aria-expanded', 'false');
        });
        if (!open) {
          hs.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
    document.addEventListener('click', () => {
      hotspots.forEach((hs) => {
        hs.classList.remove('is-open');
        hs.querySelector('.v7-hotspot-dot')?.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // =========================================================================
  // 5. UNIFIED NATIVE-SNAP + INERTIAL MOUSE-DRAG CAROUSELS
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
    const stage = el.closest('[data-swipe-stage]');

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
      const idx = maxScroll <= 2
        ? 0
        : (atEnd ? maxIdx : Math.min(maxIdx, Math.max(0, Math.round(el.scrollLeft / step))));

      dots.forEach((d, i) => {
        const active = i === idx;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-pressed', String(active));
      });
      if (prevBtn) prevBtn.disabled = atStart;
      if (nextBtn) nextBtn.disabled = atEnd || maxScroll <= 2;
      if (stage) {
        stage.classList.toggle('is-scrolled-start', atStart);
        stage.classList.toggle('is-scrolled-end', atEnd || maxScroll <= 2);
      }
      if (pager) {
        const touch = window.matchMedia('(pointer: coarse)').matches;
        pager.textContent = `${itemNoun} ${idx + 1} из ${cards.length} · ${touch ? 'листайте вбок' : 'листайте или тяните'} ← →`;
      }
    };

    prevBtn?.addEventListener('click', () => el.scrollBy({ left: -stepPx(), behavior: 'smooth' }));
    nextBtn?.addEventListener('click', () => el.scrollBy({ left: stepPx(), behavior: 'smooth' }));
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        el.scrollTo({ left: Number(dot.dataset.slideIdx || 0) * stepPx(), behavior: 'smooth' });
      });
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); el.scrollBy({ left: stepPx(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); el.scrollBy({ left: -stepPx(), behavior: 'smooth' }); }
    });

    let dragging = false;
    let startX = 0;
    let startLeft = 0;
    el.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || el.scrollWidth <= el.clientWidth + 4) return;
      if (e.target.closest('a, button, input, select, textarea')) return;
      dragging = true;
      startX = e.clientX;
      startLeft = el.scrollLeft;
      el.classList.add('is-dragging');
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      el.scrollLeft = startLeft - (e.clientX - startX);
    });
    window.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove('is-dragging');
    });

    let rafId = 0;
    el.addEventListener('scroll', () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => { rafId = 0; sync(); });
    }, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    sync();
  }

  initCarousel({
    trackId: 'v7-promos-track',
    cardSel: '.v7-promo-tile',
    prevId: 'v7-promos-prev',
    nextId: 'v7-promos-next',
    dotsId: 'v7-promos-dots',
    pagerId: 'v7-promos-pager',
    itemNoun: 'Акция',
  });
  initCarousel({
    trackId: 'v7-offers-track',
    cardSel: '.v7-starter-card',
    prevId: 'v11-offers-prev',
    nextId: 'v11-offers-next',
    dotsId: 'v7-offers-dots',
    pagerId: 'v7-offers-pager',
    itemNoun: 'Форма',
  });
  initCarousel({
    trackId: 'v7-complex-track',
    cardSel: '.v7-pkg-card',
    prevId: 'v7-complex-prev',
    nextId: 'v7-complex-next',
    dotsId: 'v7-complex-dots',
    pagerId: 'v7-complex-pager',
    itemNoun: 'Комплект',
  });
  initCarousel({
    trackId: 'v7-2gis-track',
    cardSel: '.v7-2gis-card',
    prevId: 'v7-2gis-prev',
    nextId: 'v7-2gis-next',
    dotsId: 'v7-2gis-dots',
    pagerId: 'v7-2gis-pager',
    itemNoun: 'Отзыв',
  });

  // =========================================================================
  // 6. STONE BREED FULL-STELE <-> MACRO TEXTURE TOGGLE
  // =========================================================================
  document.querySelectorAll('.v7-stone-btn').forEach((btn) => {
    let startY = 0;
    let moved = false;
    btn.addEventListener('touchstart', (e) => { startY = e.touches?.[0]?.clientY || 0; moved = false; }, { passive: true });
    btn.addEventListener('touchmove', (e) => { if (Math.abs((e.touches?.[0]?.clientY || 0) - startY) > 8) moved = true; }, { passive: true });
    btn.addEventListener('click', () => {
      if (moved) { moved = false; return; }
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!pressed));
      const txt = btn.querySelector('.v7-stone-hint-txt');
      if (txt) txt.textContent = !pressed ? 'Вид памятника' : 'Срез вблизи';
      document.querySelectorAll('.v7-stone-hint.is-pulse').forEach((h) => h.classList.remove('is-pulse'));
    });
  });

  // =========================================================================
  // 7. FULL 22-WORKS FILTER (/nashi-raboty/ + expandable drawer on homepage)
  // =========================================================================
  const allWorksToggle = document.getElementById('v7-toggle-all-works');
  const allWorksWrap = document.getElementById('v7-all-works-drawer');
  if (allWorksToggle && allWorksWrap) {
    allWorksToggle.addEventListener('click', () => {
      const opening = allWorksWrap.hidden;
      allWorksWrap.hidden = !opening;
      allWorksToggle.setAttribute('aria-expanded', String(opening));
      allWorksToggle.textContent = opening
        ? 'Свернуть полный список работ ↑'
        : 'Открыть все 22 работы с фильтром по бюджету прямо здесь ↓';
    });
  }

  // Trigger drawer from 6th showcase card button
  document.querySelectorAll('[data-expand-all-works]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (allWorksToggle && allWorksWrap) {
        e.preventDefault();
        if (allWorksWrap.hidden) allWorksToggle.click();
        allWorksWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  const filterBtns = [...document.querySelectorAll('[data-work-filter]')];
  const workCards = [...document.querySelectorAll('.v7-work-card[data-work-group], .v8-work-card[data-work-group]')];
  const filterStatus = document.getElementById('gm-works-count');
  const worksFiller = document.querySelector('[data-works-filler]');
  if (filterBtns.length && workCards.length) {
    const applyFilter = (group) => {
      let shown = 0;
      workCards.forEach((card) => {
        const groups = (card.dataset.workGroup || '').split(/\s+/);
        const match = group === 'all' ? !groups.includes('concrete-only') : groups.includes(group);
        card.hidden = !match;
        if (match) shown += 1;
      });
      if (worksFiller) {
        const rem = shown % 3;
        if (rem === 0) {
          worksFiller.hidden = true;
          worksFiller.classList.remove('is-span-2');
        } else {
          worksFiller.hidden = false;
          worksFiller.classList.toggle('is-span-2', rem === 1);
        }
      }
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.workFilter === group)));
      if (filterStatus) filterStatus.textContent = `Показано работ: ${shown}`;
    };
    filterBtns.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.workFilter)));
    applyFilter('all');
  }

  // =========================================================================
  // 8. OPEN 4-STEP ESTIMATOR (Partial Gate — shows range & examples BEFORE phone!)
  // =========================================================================
  const BRANCHES = {
    single_ground: {
      range: '39 000 – 62 500 ₽ с установкой на кладбище',
      sub: 'Прямой гранит 100 см по акции без монтажа — от 23 990 ₽ (хранение 0 ₽). В заказах 39 000 – 62 500 ₽ учтены памятник, оформление и установка.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-39000-640.webp', price: '39 000 ₽', title: 'Прямой гранит с надписью и установкой' },
        { img: '/granitmaster-preview/assets/gm-work-59000-640.webp', price: '59 000 ₽', title: 'Гранит с портретом и отсыпкой' },
        { img: '/granitmaster-preview/assets/gm-work-62500-640.webp', price: '62 500 ₽', title: 'Резной гранит с крестом и портретом' },
      ],
    },
    single_slab: {
      range: '72 500 – 159 900 ₽ на монолитной бетонной плите',
      sub: 'Армированная плита 15 см защищает от проседания грунта и травы. Можно оставить в бетоне или облицевать керамогранитом либо натуральным гранитом.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-72500-640.webp', price: '72 500 ₽', title: 'Комбинированный гранит + плита 1,2×2,1 м' },
        { img: '/granitmaster-preview/assets/gm-work-124900-640.webp', price: '124 900 ₽', title: 'Плита 2,1×2,4 м в плитке, уголки и лавка' },
        { img: '/granitmaster-preview/assets/gm-work-159900-granit-640.webp', price: '159 900 ₽', title: 'Плита 2,1×2,4 м в граните + лавка' },
      ],
    },
    family: {
      range: 'от 32 000 ₽ (камень) · от 154 800 ₽ семейный участок',
      sub: 'Двойная горизонтальная стела 70×90 см без монтажа — от 32 000 ₽. Благоустроенный участок на двоих под ключ — от 154 800 до 319 000 ₽.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-kit-double-32000-640.webp', price: 'от 32 000 ₽', title: 'Двойной горизонтальный памятник 70×90 см' },
        { img: '/granitmaster-preview/assets/gm-work-154800-640.webp', price: '154 800 ₽', title: '2 памятника на общей плите 3,0×2,4 м' },
        { img: '/granitmaster-preview/assets/gm-work-319000-640.webp', price: '319 000 ₽', title: 'Плита 3,0×2,4 м в граните, ограда, стол и лавка' },
      ],
    },
    svo: {
      range: '410 000 – 1 000 000 ₽ · воинские мемориалы с 3D',
      sub: 'Одиночные и двухстельные комплексы с портретом в стекле, фрезеровкой и 3D-макетом. Помогаем с документами на компенсацию расходов от государства (в военкомат).',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-410000-640.webp', price: '410 000 ₽', title: 'Стела 160×70 см с цветным портретом' },
        { img: '/granitmaster-preview/assets/gm-3d-svo-photo-640.webp', price: '459 000 ₽', title: '2 стелы 140 см в стекле по 3D-проекту' },
        { img: '/granitmaster-preview/assets/gm-work-590000-soldier-640.webp', price: '590 000 ₽', title: '180×90 см с фрезеровкой и гранитным забором' },
      ],
    },
    tilt: {
      range: 'Точная оценка после осмотра уклона на месте',
      sub: 'Николай выедет посмотреть участок, снимет старую стелу и надёжно переустановит памятник на ровное армированное основание.',
      goal: 'lead_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-72500-640.webp', price: '72 500 ₽', title: 'Участок на монолитной плите 15 см' },
        { img: '/granitmaster-preview/assets/gm-work-94000-640.webp', price: '94 000 ₽', title: 'Обновлённый участок 2,1×2,4 м в керамограните' },
      ],
    },
    economy: {
      range: '19 500 ₽ с табличкой и установкой',
      sub: 'Бетонный памятник для строго ограниченного бюджета. Рядом для сравнения — натуральный гранит по акции от 23 990 ₽ (от 39 000 ₽ с установкой).',
      goal: 'lead_economy_submitted',
      examples: [
        { img: '/granitmaster-preview/assets/gm-work-19500-640.webp', price: '19 500 ₽', title: 'Бетонный памятник с табличкой и установкой' },
        { img: '/granitmaster-preview/assets/gm-work-39000-640.webp', price: '39 000 ₽', title: 'Для сравнения: гранит с установкой' },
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
    const calcTabs = [...document.querySelectorAll('.v7-calc-tab[data-jump-step]')];
    let qStarted = false;
    let qDone = false;

    const stepsList = () => {
      if (state.task === 'economy') return [1, 4];
      if (state.task === 'tilt' || state.base === 'tilted') return [1, 2, 4];
      return [1, 2, 3, 4];
    };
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
          <article class="v7-mini-ex">
            <img src="${ex.img}" width="640" height="480" loading="lazy" decoding="async" alt="${ex.title}"/>
            <div><strong class="num">${ex.price}</strong><span>${ex.title}</span></div>
          </article>
        `).join('');
      }
      const TASK_RU = { single: 'Одиночный гранит', family: 'Двойной / семейный', svo: 'Воинский / СВО', tilt: 'Выравнивание', economy: 'Бюджетный бетон' };
      const BASE_RU = { slab: 'монолитная плита 15 см', ground: 'установка в грунт', tilted: 'переустановка' };
      const PORT_RU = { engraving: 'гравировка', ceramic: 'фотокерамика/стекло', none: 'без портрета', has_old: 'ретушь старого фото' };
      const humanPicked = [
        TASK_RU[state.task] || state.task,
        state.task === 'economy' ? null : (BASE_RU[state.base] || state.base),
        (state.task === 'economy' || state.task === 'tilt') ? null : (PORT_RU[state.portrait] || state.portrait),
        state.place
      ].filter(Boolean).join(' · ');
      const pickedEl = document.getElementById('v13-calc-picked');
      if (pickedEl) pickedEl.innerHTML = `<b>✓ Ваши ответы сохранены:</b> ${humanPicked}`;
      if (summaryField) summaryField.value = `Квиз: ${humanPicked} (${b.range})`;
      if (goalField) goalField.value = b.goal;
    };
    const syncCalc = () => {
      stepPanels.forEach((p) => { p.hidden = Number(p.dataset.calcStep) !== state.step; });
      const list = stepsList();
      const pos = Math.max(1, list.indexOf(state.step) + 1);
      if (badgeEl) badgeEl.textContent = `Шаг ${state.step} / 4`;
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
        if (!qStarted) { qStarted = true; track('quiz_started'); ensureCallbackChallenge(); }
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
    backBtn?.addEventListener('click', () => {
      const list = stepsList();
      const i = list.indexOf(state.step);
      if (i > 0) { state.step = list[i - 1]; syncCalc(); }
    });
    nextBtn?.addEventListener('click', () => {
      const list = stepsList();
      const i = list.indexOf(state.step);
      if (i >= 0 && i < list.length - 1) { state.step = list[i + 1]; syncCalc(); }
      else (document.getElementById('v4-calc-form') || document.getElementById('v4-calc-result'))?.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
          document.querySelectorAll(`[data-calc-field="${f}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.calcValue === state[f])));
        });
        state.step = 4;
        syncCalc();
        document.getElementById('podbor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    syncCalc();
  }

  // =========================================================================
  // 9. LEAD FORMS, VALIDATION & HONEST THANK-YOU DIALOG (152-ФЗ)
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
  let cbChallengeCache = null;
  let cbChallengeInFlight = null;

  const ensureCallbackChallenge = async () => {
    if (cbChallengeCache && (Date.now() - cbChallengeCache.fetchedAt) < 900000) return cbChallengeCache;
    if (cbChallengeInFlight) return cbChallengeInFlight;
    cbChallengeInFlight = (async () => {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 2500);
        const r = await fetch('/api/callback.php', { method: 'GET', headers: { 'Accept': 'application/json' }, signal: ctrl.signal });
        clearTimeout(t);
        if (r.ok) {
          const d = await r.json().catch(() => null);
          if (d?.challenge && d?.consent_version) {
            cbChallengeCache = { challenge: d.challenge, consent_version: d.consent_version, fetchedAt: Date.now() };
            return cbChallengeCache;
          }
        }
      } catch {}
      return null;
    })().finally(() => { cbChallengeInFlight = null; });
    return cbChallengeInFlight;
  };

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
      ensureCallbackChallenge();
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
      try { sessionStorage.setItem('gm_v7_modal_shown', '1'); } catch {}

      const channel = form.querySelector('input[name="channel"]:checked')?.value || 'В мессенджер MAX';
      const goal = form.querySelector('input[name="metrika_goal"]')?.value || 'lead_submitted';
      const extraGoal = form.querySelector('input[name="extra_goal"]')?.value || '';
      const sourceBlock = form.querySelector('input[name="source_block"]')?.value || 'homepage_v7';
      const code = 'ГМ-' + String(Math.floor(1000 + Math.random() * 9000));

      const rawName = (form.querySelector('input[name="name"]')?.value || '').replace(/[\x00-\x1F\x7F]+/g, ' ').trim().slice(0, 70);
      const rawWishes = (form.querySelector('[name="wishes"]')?.value || '').replace(/[\x00-\x1F\x7F]+/g, ' ').trim();
      const rawSummary = (form.querySelector('[name="calc_summary"]')?.value || '').replace(/[\x00-\x1F\x7F]+/g, ' ').trim();
      const chShort = channel.includes('MAX') ? 'MAX' : (channel.includes('Telegram') ? 'TG' : 'Звонок');
      const utmObj = getUtm();
      const utmTag = utmObj.utm_source ? ` [${utmObj.utm_source}]` : '';
      const compactCtx = `${chShort} · ${rawSummary || sourceBlock}${rawWishes ? ' · ' + rawWishes : ''}${utmTag}`
        .replace(/[\x00-\x1F\x7F]+/g, ' ')
        .trim()
        .slice(0, 120);

      if (subBtn) subBtn.disabled = true;
      let accepted = false;
      let serverReqId = '';
      try {
        // 1. Primary REG.RU production backend: /api/callback.php (SQLite + /obrashcheniya/ + @granitmaster24_team_bot)
        const chData = await ensureCallbackChallenge();
        if (chData?.challenge && chData?.consent_version) {
          const waitMs = Math.max(0, 2150 - (Date.now() - (chData.fetchedAt || 0)));
          if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
          const idemBytes = new Uint8Array(16);
          (window.crypto || window.msCrypto).getRandomValues(idemBytes);
          const idemHex = Array.from(idemBytes, (b) => b.toString(16).padStart(2, '0')).join('');
          const ctrl1 = new AbortController();
          const t1 = setTimeout(() => ctrl1.abort(), 3500);
          const res1 = await fetch('/api/callback.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: ctrl1.signal,
            body: JSON.stringify({
              phone: '+7' + digits.slice(1),
              name: rawName,
              preferred_time: 'anytime',
              context: compactCtx,
              consent: true,
              consent_version: chData.consent_version,
              website: '',
              idempotency_key: idemHex,
              challenge: chData.challenge,
            }),
          });
          clearTimeout(t1);
          if (res1.ok || res1.status === 201) {
            const d1 = await res1.json().catch(() => ({}));
            if (d1?.accepted === true) {
              accepted = true;
              if (d1.request_id) serverReqId = String(d1.request_id);
              cbChallengeCache = null;
              track(goal);
              if (extraGoal) track(extraGoal);
              window.dispatchEvent(new CustomEvent('gm-lead-delivered', { detail: { id: serverReqId || code, source: sourceBlock } }));
            }
          }
        }
      } catch {}

      if (subBtn) subBtn.disabled = false;
      const finalCode = serverReqId ? ('ГМ-' + serverReqId) : code;
      const parentDlg = form.closest('dialog');
      if (parentDlg?.open) parentDlg.close();
      if (tyIdSpan) tyIdSpan.textContent = '#' + finalCode;
      if (tyChannelSpan) tyChannelSpan.textContent = channel;
      const detailTail = rawSummary ? ` (${rawSummary}${rawWishes ? '; ' + rawWishes : ''})` : (rawWishes ? ` (${rawWishes})` : '');
      const anonMsg = encodeURIComponent(`Здравствуйте, Николай! Заявка #${finalCode} с сайта ГранитМастер${detailTail}.`);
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

  // Quick modal launcher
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
      if (e.target === dlg && dlg.open) dlg.close();
    });
  });

  // =========================================================================
  // 10. FLOATING MESSENGER DOCK (desktop only) + SCROLL-TO-TOP (~18%) + CALM 120s MODAL
  //     Zero premature popups on scroll or exit-intent!
  // =========================================================================
  const dock = document.getElementById('v7-msg-dock');
  const dockBtn = document.getElementById('v7-msg-toggle');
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

  const topBtn = document.getElementById('v7-scroll-top');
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
    const gmW = document.querySelector('.gm-widget');
    if (gmW) gmW.classList.toggle('is-form-hidden', Boolean(formVis && window.innerWidth <= 720));
  };
  const hideZones = ['#v4-calc-form', '#masterskaya .v4-lead-form', '#v7-fix-banner', '#contacts', '#site-footer'].map((s) => document.querySelector(s)).filter(Boolean);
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

  // Single calm modal strictly after 120 seconds (2 min), matching kamen-lazurit.ru timing
  const openCalmModal = (force = false) => {
    if (!retentionDlg || typeof retentionDlg.showModal !== 'function') return;
    if (!force) {
      if (userEngaged || formVis || document.querySelector('dialog[open]')) return;
      try { if (sessionStorage.getItem('gm_v7_modal_shown') === '1') return; } catch {}
    }
    try { sessionStorage.setItem('gm_v7_modal_shown', '1'); } catch {}
    track('popup_shown');
    retentionDlg.showModal();
  };

  setTimeout(() => openCalmModal(false), 120000);
  if (new URLSearchParams(window.location.search).get('demo_popup') === '1') {
    setTimeout(() => openCalmModal(true), 250);
  }


  // =========================================================================
  // 11. MULTI-PHOTO WORK PROJECT MODAL (#work-gallery-dialog) + 17 STONES + N6b WIDGET
  // =========================================================================
  (() => {
    const wgDlg = document.getElementById('work-gallery-dialog');
    const wgDataEl = document.getElementById('gm-v8-works-data') || document.getElementById('gm-works-gallery-data');
    let wgMap = {};
    if (wgDataEl) {
      try { wgMap = JSON.parse(wgDataEl.textContent || '{}'); } catch {}
    }
    if (wgDlg && Object.keys(wgMap).length) {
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
        if (wgCap) wgCap.textContent = (item.cap ? item.cap + ' · ' : '') + 'Персональные данные скрыты';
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
        if (wgFacts) wgFacts.innerHTML = (w.facts || []).map((f) => `<li>${f}</li>`).join('');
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
      wgDlg.addEventListener('click', (e) => { if (e.target === wgDlg) wgDlg.close(); });
      wgDlg.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') renderPhoto(curIdx - 1);
        if (e.key === 'ArrowRight') renderPhoto(curIdx + 1);
      });
      wgCalcBtn?.addEventListener('click', () => { if (wgDlg.open) wgDlg.close(); });

      document.querySelectorAll('[data-open-work]').forEach((el) => {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          openWorkModal(el.dataset.openWork, Number(el.dataset.workSlide || 0));
        });
      });
    }

    // 17 stones drawer on homepage
    const s17Btn = document.getElementById('v9-toggle-stones17');
    const s17Drawer = document.getElementById('v9-stones17-drawer');
    if (s17Btn && s17Drawer) {
      s17Btn.addEventListener('click', () => {
        const opening = s17Drawer.hidden;
        s17Drawer.hidden = !opening;
        s17Btn.setAttribute('aria-expanded', String(opening));
        s17Btn.textContent = opening ? 'Скрыть полную коллекцию камня ↑' : 'Показать все 17 образцов камня прямо здесь ↓';
      });
    }

    // Brandbook N6 Requisites dialog
    const reqInfoDlg = document.getElementById('requisites-dialog');
    if (reqInfoDlg) {
      document.querySelectorAll('[data-open-requisites]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          if (typeof reqInfoDlg.showModal === 'function') reqInfoDlg.showModal();
        });
      });
      reqInfoDlg.querySelectorAll('[data-close-req]').forEach((b) => b.addEventListener('click', () => reqInfoDlg.close()));
      reqInfoDlg.addEventListener('click', (e) => { if (e.target === reqInfoDlg) reqInfoDlg.close(); });
    }

    // Brandbook N6b Capsule Widget ("Написать" popover + Scroll-to-top)
    const wWrite = document.getElementById('gm-widget-write');
    const wPop = document.getElementById('gm-widget-pop');
    if (wWrite && wPop) {
      wWrite.addEventListener('click', (e) => {
        e.stopPropagation();
        const opening = wPop.hidden;
        wPop.hidden = !opening;
        wWrite.setAttribute('aria-expanded', String(opening));
      });
      wPop.addEventListener('click', (e) => e.stopPropagation());
      document.addEventListener('click', () => {
        if (!wPop.hidden) {
          wPop.hidden = true;
          wWrite.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !wPop.hidden) {
          wPop.hidden = true;
          wWrite.setAttribute('aria-expanded', 'false');
          wWrite.focus();
        }
      });
    }

    const gmTop = document.getElementById('gm-top-btn');
    if (gmTop) {
      gmTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
      const syncTop = () => {
        const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        gmTop.classList.toggle('is-hidden', (window.scrollY / maxS) < 0.16);
      };
      window.addEventListener('scroll', syncTop, { passive: true });
      syncTop();
    }
  })();


  // V11 extra mobile arrow triggers & compact calculator result preview
  [
    ['v11-complex-mob-prev', 'v7-complex-prev'],
    ['v11-complex-mob-next', 'v7-complex-next'],
    ['v11-2gis-mob-prev', 'v7-2gis-prev'],
    ['v11-2gis-mob-next', 'v7-2gis-next'],
  ].forEach(([mobId, mainId]) => {
    const mb = document.getElementById(mobId);
    const main = document.getElementById(mainId);
    if (mb && main) mb.addEventListener('click', () => main.click());
  });

  const calcResBox = document.getElementById('v4-calc-result');
  const calcResRange = document.getElementById('v4-res-range');
  const mobCalcBar = document.getElementById('v11-calc-mob-bar');
  const mobCalcRange = document.getElementById('v11-calc-mob-range');
  const mobCalcToggle = document.getElementById('v11-calc-mob-open');
  if (calcResBox && calcResRange && mobCalcBar && mobCalcRange && mobCalcToggle) {
    let userExpandedCalc = false;
    const syncMobCalc = () => {
      mobCalcRange.textContent = (calcResRange.textContent || 'от 23 990 ₽').replace(/\s+на\s+.*/i, '');
      const step4El = document.querySelector('[data-calc-step="4"]');
      const step4Vis = step4El ? !step4El.hidden : false;
      if (window.innerWidth <= 720 && !step4Vis && !userExpandedCalc) {
        calcResBox.classList.add('is-mob-collapsed');
        mobCalcBar.hidden = false;
      } else {
        calcResBox.classList.remove('is-mob-collapsed');
        mobCalcBar.hidden = true;
      }
    };
    mobCalcToggle.addEventListener('click', () => {
      userExpandedCalc = true;
      syncMobCalc();
      (document.getElementById('v4-calc-form') || calcResBox).scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    document.querySelectorAll('[data-calc-field], [data-jump-step], #v4-calc-next, #v4-calc-back').forEach((el) => {
      el.addEventListener('click', () => setTimeout(syncMobCalc, 20));
    });
    window.addEventListener('resize', syncMobCalc, { passive: true });
    syncMobCalc();
  }


  // V12 mobile compact tab switcher for #portrety
  const portTabs = [...document.querySelectorAll('[data-port-tab]')];
  const portPanes = [...document.querySelectorAll('[data-port-pane]')];
  if (portTabs.length && portPanes.length) {
    const activatePortTab = (key) => {
      portTabs.forEach((btn) => {
        const on = btn.dataset.portTab === key;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', String(on));
      });
      portPanes.forEach((pane) => {
        pane.classList.toggle('is-mob-port-hidden', pane.dataset.portPane !== key);
      });
    };
    portTabs.forEach((btn) => btn.addEventListener('click', () => activatePortTab(btn.dataset.portTab)));
    activatePortTab('retouch');
  }


  // =========================================================================
  // V14 STICKY HEADER COMPACT-ON-SCROLL & LEGACY [data-request] -> #quick-lead-dialog BRIDGE
  // =========================================================================
  const siteHdr = document.querySelector('.site-header');
  if (siteHdr) {
    const syncHdrHeight = () => {
      if (window.innerWidth <= 1050) {
        document.documentElement.style.removeProperty('--gm-hdr-h');
        return;
      }
      if (!siteHdr.classList.contains('is-scrolled')) {
        const h = Math.round(siteHdr.getBoundingClientRect().height);
        if (h >= 70 && h <= 140) document.documentElement.style.setProperty('--gm-hdr-h', h + 'px');
      }
    };
    window.addEventListener('resize', syncHdrHeight, { passive: true });
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(syncHdrHeight).observe(siteHdr);
    }
    syncHdrHeight();
    let hdrTick = false;
    const syncHdrScroll = () => {
      siteHdr.classList.toggle('is-scrolled', window.scrollY > 70);
      hdrTick = false;
    };
    window.addEventListener('scroll', () => {
      if (!hdrTick) {
        hdrTick = true;
        requestAnimationFrame(syncHdrScroll);
      }
    }, { passive: true });
    syncHdrScroll();
  }

  // Bridge legacy [data-request] buttons on 157 catalog model pages & inner service pages
  // directly to our unified #quick-lead-dialog (submits straight to /api/callback.php!)
  document.addEventListener('click', (e) => {
    const reqBtn = e.target.closest('[data-request]');
    if (!reqBtn) return;
    const qlDlg = document.getElementById('quick-lead-dialog');
    if (!qlDlg || typeof qlDlg.showModal !== 'function') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const mName = (reqBtn.dataset.modelName || '').trim();
    const mId = (reqBtn.dataset.modelId || '').trim();
    const subj = (reqBtn.dataset.requestSubject || '').trim();
    const label = mName ? `Модель ${mName}${mId ? ' (' + mId + ')' : ''}` : (subj || 'Расчёт памятника и работ на участке');
    const tEl = document.getElementById('ql-title');
    const sEl = document.getElementById('ql-sub');
    const sumEl = document.getElementById('ql-summary');
    const srcEl = document.getElementById('ql-source');
    if (tEl) tEl.textContent = mName ? `Рассчитать: ${mName}` : 'Рассчитать стоимость под ваш участок';
    if (sEl) sEl.textContent = 'Укажите номер и удобный способ связи — Николай посчитает точную смету камня, оформления и установки.';
    if (sumEl) sumEl.value = label.slice(0, 100);
    if (srcEl) srcEl.value = mId ? `model_${mId}` : 'inner_request_btn';
    track('request_opened');
    ensureCallbackChallenge();
    qlDlg.showModal();
  }, true);


  // V16 Image / 2GIS Review Zoom Modal — crisp native proportions + live title sync
  document.addEventListener('click', (e) => {
    const enl = e.target.closest('[data-enlarge]');
    if (!enl) return;
    const imgEl = document.getElementById('large-model');
    if (imgEl) {
      imgEl.removeAttribute('width');
      imgEl.removeAttribute('height');
    }
    const titleEl = document.getElementById('image-dialog-title');
    if (titleEl) {
      titleEl.textContent = enl.dataset.imageLabel || 'Просмотр фотографии';
    }
    const bodyEl = document.querySelector('#image-dialog .v16-img-body');
    if (bodyEl) bodyEl.scrollTop = 0;
  }, true);

})();
