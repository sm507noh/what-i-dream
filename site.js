const canvasWidth = 1920;
function updateScale() {
  const root = document.documentElement;
  root.style.setProperty('--scale', root.clientWidth / canvasWidth);
  root.style.setProperty('--header-scale', Math.min(1, (root.clientWidth - 24) / 1546));
}
updateScale();
window.addEventListener('resize', updateScale);

const hero = document.querySelector('.hero');
const explore = hero.querySelector('.explore');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateHeroIntro() {
  const distance = Math.max(0, window.scrollY);
  const progress = Math.min(1, distance / Math.min(240, window.innerHeight * 0.28));
  const opacity = 1 - progress * progress * (3 - 2 * progress);
  hero.style.setProperty('--intro-opacity', opacity);
  const scale = hero.getBoundingClientRect().width / hero.offsetWidth;
  const hold = reducedMotion.matches ? 0 : Math.min(distance / scale, 80);
  hero.style.setProperty('--intro-hold', hold + 'px');
  explore.style.visibility = progress === 1 ? 'hidden' : 'visible';
}
const navigation = document.querySelector('.header nav');
const toggle = navigation.querySelector('.toggle');
const menu = document.querySelector('#chapter-menu');

const links = Array.from(navigation.querySelectorAll('a'));
const intro = navigation.querySelector('a[href="#intro"]');
const dot = intro.querySelector('img');

const compactLink = intro.cloneNode(false);
intro.before(compactLink);
const chapters = links.slice(1).map(link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
}));
let activeLink;

function renderHeader() {
  const expanded = !menu.inert;
  compactLink.style.display = expanded ? 'none' : '';
  intro.style.display = expanded ? '' : 'none';
  compactLink.href = activeLink.hash;
  compactLink.textContent = activeLink.textContent;
  const visibleLink = expanded ? activeLink : compactLink;
  for (const link of [...links, compactLink]) link.removeAttribute('aria-current');
  visibleLink.setAttribute('aria-current', 'location');
  visibleLink.prepend(dot);
}

function updateCurrentSection() {
  updateHeroIntro();
  const marker = Math.max(76, Math.min(120, window.innerHeight / 4));
  let current = intro;
  for (const { link, section } of chapters) {
    if (section.getBoundingClientRect().top > marker) break;
    current = link;
  }
  if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight) {
    current = chapters[chapters.length - 1].link;
  }
  if (current === activeLink) return;
  activeLink = current;
  renderHeader();
}

updateCurrentSection();
window.addEventListener('scroll', updateCurrentSection, { passive: true });
window.addEventListener('resize', updateCurrentSection);
window.addEventListener('pageshow', updateCurrentSection);

function setMenuOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  menu.classList.toggle('is-open', open);
  menu.inert = !open;
  renderHeader();
}

toggle.addEventListener('click', () => {
  setMenuOpen(toggle.getAttribute('aria-expanded') === 'false');
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || menu.inert) return;
  setMenuOpen(false);
  toggle.focus();
});

document.addEventListener('click', event => {
  if (!menu.inert && !navigation.contains(event.target)) setMenuOpen(false);
});

const heroPhoto = document.querySelector('.hero-photo');
async function loadHeroPhoto() {
  const parts = await Promise.all([0, 1, 2].map(async part => {
    const response = await fetch(`${heroPhoto.dataset.source}.part${part}`);
    if (!response.ok) throw new Error(`Hero image part ${part} returned ${response.status}`);
    return response.arrayBuffer();
  }));
  const imageUrl = URL.createObjectURL(new Blob(parts, { type: 'image/png' }));
  const releaseImage = () => URL.revokeObjectURL(imageUrl);
  heroPhoto.addEventListener('load', releaseImage, { once: true });
  heroPhoto.addEventListener('error', releaseImage, { once: true });
  heroPhoto.src = imageUrl;
}
loadHeroPhoto().catch(error => console.error('Unable to load the hero image', error));
