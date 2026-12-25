import * as THREE from '../../vendor/three.module.min.js';
import { ROOMS, WORKS, workFile } from './works.js?v=15';
import { buildFacade } from './facade.js?v=15';
import { decorateFashionRoom } from './fashion-room.js?v=15';
import { decorateOtherRooms } from './rooms-decor.js?v=15';
import { t, workText } from './i18n.js?v=15';

const WALL_H = 4.2;
const HALF = 5;
const THICK = 0.28;
const EYE = 1.65;
const ARCH_W = 2.2;
const ARCH_H = 2.75;

const PLASTER = 0xedebe6;
const TOILE = 0xd8d3c8;
const BRONZE = 0x6f6249;
const VERDIGRIS = 0xa8b7a9;

// The opening view stands across the forecourt so the whole townhouse reads at once.
const ROUTE = {
  door:     { pos: [-4.2, 2.35, 22.94], yaw: -0.105, pitch: 0.175, fov: 50 },
  fashion:  { pos: [0, EYE, 2.4], yaw: 0 },
  sculpture:{ pos: [10, EYE, 1.6], yaw: 0 },
  zine:     { pos: [10, EYE, -11.5], yaw: Math.PI },
  'still-moving-image': { pos: [0, EYE, -11.5], yaw: Math.PI }
};

function doorView() {
  const aspect = window.innerWidth / window.innerHeight;
  if (aspect < 0.85) {
    // Portrait: step back and widen so the full elevation fits below the masthead
    return { pos: [-1.1, 2.6, 29.84], yaw: -0.015, pitch: 0.13, fov: 66 };
  }
  if (aspect < 1.4) {
    return { pos: [-2.6, 2.45, 25.84], yaw: -0.06, pitch: 0.16, fov: 56 };
  }
  return ROUTE.door;
}

const GRAPH = {
  door: ['fashion'],
  fashion: ['door', 'sculpture'],
  sculpture: ['fashion', 'zine'],
  zine: ['sculpture', 'still-moving-image'],
  'still-moving-image': ['zine']
};

const LEG = {
  'door>fashion': [[0, 1.89, 7.0], [0, 1.89, 5.7], [0, EYE, 2.4]],
  'fashion>door': [[0, 1.89, 5.7], [0, 1.89, 7.0], [-4.2, 2.35, 22.94]],
  'fashion>sculpture': [[4.5, EYE, -2.5], [5.5, EYE, -2.5], [10, EYE, 1.6]],
  'sculpture>fashion': [[5.5, EYE, -2.5], [4.5, EYE, -2.5], [0, EYE, 2.4]],
  'sculpture>zine': [[12.5, EYE, -4.5], [12.5, EYE, -5.5], [10, EYE, -11.5]],
  'zine>sculpture': [[12.5, EYE, -5.5], [12.5, EYE, -4.5], [10, EYE, 1.6]],
  'zine>still-moving-image': [[5.5, EYE, -12.5], [4.5, EYE, -12.5], [0, EYE, -11.5]],
  'still-moving-image>zine': [[4.5, EYE, -12.5], [5.5, EYE, -12.5], [10, EYE, -11.5]]
};

function shortestPath(from, to) {
  if (from === to) return [from];
  const queue = [[from]];
  const seen = new Set([from]);
  while (queue.length) {
    const path = queue.shift();
    const last = path[path.length - 1];
    for (const next of GRAPH[last] || []) {
      if (seen.has(next)) continue;
      const candidate = [...path, next];
      if (next === to) return candidate;
      seen.add(next);
      queue.push(candidate);
    }
  }
  return [to];
}

/** Wall label texture that can be repainted in place when the language changes. */
function makeTextTexture(title, note) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  function repaint(nextTitle, nextNote) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#6f6249';
    ctx.font = '44px Georgia, serif';
    ctx.textBaseline = 'top';
    ctx.fillText(String(nextTitle).slice(0, 40), 8, 8);
    if (nextNote) {
      ctx.font = '22px Arial, sans-serif';
      ctx.fillText(String(nextNote).slice(0, 56), 8, 66);
    }
    tex.needsUpdate = true;
  }
  repaint(title, note);
  return { tex, repaint };
}

