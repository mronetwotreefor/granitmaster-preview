(() => {
  'use strict';
  const root = document.querySelector('[data-carved-catalogue]');
  if (!root) return;
  const initEl = document.getElementById('carved-initial');
  if (!initEl) return;
  const initial = JSON.parse(initEl.textContent || '{}');
  const source = root.querySelector('[data-carved-source]');
  const group = root.querySelector('[data-carved-group]');
  const search = root.querySelector('[data-carved-search]');
  const grid = root.querySelector('[data-carved-grid]');
  const result = root.querySelector('[data-carved-results]');
  const empty = root.querySelector('[data-carved-empty]');
  const error = root.querySelector('[data-carved-error]');
  const pagination = root.querySelector('[data-carved-pages]');
  const prev = root.querySelector('[data-carved-prev]');
  const next = root.querySelector('[data-carved-next]');

  // Keep relative prefix support (works both on root domain and /granitmaster-preview/)
  const logoSrc = document.querySelector('.brand img')?.getAttribute('src') || '/granitmaster-preview/assets/logo.webp';
  const assetPrefix = logoSrc.includes('/granitmaster-preview/assets/') ? logoSrc.slice(0, logoSrc.indexOf('/granitmaster-preview/assets/')) : '';
  const withPrefix = (p) => {
    if (!p) return '';
    if (p.startsWith('http://') || p.startsWith('https://')) return p;
    if (assetPrefix && p.startsWith(assetPrefix + '/granitmaster-preview/assets/')) return p;
    if (p.startsWith('/granitmaster-preview/assets/')) return assetPrefix + p;
    return p;
  };

  const cache = new Map(Object.entries(initial));
  let rows = initial.recommended || [];
  let page = 0;
  const size = 12;
  const normalized = (value) => String(value || '').normalize('NFKC').toLocaleLowerCase('ru').trim();

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function card(item) {
    const article = element('article', '', 'carved-card');
    article.dataset.carvedId = item.id;
    const imageButton = element('button', '', 'carved-image');
    imageButton.type = 'button';
    imageButton.dataset.enlarge = withPrefix(item.detail);
    imageButton.dataset.imageLabel = `${item.group} · ${item.code}`;
    imageButton.dataset.imageCaption = 'Каталожный эскиз мастерской «ГранитМастер». Материал, размеры и стоимость согласуем перед заказом.';
    imageButton.setAttribute('aria-label', `Увеличить эскиз ${item.code}`);

    const image = document.createElement('img');
    image.src = withPrefix(item.thumb);
    if (item.thumb_width) image.width = item.thumb_width;
    if (item.thumb_height) image.height = item.thumb_height;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = `${item.group} · ${item.code}`;

    const plus = element('span', '+');
    plus.setAttribute('aria-hidden', 'true');
    imageButton.append(image, plus);

    const kindLabel = item.kind || item.source || 'Индивидуальная резка';
    const copy = element('div', '', 'carved-card-copy');
    const action = element('button', 'Обсудить эскиз ↗', 'button secondary');
    action.type = 'button';
    action.dataset.request = '';
    action.dataset.requestSubject = `Хочу обсудить эскиз ${item.code} (${kindLabel}). Уточнить материал, размеры и стоимость.`;
    copy.append(element('p', item.group), element('h3', item.code), element('small', kindLabel), action);
    article.append(imageButton, copy);
    return article;
  }

  function render(scroll = false) {
    const query = normalized(search?.value || '');
    const gVal = group?.value || '';
    const selected = rows.filter(
      (item) =>
        (!gVal || item.group === gVal) &&
        normalized([item.id, item.code, item.group, item.kind || item.source].join(' ')).includes(query)
    );
    const pages = Math.ceil(selected.length / size);
    page = Math.min(page, Math.max(0, pages - 1));
    grid.replaceChildren(...selected.slice(page * size, (page + 1) * size).map(card));
    if (empty) empty.hidden = selected.length > 0;
    if (pagination) pagination.hidden = pages <= 1;
    if (prev) prev.disabled = page === 0;
    if (next) next.disabled = page + 1 >= pages;
    const pageSpan = root.querySelector('[data-carved-page]');
    if (pageSpan) pageSpan.textContent = `${page + 1} / ${pages || 1}`;
    if (result) {
      result.textContent = selected.length
        ? `Показаны ${page * size + 1}–${Math.min((page + 1) * size, selected.length)} из ${selected.length} эскизов`
        : 'Ничего не найдено';
    }
    if (scroll && result) result.scrollIntoView({ block: 'start', behavior: 'auto' });
  }

  function groups() {
    if (!group) return;
    group.replaceChildren(
      new Option('Все темы', ''),
      ...[...new Set(rows.map((item) => item.group))].map((name) => new Option(name, name))
    );
  }

  function load() {
    const key = source?.value || 'recommended';
    if (error) error.hidden = true;
    rows = cache.get(key) || initial.recommended || [];
    page = 0;
    if (search) search.value = '';
    groups();
    render();
    if (grid) grid.hidden = false;
  }

  source?.addEventListener('change', () => {
    history.replaceState(null, '', source.value === 'military' ? '#military' : location.pathname + location.search);
    load();
  });
  group?.addEventListener('change', () => { page = 0; render(); });
  search?.addEventListener('input', () => { page = 0; render(); });
  prev?.addEventListener('click', () => { page--; render(true); });
  next?.addEventListener('click', () => { page++; render(true); });
  root.querySelector('[data-carved-reset]')?.addEventListener('click', () => {
    if (search) search.value = '';
    if (group) group.value = '';
    page = 0;
    render();
    search?.focus();
  });
  root.querySelector('[data-carved-retry]')?.addEventListener('click', load);

  function military() {
    if (source) source.value = 'military';
    load();
    history.replaceState(null, '', '#military');
    root.querySelector('#carved-selection')?.scrollIntoView({ block: 'start', behavior: 'auto' });
  }
  root.querySelector('[data-carved-military]')?.addEventListener('click', military);

  groups();
  render();
  if (location.hash === '#military') military();
})();
