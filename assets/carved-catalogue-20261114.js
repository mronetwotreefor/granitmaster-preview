(() => {
  'use strict';
  const root = document.querySelector('[data-carved-catalogue]');
  if (!root) return;
  const initial = JSON.parse(document.getElementById('carved-initial').textContent);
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
  const cache = new Map(Object.entries(initial));
  let rows = initial.recommended, page = 0, request = 0;
  const size = 12;
  const normalized = value => value.normalize('NFKC').toLocaleLowerCase('ru').trim();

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
    imageButton.dataset.enlarge = item.detail;
    imageButton.dataset.imageLabel = item.group + ' · ' + item.code;
    imageButton.dataset.imageCaption = 'Каталожный эскиз. Исполнение согласуем для вашего заказа.';
    imageButton.setAttribute('aria-label', 'Увеличить эскиз ' + item.code);
    const image = document.createElement('img');
    image.src = item.thumb; image.width = item.thumb_width; image.height = item.thumb_height;
    image.loading = 'lazy'; image.decoding = 'async'; image.alt = item.group + ' · ' + item.code;
    const plus = element('span', '+'); plus.setAttribute('aria-hidden', 'true');
    imageButton.append(image, plus);
    const copy = element('div', '', 'carved-card-copy');
    const action = element('button', 'Обсудить эскиз ↗', 'button secondary');
    action.type = 'button'; action.dataset.request = '';
    action.dataset.requestSubject = 'Хочу обсудить эскиз ' + item.code + ' из каталога ' + item.source + ', страница ' + item.page + '. Уточнить материал, размеры и стоимость.';
    copy.append(element('p', item.group), element('h3', item.code), element('small', item.source + ' · стр. ' + item.page), action);
    article.append(imageButton, copy);
    return article;
  }
  function render(scroll = false) {
    const query = normalized(search.value);
    const selected = rows.filter(item => (!group.value || item.group === group.value) &&
      normalized([item.id, item.code, item.group, item.source].join(' ')).includes(query));
    const pages = Math.ceil(selected.length / size);
    page = Math.min(page, Math.max(0, pages - 1));
    grid.replaceChildren(...selected.slice(page * size, (page + 1) * size).map(card));
    empty.hidden = selected.length > 0;
    pagination.hidden = pages <= 1;
    prev.disabled = page === 0; next.disabled = page + 1 >= pages;
    root.querySelector('[data-carved-page]').textContent = (page + 1) + ' / ' + (pages || 1);
    result.textContent = selected.length ? 'Показаны ' + (page * size + 1) + '–' + Math.min((page + 1) * size, selected.length) + ' из ' + selected.length + ' эскизов' : 'Ничего не найдено';
    if (scroll) result.scrollIntoView({ block: 'start', behavior: 'auto' });
  }
  function groups() {
    group.replaceChildren(new Option('Все темы', ''), ...[...new Set(rows.map(item => item.group))].map(name => new Option(name, name)));
  }
  async function load() {
    const token = ++request, key = source.value;
    error.hidden = empty.hidden = pagination.hidden = grid.hidden = true;
    grid.setAttribute('aria-busy', 'true');
    search.disabled = group.disabled = prev.disabled = next.disabled = true;
    result.textContent = 'Открываем подборку…';
    try {
      if (!cache.has(key)) {
        if (!['ermis', 'brutal'].includes(key)) throw Error('Unknown collection');
        const response = await fetch('/granitmaster-preview/assets/carved-' + key + '-data.js', { credentials: 'same-origin' });
        if (!response.ok) throw Error('Collection unavailable');
        const data = await response.json();
        if (!Array.isArray(data) || !data.length) throw Error('Empty collection');
        cache.set(key, data);
      }
      if (token !== request) return;
      rows = cache.get(key); page = 0; search.value = ''; groups(); render(); grid.hidden = false;
    } catch (e) {
      if (token === request) { error.hidden = false; result.textContent = 'Подборка временно недоступна'; pagination.hidden = true; }
    } finally {
      if (token === request) { grid.removeAttribute('aria-busy'); search.disabled = group.disabled = !error.hidden; }
    }
  }
  source.addEventListener('change', () => {
    history.replaceState(null, '', source.value === 'military' ? '#military' : location.pathname + location.search);
    load();
  });
  group.addEventListener('change', () => { page = 0; render(); });
  search.addEventListener('input', () => { page = 0; render(); });
  prev.addEventListener('click', () => { page--; render(true); });
  next.addEventListener('click', () => { page++; render(true); });
  root.querySelector('[data-carved-reset]').addEventListener('click', () => { search.value = group.value = ''; page = 0; render(); search.focus(); });
  root.querySelector('[data-carved-retry]').addEventListener('click', load);
  function military() {
    source.value = 'military'; load(); history.replaceState(null, '', '#military');
    root.querySelector('#carved-selection').scrollIntoView({ block: 'start', behavior: 'auto' });
  }
  root.querySelector('[data-carved-military]').addEventListener('click', military);
  groups(); render();
  if (location.hash === '#military') military();
})();
