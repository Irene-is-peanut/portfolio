import { ROOMS, WORKS, workFile, roomById } from './works.js?v=15';
import { createGallery } from './room3d.js?v=15';
import {
  t, initI18n, currentLang, setLanguage, onLanguageChange,
  roomText, workText
} from './i18n.js?v=15';

initI18n();

const $ = (sel) => document.querySelector(sel);
const door = $('#door');
const topbar = $('#topbar');
const roombar = $('#roombar');
const indexLayer = $('#index');
const aboutLayer = $('#about');
const plateLayer = $('#plate');
const topbarRoom = $('#topbar-room');

let gallery = null;
let lastFocused = null;
let activeWork = null;

/** Clicking any work opens its complete project page in the current tab.
 *  Project/room travel in the hash, not the query: clean-URL preview servers
 *  301-redirect `work.html?p=...` to `/work` and drop the query string, which
 *  would leave the work page with no project. Fragments survive redirects. */
function workUrl(work, roomId) {
  const params = new URLSearchParams({ p: (work.source || '').replace(/\/$/, '') });
  if (roomId && roomId !== 'door') params.set('room', roomId);
  return `work.html#${params.toString()}`;
}
function openWork(work, roomId) {
  location.assign(workUrl(work, roomId));
}

function setChrome(visible) {
  topbar.hidden = !visible;
  roombar.hidden = !visible;
}

/* Shared by the "Enter the house" button and 3D-doorway / room-link entry. */
let chromeRevealed = false;
function revealChrome() {
  if (chromeRevealed) return;
  chromeRevealed = true;
  door.classList.add('is-leaving');
  setTimeout(() => {
    door.hidden = true;
    door.classList.remove('is-leaving');
    setChrome(true);
  }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 360);
}

function buildIndex() {
  const body = $('#index-body');
  body.innerHTML = '';
  const intro = document.createElement('p');
  intro.className = 'intro-line';
  intro.textContent = t('index.intro');
  body.appendChild(intro);

  for (const room of ROOMS) {
    const works = WORKS.filter((w) => w.room === room.id);
    const rt = roomText(room);
    const section = document.createElement('section');
    section.className = 'room-section';
    section.id = `index-${room.id}`;

    const head = document.createElement('div');
    head.className = 'room-section-head';
    const h2 = document.createElement('h2');
    h2.textContent = rt.name;
    const note = document.createElement('p');
    note.textContent = rt.note;
    head.append(h2, note);
    section.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'work-grid';
    for (const work of works) {
      const wt = workText(work);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'work-item';
      const ratio = work.maxW / work.maxH;
      if (ratio > 1.55) btn.classList.add('is-wide');
      else if (ratio < 0.82) btn.classList.add('is-narrow');
      btn.setAttribute('aria-label', t('index.inspect', { title: wt.title }));
      const img = document.createElement('img');
      img.alt = wt.title;
      img.loading = 'lazy';
      const reveal = () => img.classList.add('is-loaded');
      img.addEventListener('load', reveal, { once: true });
      img.addEventListener('error', reveal, { once: true });
      img.src = workFile(work);
      if (img.complete && img.naturalWidth) reveal();
      const cap = document.createElement('div');
      cap.className = 'work-caption';
      const title = document.createElement('strong');
      title.textContent = wt.title;
      const meta = document.createElement('span');
      meta.textContent = wt.note || rt.name;
      cap.append(title, meta);
      btn.append(img, cap);
      btn.addEventListener('click', () => openWork(work));
      grid.appendChild(btn);
    }
    section.appendChild(grid);
    body.appendChild(section);
  }
}

/** Text-only plate refresh, used when the language changes under an open plate. */
function updatePlateCopy(work) {
  const wt = workText(work);
  $('#plate-img').alt = wt.title;
  $('#plate-title').textContent = wt.title;
  $('#plate-note').textContent = [wt.note, roomText(roomById(work.room)).name].filter(Boolean).join(' · ');
}

function openPlate(work) {
  lastFocused = document.activeElement;
  activeWork = work;
  const img = $('#plate-img');
  const loading = $('#plate-loading');
  const ready = () => { img.classList.add('is-ready'); loading.hidden = true; };
  img.classList.remove('is-ready');
  loading.hidden = false;
  img.onload = ready;
  img.onerror = ready;
  img.src = workFile(work);
  updatePlateCopy(work);
  if (img.complete && img.naturalWidth) ready();
  $('#plate-file').href = workFile(work);
  $('#plate-all').href = workUrl(work);
  plateLayer.hidden = false;
  gallery?.setActive(false);
  $('#plate-close').focus();
}

