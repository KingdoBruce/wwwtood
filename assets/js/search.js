const search = document.querySelector('#search');
const form = search.querySelector('form');
const input = form.elements.q;
const status = document.querySelector('#search-status');
const results = document.querySelector('#search-results');
let index;

async function showResults() {
  const query = input.value.trim();
  results.replaceChildren();
  if (!query) {
    status.textContent = search.dataset.prompt;
    return;
  }
  status.textContent = search.dataset.loading;
  try {
    index ??= fetch(search.dataset.index).then(response => {
      if (!response.ok) throw new Error('无法加载搜索索引');
      return response.json();
    }).catch(error => {
      index = undefined;
      throw error;
    });
    const posts = await index;
    if (input.value.trim() !== query) return;
    const terms = query.toLowerCase().split(/\s+/);
    const matches = posts.filter(post => {
      const text = [post.title, post.description, ...post.topics, ...(post.tags ?? []), ...(post.keywords ?? [])].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    });
    status.textContent = matches.length ? search.dataset.matches.replace('{count}', matches.length) : search.dataset.none;
    for (const post of matches) {
      const item = document.createElement('li');
      const mark = document.createElement(post.thumbnail ? 'img' : 'span');
      mark.className = 'result-mark';
      if (post.thumbnail) {
        mark.src = post.thumbnail;
        mark.alt = '';
        mark.loading = 'lazy';
        mark.width = 328;
        mark.height = 208;
      } else {
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = post.topics[0] ?? 'TOOD';
      }
      const details = document.createElement('div');
      const title = document.createElement('h2');
      const link = document.createElement('a');
      link.href = post.url;
      link.textContent = post.title;
      title.append(link);
      const summary = document.createElement('p');
      summary.textContent = post.description;
      const meta = document.createElement('div');
      meta.className = 'result-meta';
      for (const topic of post.topics) {
        const badge = document.createElement('span');
        badge.textContent = topic;
        meta.append(badge);
      }
      if (post.date) {
        const date = document.createElement('time');
        date.dateTime = post.date;
        date.textContent = post.date.slice(5);
        meta.append(date);
      }
      if (post.readingTime) {
        const length = document.createElement('small');
        length.textContent = post.readingTime;
        meta.append(length);
      }
      details.append(title, summary, meta);
      item.append(mark, details);
      results.append(item);
    }
  } catch {
    status.textContent = search.dataset.failure;
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const url = new URL(location.href);
  const query = input.value.trim();
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  history.replaceState(null, '', url);
  showResults();
});
input.value = new URLSearchParams(location.search).get('q') ?? '';
if (input.value) showResults();
