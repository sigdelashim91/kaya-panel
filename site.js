const get = id => document.getElementById(id);
const menu = get('menu');
function navigation(open) {
  get('nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => navigation(menu.getAttribute('aria-expanded') !== 'true');
get('nav').onclick = () => navigation(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') navigation(false);
});

const tabs = Array.from(document.querySelectorAll('[data-slide]'));
let active = 0;
const shot = get('shot');
for (const tab of tabs) {
  tab.onclick = () => {
    for (const other of tabs) other.setAttribute('aria-pressed', String(other === tab));
    active = tabs.indexOf(tab);
    shot.src = 'shots/' + tab.dataset.slide + '.png';
    shot.alt = 'Kaya Panel ' + tab.textContent.trim();
    get('caption').textContent = tab.dataset.copy;
    if (dialog.open) syncLarge();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shot.animate([{opacity: .55}, {opacity: 1}], {duration: 240});
    }
  };
}
const dialog = document.querySelector('dialog');
function syncLarge() {
  get('large').src = shot.src;
  get('large').alt = shot.alt;
  get('count').textContent = (active + 1) + ' / ' + tabs.length;
}
function step(delta) {
  tabs[(active + delta + tabs.length) % tabs.length].click();
}
get('prev').onclick = () => step(-1);
get('next').onclick = () => step(1);
dialog.onkeydown = event => {
  if (event.key === 'ArrowLeft') step(-1);
  if (event.key === 'ArrowRight') step(1);
};
get('expand').onclick = document.querySelector('.frame').onclick = () => {
  syncLarge();
  dialog.showModal();
};
dialog.onclick = event => {
  if (event.target === dialog) dialog.close();
};

const sample = document.querySelector('.sample');
const controls = ['name', 'accent', 'theme', 'scene'];
function refresh() {
  get('host').textContent = get('name').value.trim() || 'Your hosting company';
  sample.classList.toggle('light', get('theme').value === 'Light');
  sample.style.setProperty('--accent', get('accent').value);
  sample.style.setProperty('--scene', get('scene').value === 'Lake' ? 'url(lake.jpg)' : 'url(castle.jpg)');
}
for (const id of controls) get(id).oninput = refresh;
let logo;
get('file').onchange = () => {
  if (logo) URL.revokeObjectURL(logo);
  const file = get('file').files[0];
  logo = file && ['image/png','image/jpeg','image/webp'].includes(file.type) ? URL.createObjectURL(file) : null;
  get('mark').src = logo || 'buildkaya-logo.svg';
};
get('reset').onclick = () => {
  get('name').value = get('name').defaultValue;
  get('accent').value = get('accent').defaultValue;
  get('theme').selectedIndex = get('scene').selectedIndex = 0;
  get('file').value = '';
  get('file').onchange();
  refresh();
};
refresh();
const agree = get('agree'), buy = get('buy');
if (agree && buy) {
  const syncBuy = () => {
    const ok = agree.checked;
    buy.setAttribute('aria-disabled', String(!ok));
    if (ok) {
      buy.href = buy.dataset.href;
      buy.removeAttribute('tabindex');
    } else {
      buy.removeAttribute('href');
      buy.setAttribute('tabindex', '0');
    }
  };
  const blockBuy = e => {
    e.preventDefault();
    agree.focus();
    agree.reportValidity();
  };
  agree.onchange = syncBuy;
  buy.onclick = e => { if (!agree.checked) blockBuy(e); };
  buy.onkeydown = e => { if (!agree.checked && (e.key === 'Enter' || e.key === ' ')) blockBuy(e); };
  addEventListener('pageshow', syncBuy);
  syncBuy();
}
