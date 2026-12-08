(() => {
  const directory = document.querySelector('[data-tag-directory]');
  const find = selector => directory.querySelector(selector);
  const form = find('[data-tag-search]');
  const input = find('#tag-query');
  const results = find('[data-tag-results]');
  const status = find('[data-tag-status]');
  const staticPages = find('[data-tag-pages]');
  const searchPages = find('[data-tag-search-pages]');
  const back = find('[data-tag-back]');
  const next = find('[data-tag-next]');
  const tags = JSON.parse(directory.dataset.tags);
  const pageSize = Number(directory.dataset.pageSize);
  const original = [...results.childNodes];
  const normalize = value => value.normalize('NFKC').toLowerCase();
  let page = 0;

  function render() {
    const query = normalize(input.value.trim());
    const terms = query.split(/\s+/);
    const matches = query ? tags.filter(tag => terms.every(term => normalize(tag.title).includes(term))) : [];
    const pages = Math.ceil(matches.length / pageSize);
    if (staticPages) staticPages.hidden = Boolean(query);
    searchPages.hidden = pages < 2;
    status.hidden = !query || matches.length > 0;
    status.textContent = status.hidden ? '' : directory.dataset.noResults;
    results.hidden = !status.hidden;
    find('[data-tag-indicator]').textContent = pages ? `${page + 1} / ${pages}` : '';
    back.disabled = page === 0;
    next.disabled = page + 1 >= pages;
    results.replaceChildren(...(query ? matches.slice(page * pageSize, (page + 1) * pageSize).map(tag => {
      const link = document.createElement('a');
      const count = document.createElement('span');
      link.href = tag.url;
      count.textContent = tag.count;
      link.append(tag.title + ' ', count);
      return link;
    }) : original));
  }

  function search() {
    page = 0;
    render();
  }
  form.addEventListener('submit', event => { event.preventDefault(); search(); });
  input.addEventListener('input', event => { if (!event.isComposing) search(); });
  input.addEventListener('compositionend', search);
  back.addEventListener('click', () => { page--; render(); });
  next.addEventListener('click', () => { page++; render(); });
  form.hidden = false;
})();
