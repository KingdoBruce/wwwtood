(() => {
const menu = document.querySelector('[data-mobile-menu]');
const header = document.querySelector('.masthead');
const theme = document.querySelector('[data-color-mode]');
const search = document.querySelector('[data-quick-search]');
const dialog = document.querySelector('#quick-search');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  header.classList.toggle('menu-open', open);
}

header.classList.add('has-menu');
menu.hidden = false;
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  theme.textContent = dark ? theme.dataset.lightLabel : theme.dataset.darkLabel;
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
  const selectors = [...controls.querySelectorAll('[data-slide]')];
  const pause = controls.querySelector('[data-pause]');
  const progress = controls.querySelector('.news-progress span');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 7000;
  let current = 0;
  let elapsed = 0;
  let tick = performance.now();
  let paused = motion.matches;

  function updatePause() {
    pause.textContent = paused ? carousel.dataset.play : carousel.dataset.pauseLabel;
  }
  function show(index) {
    current = (index + slides.length) % slides.length;
    elapsed = 0;
    progress.style.transform = 'scaleX(0)';
    for (const [i, slide] of slides.entries()) {
      const active = i === current;
      slide.classList.toggle('is-current', active);
      slide.inert = !active;
      if (active) selectors[i].setAttribute('aria-current', 'true');
      else selectors[i].removeAttribute('aria-current');
    }
  }
  for (const button of selectors) button.addEventListener('click', () => show(Number(button.dataset.slide)));
  for (const button of controls.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => show(current + Number(button.dataset.step)));
  }
  pause.addEventListener('click', () => {
    paused = !paused;
    updatePause();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      paused = true;
      updatePause();
    }
  });
  updatePause();
  controls.hidden = false;
  setInterval(() => {
    const now = performance.now();
    if (!paused && !document.hidden && !carousel.matches(':hover, :focus-within')) {
      elapsed += Math.min(now - tick, 120);
      if (elapsed >= duration) show(current + 1);
      else progress.style.transform = 'scaleX(' + (elapsed / duration) + ')';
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
