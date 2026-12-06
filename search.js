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
      const text = [post.title, post.description, ...post.topics].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    });
    status.textContent = matches.length ? search.dataset.matches.replace('{count}', matches.length) : search.dataset.none;
    for (const post of matches) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = post.url;
      link.textContent = post.title;
      item.append(link);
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
