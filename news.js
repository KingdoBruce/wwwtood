(() => {
const scrollBehavior = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
document.querySelector('[data-scroll-top]')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: scrollBehavior() }));
document.querySelector('[data-scroll-bottom]')?.addEventListener('click', () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: scrollBehavior() }));
const menu = document.querySelector('[data-mobile-menu]');
const header = document.querySelector('.masthead');
const theme = document.querySelector('[data-color-mode]');
const search = document.querySelector('[data-quick-search]');
const dialog = document.querySelector('#quick-search');

const updateHeaderHeight = () => {
  document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
};
updateHeaderHeight();
new ResizeObserver(updateHeaderHeight).observe(header);
const updateHeaderScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
window.addEventListener('scroll', updateHeaderScroll, { passive: true });
updateHeaderScroll();

const randomPosts = document.querySelector('[data-random-posts]');
if (randomPosts) {
  const posts = [...randomPosts.children];
  for (let i = posts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [posts[i], posts[j]] = [posts[j], posts[i]];
  }
  const selected = posts.slice(0, 5);
  for (const post of selected) post.hidden = false;
  randomPosts.replaceChildren(...selected);
}

const tagCloud = document.querySelector('.sidebar-tags .tag-cloud');
if (tagCloud) {
  const tags = [...tagCloud.children];
  const fitTagRows = () => {
    for (const tag of tags) tag.hidden = false;
    const rows = [];
    const overflow = tags.filter(tag => {
      const top = tag.offsetTop;
      if (!rows.includes(top)) rows.push(top);
      return rows.length > 3;
    });
    for (const tag of overflow) tag.hidden = true;
  };
  let previousWidth = -1;
  new ResizeObserver(entries => {
    const width = entries[0].contentRect.width;
    if (width !== previousWidth) {
      previousWidth = width;
      fitTagRows();
    }
  }).observe(tagCloud);
  fitTagRows();
  document.fonts.ready.then(fitTagRows);
}
const sidebar = document.querySelector('.meteor-home .news-columns > .news-sidebar');
if (sidebar) {
  const updateSidebarHeight = () => {
    sidebar.style.setProperty('--sidebar-height', sidebar.offsetHeight + 'px');
  };
  updateSidebarHeight();
  new ResizeObserver(updateSidebarHeight).observe(sidebar);
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  header.classList.toggle('menu-open', open);
}

header.classList.add('has-menu');
menu.hidden = false;
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!header.contains(event.target)) setMenu(false);
});
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const label = dark ? theme.dataset.lightLabel : theme.dataset.darkLabel;
  (theme.querySelector('[data-theme-label]') ?? theme).textContent = label;
  theme.setAttribute('aria-label', label);
  theme.setAttribute('aria-pressed', String(dark));
}
try { setTheme(localStorage.getItem('tood-color') === 'dark'); } catch { setTheme(false); }
theme.hidden = false;
theme.addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  setTheme(dark);
  try { localStorage.setItem('tood-color', dark ? 'dark' : 'light'); } catch { /* optional storage */ }
});

if (typeof dialog.showModal === 'function') {
  search.hidden = false;
  search.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('[data-close-search]').addEventListener('click', () => dialog.close());
}

const carousel = document.querySelector('[data-carousel]');
const controls = carousel?.querySelector('.news-controls');
if (controls) {
  const slides = [...carousel.querySelectorAll('.news-slide')];
  const progress = controls.querySelector('.news-progress span');
  const duration = 3000;
  let current = 0;
  let elapsed = 0;
  let tick = performance.now();
  function show(index) {
    current = (index + slides.length) % slides.length;
    elapsed = 0;
    progress.style.transform = 'scaleX(' + ((current + 1) / slides.length) + ')';
    for (const [i, slide] of slides.entries()) {
      const active = i === current;
      slide.classList.toggle('is-current', active);
      slide.inert = !active;
    }
  }
  for (const button of controls.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => show(current + Number(button.dataset.step)));
  }
  show(0);
  controls.hidden = false;
  setInterval(() => {
    const now = performance.now();
    if (!document.hidden && !carousel.matches(':hover, :focus-within')) {
      elapsed += Math.min(now - tick, 120);
      if (elapsed >= duration) show(current + 1);
    }
    tick = now;
  }, 50);
}

const picks = document.querySelector('[data-pick-next]');
if (picks) {
  const groups = [...document.querySelectorAll('[data-pick-group]')];
  let activeGroup = 0;
  picks.hidden = false;
  picks.addEventListener('click', () => {
    groups[activeGroup].hidden = true;
    activeGroup = (activeGroup + 1) % groups.length;
    groups[activeGroup].hidden = false;
  });
}

const filters = document.querySelector('.news-filter');
if (filters) {
  const articles = [...document.querySelectorAll('[data-feed-item]')];
  const empty = document.querySelector('[data-empty-feed]');
  const buttons = [...filters.querySelectorAll('button')];
  filters.hidden = false;
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const topic = button.dataset.topicFilter;
      for (const item of articles) item.hidden = !!topic && !item.dataset.topics.trim().split(/\s+/).includes(topic);
      for (const choice of buttons) choice.setAttribute('aria-pressed', String(choice === button));
      empty.hidden = articles.some(item => !item.hidden);
    });
  }
}
})();
