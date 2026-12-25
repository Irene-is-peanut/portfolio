/**
 * Complete-work page.
 *
 * A quiet, scrolling reading room for every original image of one project.
 * The catalogue (works.js) supplies the localised title / note / room, and
 * galleries.js supplies the ordered, byte-identical original files. Reached by
 * clicking any work in the 3D house or the 2D index (same-tab navigation).
 */
import { WORKS, roomById } from './works.js?v=15';
import { galleryFor } from './galleries.js?v=15';
import {
  t, initI18n, currentLang, setLanguage, onLanguageChange,
  roomText, workText
} from './i18n.js?v=15';

initI18n();

/* Project-level titles (EN / ZH). A project is not the same thing as the first
   work mounted on its wall, so it gets its own name rather than workText(). */
const PROJECT_TITLES = {
  'fashion/the-laurel-pulse': ['The Laurel Pulse', '月桂的脉动'],
  'fashion/harbor': ['Harbor', '港湾'],
  'fashion/cyber-buddah': ['Life of a Cyber Buddah', '赛博佛的一生'],
  'fashion/love-in-a-fallen-city': ['Love in a Fallen City', '倾城之恋'],
  'fashion/boy-group-stage-costume-design': ['Boy Group Stage Costume Design', '男团舞台服装设计'],
  'fashion/whirling-breath-continued': ['Whirling Breath', '回旋的呼吸'],
  'sculpture/she-who-turns-to-air': ['She Who Turns to Air', '化为空气的她'],
  'sculpture/blooming-cradle': ['Blooming Cradle', '盛放的摇篮'],
  'sculpture/waves': ['Waves', '浪'],
  'sculpture/what-you-dont-see': ['What You Don’t See', '未见之物'],
  'zine/beking-photo-album': ['Beking Photo Album', 'Beking 影像集'],
  'zine/finding-my-room': ['Finding My Room', '寻找我的房间'],
  'zine/life-of-a-cyber-buddah': ['Life of a Cyber Buddah', '赛博佛的一生'],
  'zine/life-of-a-ny-rat': ['Life of a NY Rat', '纽约鼠的一生'],
  'zine/the-world-is-your-playground-1': ['The World Is Your Playground', '世界是你的游乐场'],
  'still-moving-image/still-moving-image': ['Still moving image', '静动影像'],
  'still-moving-image/shadow-1': ['Shadow', '影']
};
function projectTitle() {
  const pair = PROJECT_TITLES[project];
  if (pair) return currentLang() === 'zh' ? pair[1] : pair[0];
  return workText(representative).title || project.split('/').pop() || 'Irene Li';
}

const $ = (sel) => document.querySelector(sel);
/* Same-tab navigation carries p/room in the hash. Some preview servers
   redirect `/work.html?p=...` to `/work` and drop the query, so the hash is
   authoritative; the query is still accepted for older shared links. */
const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''));
const queryParams = new URLSearchParams(location.search);
const param = (key) => hashParams.get(key) || queryParams.get(key) || '';
const project = param('p').replace(/\/$/, '');
const returnRoom = param('room');
const images = galleryFor(project);
const representative = WORKS.find((w) => (w.source || '').replace(/\/$/, '') === project);
const homeUrl = returnRoom && roomById(returnRoom) ? `index.html#room=${encodeURIComponent(returnRoom)}` : 'index.html';

$('#work-back').href = homeUrl;
$('#work-foot-back').href = homeUrl;

/** Build the image column once; captions are repainted on language change. */
function buildGallery() {
  const gallery = $('#work-gallery');
  gallery.innerHTML = '';
  $('#work-empty').hidden = images.length > 0;

  images.forEach((image, i) => {
    const figure = document.createElement('figure');
    figure.className = 'work-figure';

    const frame = document.createElement('div');
    frame.className = 'work-figure-frame';
    frame.style.aspectRatio = `${image.w} / ${image.h}`;

    const loading = document.createElement('div');
    loading.className = 'work-figure-loading';
    const spinner = document.createElement('span');
    spinner.className = 'plate-spinner';
    spinner.setAttribute('aria-hidden', 'true');
    const loadingText = document.createElement('span');
    loadingText.textContent = t('work.loading');
    loading.append(spinner, loadingText);

    const img = document.createElement('img');
    img.alt = `${$('#work-title').textContent || 'Irene Li'} — ${String(i + 1).padStart(2, '0')}`;
    img.width = image.w;
    img.height = image.h;
    img.loading = 'lazy';
    img.decoding = 'async';
    const ready = () => { img.classList.add('is-loaded'); loading.hidden = true; };
    img.addEventListener('load', ready, { once: true });
    img.addEventListener('error', ready, { once: true });
    img.src = image.file;
    if (img.complete && img.naturalWidth) ready();

    frame.append(loading, img);

    const cap = document.createElement('figcaption');
    cap.className = 'work-figure-cap';
    const number = document.createElement('span');
    number.textContent = `${String(i + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}`;
    const open = document.createElement('a');
    open.href = image.file;
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    open.textContent = t('work.openOriginal');
    cap.append(number, open);

    figure.append(frame, cap);
    gallery.appendChild(figure);
  });
}

/** Repaint all localised text (and the caption links) after a language switch. */
function paint() {
  const rt = roomText(roomById(representative?.room));
  const title = projectTitle();

  document.title = `${title} — Irene Li`;
  $('#work-title').textContent = title;
  $('#work-eyebrow').textContent = t('work.eyebrow', { room: rt.name });
  $('#work-note').textContent = rt.note;
  $('#work-count').textContent = t('work.count', { count: images.length });
  $('#work-room-link').textContent = t('work.backRoom', { room: rt.name });
  $('#work-room-link').href = representative ? `index.html#room=${encodeURIComponent(representative.room)}` : 'index.html';

  for (const a of document.querySelectorAll('.work-figure-cap a')) {
    a.textContent = t('work.openOriginal');
  }
  $('#work-gallery').querySelectorAll('.work-figure-loading span:last-child').forEach((el) => {
    el.textContent = t('work.loading');
  });
}

paint();
buildGallery();
// img.alt carries the localised title; keep it in sync after a switch.
onLanguageChange(() => {
  paint();
  const title = projectTitle();
  $('#work-gallery').querySelectorAll('img').forEach((img, i) => {
    img.alt = `${title} — ${String(i + 1).padStart(2, '0')}`;
  });
});

for (const btn of document.querySelectorAll('[data-lang-toggle]')) {
  btn.addEventListener('click', () => setLanguage(currentLang() === 'zh' ? 'en' : 'zh'));
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') location.href = homeUrl;
});