function closePlate() {
  plateLayer.hidden = true;
  activeWork = null;
  $('#plate-loading').hidden = true;
  $('#plate-img').removeAttribute('src');
  gallery?.setActive(true);
  lastFocused?.focus?.();
}

function openLayer(layer) {
  lastFocused = document.activeElement;
  layer.hidden = false;
  gallery?.setActive(false);
  layer.querySelector('.layer-close')?.focus();
}

function closeLayer(layer) {
  layer.hidden = true;
  gallery?.setActive(true);
  lastFocused?.focus?.();
}

function updateRoomUI(roomId) {
  topbarRoom.textContent = roomText(roomById(roomId)).name;
  for (const btn of roombar.querySelectorAll('.room-link')) {
    btn.setAttribute('aria-current', btn.dataset.room === roomId ? 'true' : 'false');
  }
}

function enterRoom(roomId = 'fashion', instant = false) {
  updateRoomUI(instant ? roomId : 'fashion');
  revealChrome();
  // Footer deep links land directly in the chosen room; the main CTA keeps
  // the cinematic walk through the portico.
  if (instant && roomId !== 'fashion') gallery?.jumpToRoom(roomId);
  else gallery?.goToRoom(roomId);
}

function goHome() {
  closeLayer(indexLayer);
  closeLayer(aboutLayer);
  closePlate();
  chromeRevealed = false;
  setChrome(false);
  door.hidden = false;
  gallery?.goToRoom('door');
  updateRoomUI('door');
}

buildIndex();

$('#enter-room').addEventListener('click', () => enterRoom());
$('#door-index').addEventListener('click', (e) => { e.preventDefault(); openLayer(indexLayer); });
$('#door-about').addEventListener('click', (e) => { e.preventDefault(); openLayer(aboutLayer); });
$('#top-index').addEventListener('click', () => openLayer(indexLayer));
$('#top-about').addEventListener('click', () => openLayer(aboutLayer));
$('#top-home').addEventListener('click', goHome);
$('#index-close').addEventListener('click', () => closeLayer(indexLayer));
$('#about-close').addEventListener('click', () => closeLayer(aboutLayer));
$('#plate-close').addEventListener('click', closePlate);
$('#plate-img').addEventListener('click', () => { if (activeWork) openWork(activeWork); });

for (const btn of roombar.querySelectorAll('.room-link')) {
  btn.addEventListener('click', () => {
    gallery?.goToRoom(btn.dataset.room);
    updateRoomUI(btn.dataset.room);
  });
}

// The masthead's bottom rail is a real room index, not a static caption.
for (const btn of door.querySelectorAll('.door-room-link')) {
  btn.addEventListener('click', () => enterRoom(btn.dataset.room, true));
}

// One toggle on every visible chrome strip: door, topbar, and each layer head.
for (const btn of document.querySelectorAll('[data-lang-toggle]')) {
  btn.addEventListener('click', () => setLanguage(currentLang() === 'zh' ? 'en' : 'zh'));
}

onLanguageChange(() => {
  buildIndex();
  updateRoomUI(gallery?.currentRoom?.() || 'door');
  if (activeWork) updatePlateCopy(activeWork);
  gallery?.setLanguage?.(currentLang());
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!plateLayer.hidden) closePlate();
  else if (!indexLayer.hidden) closeLayer(indexLayer);
  else if (!aboutLayer.hidden) closeLayer(aboutLayer);
});

try {
  gallery = createGallery($('#stage-canvas'), {
    onSelectWork: (work) => openWork(work, gallery?.currentRoom?.()),
    onRoomChange: updateRoomUI,
    onEnterHouse: revealChrome
  });
  // `#room=<id>` (from a work page's return link) and `?room=<id>` both land
  // straight in a room; the hash form survives clean-URL redirects.
  const hashRoom = new URLSearchParams(location.hash.replace(/^#/, '')).get('room');
  const requested = new URLSearchParams(location.search).get('room') || hashRoom;
  if (requested && roomById(requested)) {
    chromeRevealed = true;
    door.hidden = true;
    setChrome(true);
    gallery.jumpToRoom(requested);
    updateRoomUI(requested);
  } else if (location.hash === '#index') {
    door.hidden = true;
    setChrome(false);
    openLayer(indexLayer);
  } else if (location.hash === '#about') {
    door.hidden = true;
    setChrome(false);
    openLayer(aboutLayer);
  } else if (location.hash.startsWith('#work=')) {
    const work = WORKS.find((w) => w.id === location.hash.slice(6));
    if (work) {
      door.hidden = true;
      setChrome(false);
      openPlate(work);
    }
  }
} catch (err) {
  console.warn('WebGL unavailable, opening the 2D index instead.', err);
  door.hidden = true;
  setChrome(false);
  openLayer(indexLayer);
}
