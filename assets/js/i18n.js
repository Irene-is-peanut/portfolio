/**
 * Bilingual copy for The Toile Archive (English / Simplified Chinese).
 *
 * The site is static and dependency-free: this module owns every piece of
 * interface text, language detection, persistence, and the small pub/sub used
 * to repaint both the DOM and the WebGL canvas lettering on a language change.
 *
 * Artwork titles and room names stay in works.js (English, the catalogue's
 * source of truth); their Chinese counterparts live in the two maps below so
 * the catalogue itself never needs to be edited for translation work.
 */

const STORAGE_KEY = 'toile-archive:lang';
const LANGS = ['en', 'zh'];

/* -------------------------------------------------------------------------- */
/* Interface strings                                                          */
/* -------------------------------------------------------------------------- */

const EN = {
  'meta.title': 'Irene Li — Fashion Designer · The Toile Archive',
  'meta.description': 'The Toile Archive: a walkable house of garments, forms, and printed matter by fashion designer Irene Li, based in New York.',
  'og.title': 'Irene Li — The Toile Archive',
  'og.description': 'A house of garments, forms, and printed matter. Walk four rooms of original work by fashion designer Irene Li.',

  'door.topNote': 'Fashion designer · New York',
  'door.eyebrow': '01 — The Toile Archive',
  'door.lede': 'A house of garments, forms, and printed matter. Step inside to walk four rooms of original work.',
  'door.enter': 'Enter the house',
  'door.enterNote': 'or click the doorway',

  'nav.index': 'Index',
  'nav.about': 'About',
  'nav.close': 'Close',
  'nav.hint': 'Drag to look · Click a work to inspect',
  'nav.roomsAria': 'Exhibition rooms',
  'nav.homeAria': 'Return to the house',
  'room.entrance': 'The entrance',
  'room.fashion': 'Fashion',
  'room.sculpture': 'Sculpture',
  'room.zine': 'Zine',
  'room.still-moving-image': 'Still moving image',

  'lang.switchLabel': '中文',
  'lang.switchAria': 'Switch to Chinese',

  'index.aria': 'Work index',
  'index.title': 'Index',
  'index.intro': 'Irene Li is a fashion designer based in New York, working across costume, ready-to-wear, sculpture, zines, and moving image.',
  'index.inspect': 'Inspect {title}',

  'about.aria': 'About Irene Li',
  'about.title': 'About',
  'about.p1': 'Irene Li is a fashion designer from Shanghai, China, currently studying Fashion Design at Parsons School of Design in New York. Her work moves between costume, ready-to-wear, sculpture, and zines, often beginning with the body as a site of transformation — through draping, botanical forms, and imagined worlds.',
  'about.p2': 'The Laurel Pulse was created for the 2024 Costume Art theme of the Met Costume Institute Gala, The Vital Body: Fashion & Catholic Imagery, and selected as one of five national finalists in the Met Costume Institute x Vogue competition.',
  'about.fact.basedIn': 'Based in',
  'about.fact.from': 'From',
  'about.fact.studies': 'Studies',
  'about.fact.instagram': 'Instagram',
  'about.fact.contact': 'Contact',
  'about.value.newYork': 'New York',
  'about.value.shanghai': 'Shanghai, China',
  'about.value.studies': 'Fashion Design, Parsons School of Design',

  'plate.aria': 'Artwork detail',
  'plate.loading': 'Loading original work…',
  'plate.file': 'Open original file',
  'plate.all': 'View all images of this work',

  'work.aria': 'Complete work',
  'work.back': '← Back to the house',
  'work.backRoom': 'Back to {room}',
  'work.eyebrow': 'Complete work · {room}',
  'work.count': '{count} images',
  'work.loading': 'Loading…',
  'work.openOriginal': 'Open original',
  'work.empty': 'This work has no images yet.',

  'facade.vitrine.costume': 'COSTUME · READY-TO-WEAR',
  'facade.vitrine.form': 'FORM · STAGE COSTUME',
  'facade.plaque': 'THE TOILE ARCHIVE   ·   FASHION DESIGNER   ·   NEW YORK',
  'facade.loading': 'LOADING'
};