export function createGallery(canvas, { onSelectWork, onRoomChange, onEnterHouse }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(PLASTER, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PLASTER);
  const startView = doorView();
  const camera = new THREE.PerspectiveCamera(startView.fov, window.innerWidth / window.innerHeight, 0.08, 120);
  camera.rotation.order = 'YXZ';
  camera.position.set(...startView.pos);
  camera.rotation.y = startView.yaw;
  camera.rotation.x = startView.pitch;

  const plasterMat = new THREE.MeshStandardMaterial({ color: PLASTER, roughness: 0.96, metalness: 0 });
  const toileMat = new THREE.MeshStandardMaterial({ color: TOILE, roughness: 0.98, metalness: 0 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: BRONZE, roughness: 0.65, metalness: 0.25 });
  const inkMat = new THREE.MeshStandardMaterial({ color: 0x232522, roughness: 0.9, metalness: 0 });
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  scene.add(new THREE.HemisphereLight(0xffffff, 0xe8e5de, 1.65));
  const sun = new THREE.DirectionalLight(0xfff6e8, 1.45);
  sun.position.set(13, 19, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -24;
  sun.shadow.camera.right = 24;
  sun.shadow.camera.top = 24;
  sun.shadow.camera.bottom = -24;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 70;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  // Floor & ceiling across all four rooms plus the exterior forecourt
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), toileMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(5, 0, -5);
  floor.receiveShadow = true;
  scene.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshBasicMaterial({ color: 0xf2f0eb })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(5, WALL_H, -5);
  scene.add(ceiling);

  for (const room of ROOMS) {
    const [cx, cz] = room.center;
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.12), lightMat);
    strip.rotation.x = Math.PI / 2;
    strip.position.set(cx, WALL_H - 0.01, cz);
    scene.add(strip);
    const lamp = new THREE.PointLight(0xffffff, 18, 15, 2);
    lamp.position.set(cx, WALL_H - 0.35, cz);
    scene.add(lamp);
  }

  function addBox(x, y, z, w, h, d, mat = plasterMat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }

  /** Wall along X (axis 'x', fixed z) or along Z (axis 'z', fixed x), with a rectangular opening. */
  function wallWithOpening(axis, coord, from, to, openingCenter, openingWidth, openingHeight) {
    const a = Math.min(from, to);
    const b = Math.max(from, to);
    if (!openingWidth) {
      const mid = (a + b) / 2;
      const len = b - a;
      if (axis === 'x') addBox(mid, WALL_H / 2, coord, len, WALL_H, THICK);
      else addBox(coord, WALL_H / 2, mid, THICK, WALL_H, len);
      return;
    }
    const o0 = openingCenter - openingWidth / 2;
    const o1 = openingCenter + openingWidth / 2;
    for (const [s0, s1] of [[a, o0], [o1, b]]) {
      if (s1 - s0 < 0.01) continue;
      const mid = (s0 + s1) / 2;
      const len = s1 - s0;
      if (axis === 'x') addBox(mid, WALL_H / 2, coord, len, WALL_H, THICK);
      else addBox(coord, WALL_H / 2, mid, THICK, WALL_H, len);
    }
    const lintelH = WALL_H - openingHeight;
    if (lintelH > 0) {
      const mid = (o0 + o1) / 2;
      if (axis === 'x') addBox(mid, openingHeight + lintelH / 2, coord, openingWidth, lintelH, THICK);
      else addBox(coord, openingHeight + lintelH / 2, mid, THICK, lintelH, openingWidth);
    }
    for (const edge of [o0, o1]) {
      if (axis === 'x') addBox(edge, openingHeight / 2, coord, 0.02, openingHeight, THICK + 0.01, bronzeMat);
      else addBox(coord, openingHeight / 2, edge, THICK + 0.01, openingHeight, 0.02, bronzeMat);
    }
  }

  // Maison façade replaces the former single arch with a full townhouse elevation.
  // Its central portico opens directly into room 0.
  let facade = null;

  // Maze plan: nine unique walls, offset openings that force a spiral walk
  wallWithOpening('x', -HALF, -HALF, HALF, 0, 0, 0);            // Room 0 north / Room 3 south
  wallWithOpening('z', -HALF, -HALF, HALF, 0, 0, 0);            // Room 0 west
  wallWithOpening('z', HALF, -HALF, HALF, -2.5, 2.2, 2.6);      // Room 0 east → Room 1
  wallWithOpening('x', -HALF, HALF, 15, 12.5, 2.2, 2.6);        // Room 1 north → Room 2
  wallWithOpening('x', HALF, HALF, 15, 0, 0, 0);                // Room 1 south
  wallWithOpening('z', 15, -HALF, HALF, 0, 0, 0);               // Room 1 east
  wallWithOpening('z', HALF, -15, -HALF, -12.5, 2.2, 2.6);      // Room 2 west → Room 3
  wallWithOpening('x', -15, HALF, 15, 0, 0, 0);                 // Room 2 north
  wallWithOpening('z', -HALF, -15, -HALF, 0, 0, 0);             // Room 3 west

  const clickable = [];
  const loadedRooms = new Set();
  const labelEntries = [];
  let meta = {};

  function refreshLabels() {
    for (const { work, entry } of labelEntries) {
      const wt = workText(work);
      entry.repaint(wt.title, wt.note);
    }
  }

  // Shared loading indicator: one canvas uploaded per frame, reused by every frame.
  const loadCanvas = document.createElement('canvas');
  loadCanvas.width = loadCanvas.height = 256;
  const loadCtx = loadCanvas.getContext('2d');
  const loadTex = new THREE.CanvasTexture(loadCanvas);
  loadTex.colorSpace = THREE.SRGBColorSpace;
  const loadMat = new THREE.MeshBasicMaterial({
    map: loadTex, transparent: true, depthWrite: false, side: THREE.DoubleSide
  });
  let pendingLoads = 0;
  const fadeIns = [];

  function drawLoader(now) {
    const ctx = loadCtx;
    const cx = 128, cy = 100, r = 58;
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(111, 98, 73, 0.30)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    const start = reducedMotion ? -Math.PI / 2 : now * 0.0018;
    ctx.strokeStyle = '#6f6249';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, r, start, start + Math.PI * 0.6);
    ctx.stroke();
    ctx.fillStyle = '#6f6249';
    ctx.font = '500 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t('facade.loading'), 128, 206);
    loadTex.needsUpdate = true;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not load ' + src));
      img.src = src;
    });
  }

  // Several frames (a façade vitrine and an interior wall) can show the same
  // original file. Share one decode/upload promise per path — decoding a
  // 5k-wide WebP is expensive on slow/software-rendered backends, and a single
  // CanvasTexture can safely be the `map` of many materials.
  const textureCache = new Map();

  // Decode fully, then rasterise into a 2D canvas before uploading to WebGL.
  // Canvas pixels behave identically across GPU backends (no ImageBitmap flip
  // bugs, no async-decode black textures) and match <img> orientation exactly.
  async function loadTexture(work) {
    const src = workFile(work);
    if (textureCache.has(src)) return textureCache.get(src);
    const job = decodeTexture(src);
    textureCache.set(src, job);
    job.catch(() => textureCache.delete(src));  // allow a later retry
    return job;
  }

  async function decodeTexture(src) {
    const img = await loadImage(src);
    if (img.decode) {
      try { await img.decode(); } catch (_) { /* onload already decoded */ }
    }
    const cap = Math.min(renderer.capabilities.maxTextureSize, 2048);
    const scale = Math.min(1, cap / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = true;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    tex.needsUpdate = true;
    return tex;
  }

  function mountWork(work) {
    const m = meta[work.hash];
    if (!m) return;
    const aspect = m.w / m.h;
    let w = work.maxW;
    let h = w / aspect;
    if (h > work.maxH) { h = work.maxH; w = h * aspect; }

    const room = ROOMS.find((r) => r.id === work.room);
    const [cx, cz] = room.center;
    const y = 1.9;
    let x, z, ry;
    if (work.wall === 'north') {
      x = cx + work.u; z = cz - HALF + 0.16; ry = 0;
    } else if (work.wall === 'south') {
      x = cx + work.u; z = cz + HALF - 0.16; ry = Math.PI;
    } else if (work.wall === 'east') {
      x = cx + HALF - 0.16; z = cz + work.u; ry = -Math.PI / 2;
    } else {
      x = cx - HALF + 0.16; z = cz + work.u; ry = Math.PI / 2;
    }

    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = ry;

    // Hairline bronze frame behind the untouched image
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.036, h + 0.036), bronzeMat);
    frame.position.z = -0.004;
    group.add(frame);

    // Raw-toile backing while the original file downloads
    const artMat = new THREE.MeshBasicMaterial({ color: TOILE, side: THREE.FrontSide });
    const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), artMat);
    art.position.z = 0.002;
    art.userData.work = work;
    group.add(art);
    clickable.push(art);

    const spinnerSize = Math.min(0.95, Math.min(w, h) * 0.62);
    const spinner = new THREE.Mesh(new THREE.PlaneGeometry(spinnerSize, spinnerSize), loadMat);
    spinner.position.z = 0.006;
    spinner.renderOrder = 2;
    group.add(spinner);

    // Quiet wall label beneath the work
    const wt = workText(work);
    const labelEntry = makeTextTexture(wt.title, wt.note);
    labelEntries.push({ work, entry: labelEntry });
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(w, 1.9), Math.min(w, 1.9) / 6),
      new THREE.MeshBasicMaterial({ map: labelEntry.tex, transparent: true, depthWrite: false })
    );
    label.position.set(-w / 2 + Math.min(w, 1.9) / 2, -h / 2 - 0.22, 0.002);
    group.add(label);

    scene.add(group);

    pendingLoads++;
    loadTexture(work).then((tex) => {
      artMat.map = tex;
      artMat.color.setHex(0xffffff);
      if (!reducedMotion) {
        artMat.transparent = true;
        artMat.opacity = 0;
        fadeIns.push({ mat: artMat, t: 0 });
      }
      artMat.needsUpdate = true;
      spinner.visible = false;
      pendingLoads = Math.max(0, pendingLoads - 1);
    }).catch((err) => {
      console.warn('Could not load artwork', work.hash, err);
      spinner.visible = false;
      pendingLoads = Math.max(0, pendingLoads - 1);
    });
  }

  facade = buildFacade({
    scene, addBox, clickable, loadTexture,
    materials: { plasterMat, toileMat, bronzeMat, inkMat },
    onEnter: () => travelTo('fashion')
  });

  // Room 01's architectural fitting. Purely decorative: it never enters the
  // raycast list, so artwork picking and the spiral camera routes are unchanged.
  const fashionRoom = decorateFashionRoom({
    scene, addBox,
    materials: { plasterMat, toileMat, bronzeMat, inkMat },
    room: ROOMS[0]
  });

  // Rooms 02–04 get the same architectural grammar with furniture keyed to
  // their own subject matter (cast form, printed matter, Super 8 frames).
  const otherRooms = decorateOtherRooms({
    scene, addBox,
    materials: { plasterMat, toileMat, bronzeMat, inkMat },
    rooms: ROOMS
  });

  const metaReady = fetch('assets/js/work-meta.json')
    .then((res) => res.json())
    .then((data) => { meta = data; })
    .catch((err) => console.warn('Could not read work metadata', err));

  async function loadRoom(roomId) {
    if (loadedRooms.has(roomId)) return;
    loadedRooms.add(roomId);
    await metaReady;
    for (const work of WORKS.filter((w) => w.room === roomId)) mountWork(work);
  }

  // Navigation state
  let currentRoom = 'door';
  let targetPos = new THREE.Vector3(...startView.pos);
  let targetYaw = startView.yaw;
  let targetPitch = startView.pitch;
  // Resting orientation for the current trip. tick() re-aims at every leg while
  // walking, so the final view has to be restored once the queue drains.
  let arrivalYaw = startView.yaw;
  let arrivalPitch = startView.pitch;
  let yaw = startView.yaw;
  let pitch = startView.pitch;
  camera.rotation.x = pitch;
  let queue = [];
  let dragging = false;
  let moved = 0;
  let lastX = 0;
  let lastY = 0;
  let active = true;

  function detectRoom(pos) {
    if (pos.z > 4.4) return 'door';
    const x = pos.x < 5 ? 'left' : 'right';
    const z = pos.z > -5 ? 'top' : 'bottom';
    if (x === 'left' && z === 'top') return 'fashion';
    if (x === 'right' && z === 'top') return 'sculpture';
    if (x === 'right' && z === 'bottom') return 'zine';
    return 'still-moving-image';
  }

  function travelTo(destination) {
    // The 3D doorway is a raycast target, so entering the house can bypass
    // app.js's "Enter the house" button entirely. Notify the chrome layer as
    // soon as any trip leaves the forecourt so the door overlay goes away.
    if (currentRoom === 'door' && destination !== 'door') onEnterHouse?.();
    const path = shortestPath(currentRoom, destination);
    queue = [];
    for (let i = 0; i < path.length - 1; i++) {
      const leg = LEG[`${path[i]}>${path[i + 1]}`] || [];
      queue.push(...leg.map((p) => new THREE.Vector3(...p)));
    }
    const view = doorView();
    const final = destination === 'door'
      ? { pos: view.pos, yaw: view.yaw, pitch: view.pitch }
      : ROUTE[destination];
    queue.push(new THREE.Vector3(...final.pos));
    arrivalYaw = final.yaw;
    arrivalPitch = destination === 'door' ? final.pitch : 0;
    targetYaw = arrivalYaw;
    targetPitch = arrivalPitch;
    camera.fov = destination === 'door' ? view.fov : 56;
    camera.updateProjectionMatrix();
    if (reducedMotion) {
      queue = [];
      camera.position.set(...final.pos);
      targetPos.set(...final.pos);
      yaw = targetYaw;
      pitch = targetPitch;
      camera.rotation.x = pitch;
      finishArrival(destination);
    }
  }

  function finishArrival(destination) {
    const changed = currentRoom !== destination;
    currentRoom = destination;
    if (changed) {
      loadRoom(destination === 'door' ? 'fashion' : destination);
      onRoomChange?.(destination);
    }
  }

  // Pointer drag to look + click to inspect a work
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function onPointerDown(e) {
    if (!active) return;
    dragging = true;
    moved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
  }
  function onPointerMove(e) {
    if (!dragging || !active) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    moved += Math.abs(dx) + Math.abs(dy);
    yaw -= dx * 0.0032;
    pitch = THREE.MathUtils.clamp(pitch - dy * 0.0024, -0.38, 0.38);
    targetYaw = yaw;
    targetPitch = pitch;
    lastX = e.clientX;
    lastY = e.clientY;
  }
  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    if (moved > 7 || !active) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickable, false);
    if (!hits.length) return;
    const hit = hits[0].object.userData;
    if (hit.enter) {
      onEnterHouse?.();
      travelTo('fashion');
    } else if (hit.work) onSelectWork?.(hit.work);
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  function onKeyDown(e) {
    if (!active) return;
    if (['ArrowLeft', 'a', 'A'].includes(e.key)) { yaw += 0.09; targetYaw = yaw; }
    else if (['ArrowRight', 'd', 'D'].includes(e.key)) { yaw -= 0.09; targetYaw = yaw; }
    else if (['ArrowUp', 'w', 'W'].includes(e.key)) { pitch = Math.min(0.38, pitch + 0.05); targetPitch = pitch; }
    else if (['ArrowDown', 's', 'S'].includes(e.key)) { pitch = Math.max(-0.38, pitch - 0.05); targetPitch = pitch; }
    else return;
    e.preventDefault();
  }
  window.addEventListener('keydown', onKeyDown);

  function onResize() {
    const view = doorView();
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.fov = view.fov;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    if (currentRoom === 'door' && !queue.length) {
      targetPos.set(...view.pos);
      targetYaw = arrivalYaw = view.yaw;
      targetPitch = arrivalPitch = view.pitch;
    }
  }
  window.addEventListener('resize', onResize);

  let last = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!active) return;

    if (queue.length) {
      const next = queue[0];
      const toNext = new THREE.Vector3().subVectors(next, camera.position);
      const dist = toNext.length();
      if (dist < 0.22) {
        queue.shift();
        if (!queue.length) {
          // Last waypoint reached — take back the trip's final orientation.
          // Without this the per-leg "look where you're going" aim becomes the
          // resting view, which at the door points away from the townhouse.
          targetYaw = arrivalYaw;
          targetPitch = arrivalPitch;
        }
        targetPos.copy(queue.length ? queue[0] : next);
      } else {
        targetPos.copy(next);
        const desiredYaw = -Math.atan2(toNext.x, -toNext.z);
        let diff = desiredYaw - yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        targetYaw = yaw + diff * 0.25;
        targetPitch = 0;
      }
    }

    const speed = reducedMotion ? 1 : 1 - Math.exp(-4.4 * dt);
    camera.position.lerp(targetPos, speed);
    let dYaw = targetYaw - yaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    yaw += dYaw * speed;
    pitch += (targetPitch - pitch) * speed;
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    if (!queue.length) {
      const seen = detectRoom(camera.position);
      if (seen !== currentRoom) finishArrival(seen);
    }
    if (pendingLoads > 0) drawLoader(now);
    facade?.update(now);
    for (let i = fadeIns.length - 1; i >= 0; i--) {
      const f = fadeIns[i];
      f.t += dt * 3;
      f.mat.opacity = Math.min(1, f.t);
      if (f.t >= 1) {
        f.mat.transparent = false;
        f.mat.opacity = 1;
        f.mat.needsUpdate = true;
        fadeIns.splice(i, 1);
      }
    }
    renderer.render(scene, camera);
  }

  loadRoom('fashion');
  requestAnimationFrame(tick);

  return {
    enter() { travelTo('fashion'); },
    goToRoom(id) { travelTo(id); },
    jumpToRoom(id) {
      const final = ROUTE[id];
      if (!final) return;
      queue = [];
      camera.fov = 56;
      camera.updateProjectionMatrix();
      camera.position.set(...final.pos);
      targetPos.set(...final.pos);
      yaw = targetYaw = arrivalYaw = final.yaw;
      pitch = targetPitch = arrivalPitch = 0;
      finishArrival(id);
    },
    setActive(value) { active = value; },
    setLanguage() {
      refreshLabels();
      facade?.setLanguage?.();
      fashionRoom.setLanguage();
      otherRooms.setLanguage();
      if (pendingLoads > 0) drawLoader(performance.now());
    },
    currentRoom: () => currentRoom
  };
}
