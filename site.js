const canvasWidth = 1920;
function updateScale() {
  const root = document.documentElement;
  root.style.setProperty('--scale', root.clientWidth / canvasWidth);
  root.style.setProperty('--header-scale', Math.min(1, (root.clientWidth - 24) / 1546));
}
updateScale();
window.addEventListener('resize', updateScale);

const navigation = document.querySelector('.header nav');
const toggle = navigation.querySelector('.toggle');
const menu = document.querySelector('#chapter-menu');

const links = Array.from(navigation.querySelectorAll('a'));
const [dream, intro] = links;
const dot = intro.querySelector('img');

function showSelectedSection() {
  const selected = links.find(link => link.hash === location.hash) || intro;
  for (const link of links) link.removeAttribute('aria-current');
  selected.setAttribute('aria-current', 'location');
  selected.prepend(dot);
  const visibleChapter = selected === dream ? intro : selected;
  navigation.insertBefore(visibleChapter, menu);
  menu.replaceChildren(...links.filter(link => link !== dream && link !== visibleChapter));
}
showSelectedSection();
window.addEventListener('hashchange', showSelectedSection);

function setMenuOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  menu.classList.toggle('is-open', open);
  menu.inert = !open;
}

toggle.addEventListener('click', () => {
  setMenuOpen(toggle.getAttribute('aria-expanded') === 'false');
});

navigation.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  if (menu.contains(link) && document.activeElement === link) toggle.focus({ preventScroll: true });
  setMenuOpen(false);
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