const ZH = {
  'meta.title': 'Irene Li — 时装设计师 · 坯布档案',
  'meta.description': '坯布档案：时装设计师 Irene Li 的一座可漫游之屋，收藏服装、形态与印刷物，现居纽约。',
  'og.title': 'Irene Li — 坯布档案',
  'og.description': '一座容纳服装、形态与印刷物的房子。漫步四个房间，观看时装设计师 Irene Li 的原创作品。',

  'door.topNote': '时装设计师 · 纽约',
  'door.eyebrow': '01 — 坯布档案',
  'door.lede': '一座容纳服装、形态与印刷物的房子。走进来，漫步四个房间的原创作品。',
  'door.enter': '进入宅邸',
  'door.enterNote': '或点击门洞',

  'nav.index': '索引',
  'nav.about': '关于',
  'nav.close': '关闭',
  'nav.hint': '拖动环视 · 点击作品查看',
  'nav.roomsAria': '展厅',
  'nav.homeAria': '返回宅邸',
  'room.entrance': '入口',
  'room.fashion': '时装',
  'room.sculpture': '雕塑',
  'room.zine': '独立刊物',
  'room.still-moving-image': '静动影像',

  'lang.switchLabel': 'English',
  'lang.switchAria': '切换为英文',

  'index.aria': '作品索引',
  'index.title': '索引',
  'index.intro': 'Irene Li 是常驻纽约的时装设计师，创作横跨戏服、成衣、雕塑、独立刊物与影像。',
  'index.inspect': '查看 {title}',

  'about.aria': '关于 Irene Li',
  'about.title': '关于',
  'about.p1': 'Irene Li 来自中国上海，现于纽约帕森斯设计学院攻读服装设计。她的创作游走于戏服、成衣、雕塑与独立刊物之间，常以身体作为转化的场所——通过立体裁剪、植物形态与想象中的世界展开。',
  'about.p2': '《月桂的脉动》为 2024 年大都会博物馆服装学院慈善晚宴主题「The Vital Body: Fashion & Catholic Imagery」而创作，并入选 Met 服装学院 × Vogue 竞赛全美五强。',
  'about.fact.basedIn': '现居',
  'about.fact.from': '来自',
  'about.fact.studies': '就读',
  'about.fact.instagram': 'Instagram',
  'about.fact.contact': '联系',
  'about.value.newYork': '纽约',
  'about.value.shanghai': '中国上海',
  'about.value.studies': '服装设计，帕森斯设计学院',

  'plate.aria': '作品详情',
  'plate.loading': '正在加载原作…',
  'plate.file': '打开原文件',
  'plate.all': '查看该作品全部图片',

  'work.aria': '完整作品',
  'work.back': '← 返回宅邸',
  'work.backRoom': '返回{room}',
  'work.eyebrow': '完整作品 · {room}',
  'work.count': '共 {count} 张图片',
  'work.loading': '加载中…',
  'work.openOriginal': '打开原图',
  'work.empty': '该作品暂无图片。',

  'facade.vitrine.costume': '戏服 · 成衣',
  'facade.vitrine.form': '形态 · 舞台服装',
  'facade.plaque': '坯布档案   ·   时装设计师   ·   纽约',
  'facade.loading': '加载中'
};

const DICT = { en: EN, zh: ZH };

/* -------------------------------------------------------------------------- */
/* Catalogue translations, keyed by id / original English note                 */
/* -------------------------------------------------------------------------- */

const ZH_ROOM_NOTES = {
  fashion: '戏服、成衣，以及两者之间的过程。',
  sculpture: '铸造的形态、织物与光。',
  zine: '印刷的碎片与收集的世界。',
  'still-moving-image': 'Super 8 胶片帧与安静的习作。'
};

