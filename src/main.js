import { UNITS, GAMES } from './data/units.js';
import { overallReadiness } from './lib/store.js';
import { teardown } from './lib/lifecycle.js';
import { renderHome } from './views/home.js';
import { renderUnit } from './views/unit-page.js';
import { renderReference } from './views/reference.js';
import { renderGames } from './views/games.js';
import { renderGame } from './views/game.js';
import { renderFinal } from './views/final.js';

const view = document.getElementById('view');
const side = document.getElementById('side');

document.querySelector('.skip-link')?.addEventListener('click', (event) => {
  event.preventDefault();
  view.focus({ preventScroll: false });
});

const ICONS = {
  study: '<svg class="nav-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 5.5V20.5"/><path d="M8 7h8"/></svg>',
  reference: '<svg class="nav-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/></svg>',
  games: '<svg class="nav-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1"/><circle cx="15.5" cy="15.5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="15.5" cy="8.5" r="1"/><circle cx="8.5" cy="15.5" r="1"/></svg>',
  final: '<svg class="nav-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16 9.5"/></svg>',
};

const NAV = [
  { key: 'home', href: '#/', label: 'Study', icon: 'study' },
  { key: 'reference', href: '#/reference', label: 'Reference', icon: 'reference' },
  { key: 'games', href: '#/games', label: 'Games', icon: 'games' },
  { key: 'final', href: '#/final', label: 'Final exam', icon: 'final' },
];

function pad(n) {
  return String(n).padStart(2, '0');
}

function sidebarHTML() {
  return `
    <a class="brand" href="#/">
      <span class="brand-orb" aria-hidden="true"></span>
      <span>
        <span class="brand-name">Chem Final</span>
        <span class="brand-sub">Final review</span>
      </span>
    </a>
    <nav class="nav" aria-label="Sections">
      ${NAV.map((item) => `
        <a class="nav-link" data-nav="${item.key}" href="${item.href}" aria-label="${item.label}">
          ${ICONS[item.icon]}
          <span>${item.label}</span>
          ${item.key === 'games' ? `<span class="nav-count">${GAMES.length}</span>` : ''}
        </a>`).join('')}
    </nav>
    <div class="side-units">
      <div class="nav-label">Units</div>
      ${UNITS.map((u) => `
        <a class="unit-link" data-unit="${u.num}" href="#/unit/${u.num}" data-accent="${u.accent}">
          <span class="u-num">${pad(u.num)}</span>
          <span>${u.title}</span>
        </a>`).join('')}
    </div>
    <div class="side-readiness">
      <div class="sr-top">
        <span class="sr-label">Final readiness</span>
        <span class="sr-val" id="side-readiness">0%</span>
      </div>
      <span class="meter"><i id="side-meter" style="width:0%"></i></span>
      <div class="sr-note">From games played and units marked studied.</div>
      <a class="btn btn-sm btn-block" href="#/final" style="margin-top:12px">Start a practice final</a>
    </div>`;
}

function paintSidebar(section, unitNum) {
  side.querySelectorAll('[data-nav]').forEach((link) => {
    const active = link.dataset.nav === section;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  side.querySelectorAll('[data-unit]').forEach((link) => {
    link.classList.toggle('active', section === 'unit' && Number(link.dataset.unit) === Number(unitNum));
  });
}

function paintReadiness() {
  const value = overallReadiness(UNITS);
  const label = document.getElementById('side-readiness');
  const meter = document.getElementById('side-meter');
  if (label) label.textContent = `${value}%`;
  if (meter) meter.style.width = `${value}%`;
}

function setTitle(text) {
  document.title = text ? `${text} | Chem Final` : 'Chem Final: study notes and games';
}

function notFound(root = view) {
  root.innerHTML = `
    <div class="card" style="margin-top:12vh;max-width:520px">
      <div class="card-kicker">404</div>
      <h1 class="display" style="font-size:3rem;margin-top:10px">Page not found.</h1>
      <p class="muted" style="margin-top:12px">That page is not part of the review. Head back to the units or pick a game.</p>
      <div class="row row-wrap gap-row" style="margin-top:20px">
        <a class="btn btn-primary" href="#/">Back to study</a>
        <a class="btn btn-ghost" href="#/games">All games</a>
      </div>
    </div>`;
  setTitle('Not found');
}

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  return parts;
}

function jumpToTop() {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  root.style.scrollBehavior = previous;
}

function route() {
  const parts = parseRoute();
  teardown();
  jumpToTop();

  // A fresh layer per route: the page transition restarts and the print,
  // width and reduced-motion rules apply to the real content element.
  const root = document.createElement('div');
  root.className = 'view';
  view.replaceChildren(root);

  if (!parts.length) {
    renderHome(root);
    setTitle('');
    paintSidebar('home');
    paintReadiness();
    view.focus({ preventScroll: true });
    return;
  }

  const [section, arg] = parts;

  if (section === 'unit') {
    const num = Number(arg);
    if (renderUnit(root, num)) {
      setTitle(`Unit ${pad(num)}: ${UNITS.find((u) => u.num === num)?.title || ''}`);
      paintSidebar('unit', num);
    } else notFound(root);
  } else if (section === 'reference') {
    renderReference(root);
    setTitle('Reference lab');
    paintSidebar('reference');
  } else if (section === 'games') {
    renderGames(root);
    setTitle('Games');
    paintSidebar('games');
  } else if (section === 'game' && arg) {
    if (renderGame(root, arg)) {
      const probe = document.querySelector('.game-head h1');
      setTitle(probe?.textContent || 'Game');
      paintSidebar('games');
    } else notFound(root);
  } else if (section === 'final') {
    renderFinal(root);
    setTitle('Final exam');
    paintSidebar('final');
  } else {
    notFound(root);
  }

  paintReadiness();
  jumpToTop();
  view.focus({ preventScroll: true });
}

side.innerHTML = sidebarHTML();
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('hashchange', route);
window.addEventListener('chem:progress', paintReadiness);

if (!location.hash) history.replaceState(null, '', '#/');
route();