const ZH_WORK_TITLES = {
  'laurel-pulse': '月桂的脉动',
  'laurel-pulse-board-2': '月桂的脉动',
  'harbor-board': '港湾',
  'harbor-process': '港湾 — 成衣制作过程',
  'cyber-buddah-board': '赛博佛的一生',
  'historical-costume-lineup': '倾城之恋',
  'boy-group-blue': '男团舞台服装设计',
  'boy-group-portrait': '男团舞台服装设计',
  'fallen-city': '倾城之恋',
  'whirling-breath': '回旋的呼吸',
  'she-who-turns-to-air': '化为空气的她',
  'she-who-turns-to-air-detail': '化为空气的她',
  'blooming-cradle': '盛放的摇篮',
  'blooming-cradle-study': '盛放的摇篮',
  'waves-installation': '浪',
  'waves-vertical': '浪',
  'what-you-dont-see': '未见之物',
  'beking-photo-album': 'Beking 影像集',
  'finding-my-room': '寻找我的房间',
  'cyber-buddah-zine': '赛博佛的一生',
  'cyber-buddah-zine-2': '赛博佛的一生',
  'life-of-a-ny-rat': '纽约鼠的一生',
  'world-is-your-playground': '世界是你的游乐场',
  'shadow-film': '影',
  'one-valentines-day': '某个情人节',
  'dear-little-island': '亲爱的小岛',
  'little-goodbye': '小小的告别',
  'shadow-note': '影'
};

const ZH_NOTES = {
  'Costume art for the 2024 Met Costume Institute theme, The Vital Body': '为 2024 年 Met 服装学院主题「The Vital Body」创作的服装艺术',
  'Costume art board II': '服装艺术板 II',
  'Design board': '设计板',
  'Process board': '过程板',
  'Costume research board': '服装调研板',
  'Historical costume lineup': '历史服装系列图',
  'Costume illustration': '服装插画',
  'Costume study': '服装研究',
  'Garment study': '服装结构研究',
  'Detail': '局部',
  'Form study': '形态研究',
  'Installation': '装置',
  'Light study': '光影研究',
  'Cloth installation': '织物装置',
  'Zine spread': '跨页',
  'Zine page': '内页',
  'Super 8 film still': 'Super 8 胶片剧照',
  'Printed note': '印刷手记'
};

/* -------------------------------------------------------------------------- */
/* Language state                                                             */
/* -------------------------------------------------------------------------- */

function browserLanguage() {
  const candidates = [
    ...(navigator.languages || []),
    navigator.language,
    navigator.userLanguage
  ].filter(Boolean);
  return candidates.some((l) => /^zh([-_]|$)/i.test(l)) ? 'zh' : 'en';
}

let current = 'en';
const listeners = new Set();

export function currentLang() {
  return current;
}

export function t(key, vars) {
  let text = DICT[current][key] ?? DICT.en[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, value);
    }
  }
  return text;
}

/** Localised display fields for a ROOMS entry (never mutates the catalogue). */
export function roomText(room) {
  if (!room) return { name: t('room.entrance'), note: '' };
  return {
    name: t(`room.${room.id}`),
    note: current === 'zh' ? (ZH_ROOM_NOTES[room.id] ?? room.note) : room.note
  };
}

/** Localised display fields for a WORKS entry (never mutates the catalogue). */
export function workText(work) {
  if (!work) return { title: '', note: '' };
  if (current !== 'zh') return { title: work.title, note: work.note };
  return {
    title: ZH_WORK_TITLES[work.id] || work.title,
    note: work.note ? (ZH_NOTES[work.note] || work.note) : null
  };
}

/** Repaint every statically marked DOM node. Safe to call repeatedly. */
export function applyStaticTranslations() {
  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = t(el.dataset.i18n);
  }
  for (const el of document.querySelectorAll('[data-i18n-attr]')) {
    for (const pair of el.dataset.i18nAttr.split(',')) {
      const [attr, key] = pair.split(':');
      if (attr && key) el.setAttribute(attr.trim(), t(key.trim()));
    }
  }
}

export function onLanguageChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setLanguage(lang, { persist = true } = {}) {
  if (!LANGS.includes(lang)) return;
  const changed = lang !== current;
  current = lang;
  const root = document.documentElement;
  root.lang = lang === 'zh' ? 'zh-CN' : 'en';
  root.dataset.lang = lang;
  if (persist) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* private mode */ }
  }
  applyStaticTranslations();
  if (changed) for (const fn of listeners) fn(lang);
}

/**
 * Detect once at startup. The tiny inline script in <head> already resolved
 * "saved choice, else browser language" before any CSS or module ran, so we
 * simply adopt its result; browserLanguage() is the fallback for a bare module
 * load (e.g. a test harness) with no preset.
 */
export function initI18n() {
  const preset = document.documentElement.dataset.lang;
  setLanguage(LANGS.includes(preset) ? preset : browserLanguage(), { persist: false });
}
