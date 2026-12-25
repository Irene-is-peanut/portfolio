/**
 * Maison façade — the opening view of The Toile Archive.
 * A three-storey理性主义 stone townhouse with a deep arched portico,
 * two vitrines showing original Irene Li works, draped fabric banners,
 * and a stepped forecourt. Built from the same five-token palette as the
 * interior galleries; every texture and artwork is local.
 */
import * as THREE from '../../vendor/three.module.min.js';
import { WORKS } from './works.js?v=15';
import { t } from './i18n.js?v=15';

const Z = 5.0;          // back plane of the wall, shared with the interior room boundary
const DEPTH = 0.62;     // wall thickness — the whole elevation sits OUTSIDE the rooms (z >= Z),
                        // so recessed vitrines never intrude into the gallery volume
const PLASTER = 0xedebe6;
const TOILE = 0xd8d3c8;
const BRONZE = 0x6f6249;
const VERDIGRIS = 0xa8b7a9;
const INK = 0x232522;

/** Create a crisp, high-DPI canvas texture for carved lettering or labels. */
function textTexture(lines, { width = 1024, height = 256, align = 'center', color = '#6f6249', bg = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  // An opaque `bg` is required for lettering used as a `map` on an opaque
  // material: canvas transparency becomes RGB(0,0,0) once the GPU ignores
  // alpha, turning the whole surface black.
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const x = align === 'center' ? width / 2 : 24;
  lines.forEach((line, i) => {
    ctx.font = line.font;
    ctx.fillText(line.text, x, line.y);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { tex, canvas, ctx, lines, width, height, align, color, bg };
}

function paintText(entry) {
  const { canvas, ctx, lines, width, height, align, color, bg } = entry;
  ctx.clearRect(0, 0, width, height);
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const x = align === 'center' ? width / 2 : 24;
  lines.forEach((line) => {
    ctx.font = line.font;
    ctx.fillText(line.text, x, line.y);
  });
  entry.tex.needsUpdate = true;
}

function archedPath(cx, bottom, width, straight, radius) {
  const p = new THREE.Path();
  const half = width / 2;
  const springY = bottom + straight;
  p.moveTo(cx - half, bottom);
  p.lineTo(cx - half, springY);
  p.absarc(cx, springY, radius, Math.PI, 0, true);
  p.lineTo(cx + half, bottom);
  p.closePath();
  return p;
}

function rectPath(x0, y0, x1, y1) {
  const p = new THREE.Path();
  p.moveTo(x0, y0);
  p.lineTo(x1, y0);
  p.lineTo(x1, y1);
  p.lineTo(x0, y1);
  p.closePath();
  return p;
}

/** Gently undulating hanging fabric panel, like a draped toile banner. */
function makeBanner(width, height, texture) {
  const geo = new THREE.PlaneGeometry(width, height, 8, 28);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const v = (y + height / 2) / height;       // 0 at hem, 1 at rod
    const fold = Math.sin((x / width) * Math.PI * 3.0 + v * 0.6) * 0.055;
    const sway = Math.sin(v * Math.PI * 1.7) * 0.035 * (1 - v);
    pos.setZ(i, fold + sway);
    pos.setX(i, x + Math.sin(v * Math.PI * 2.0) * 0.025 * (1 - v));
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color: VERDIGRIS, roughness: 0.92, metalness: 0,
    side: THREE.DoubleSide
  });
  if (texture) {
    // Lettering canvases are opaque (see textTexture's `bg`), so white keeps
    // their colours exact. alphaTest is a second guard: a transparent canvas
    // would otherwise upload as black on this opaque standard material.
    mat.map = texture;
    mat.color.setHex(0xffffff);
    mat.alphaTest = 0.05;
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export function buildFacade(ctx) {
  const { scene, addBox, materials, loadTexture, clickable, onEnter } = ctx;
  const { plasterMat, toileMat, bronzeMat, inkMat } = materials;
  const banners = [];
  const textCanvases = [];
  const localized = [];
  const disposables = [];

  /**
   * Canvas lettering cannot be reached by the DOM translator, so each piece
   * keeps a getter that re-reads the dictionary at repaint time.
   */
  function localText(linesForLang, opts) {
    const entry = textTexture(linesForLang(), opts);
    localized.push({ entry, linesForLang });
    return entry;
  }

  function setLanguageText() {
    for (const { entry, linesForLang } of localized) {
      entry.lines = linesForLang();
      paintText(entry);
    }
  }

  const glassMat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xf6f2e8 });
  const windowDarkMat = new THREE.MeshStandardMaterial({ color: 0xc8c3b8, roughness: 0.9 });
  disposables.push(glassMat, glowMat, windowDarkMat);

  // ---------------------------------------------------------------------------
  // 1. Ground floor wall (y 0 → 4.35) with central arch + two vitrines + side arches
  // ---------------------------------------------------------------------------
  const ground = new THREE.Shape();
  ground.moveTo(-10, 0);
  ground.lineTo(10, 0);
  ground.lineTo(10, 4.35);
  ground.lineTo(-10, 4.35);
  ground.closePath();

  ground.holes.push(archedPath(0, 0, 2.8, 1.95, 1.4));          // central entrance
  ground.holes.push(rectPath(-6.6, 0.85, -2.3, 3.55));          // left vitrine
  ground.holes.push(rectPath(2.3, 0.85, 6.6, 3.55));            // right vitrine
  ground.holes.push(archedPath(-8.4, 0.85, 1.3, 1.55, 0.65));   // left narrow arch
  ground.holes.push(archedPath(8.4, 0.85, 1.3, 1.55, 0.65));    // right narrow arch

  const groundMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(ground, { depth: DEPTH, bevelEnabled: false, curveSegments: 40 }),
    plasterMat
  );
  groundMesh.position.z = Z;
  groundMesh.castShadow = true;
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // Plinth / base course across the façade, interrupted by the entrance
  for (const [x0, x1] of [[-10, -1.4], [1.4, 10]]) {
    addBox((x0 + x1) / 2, 0.425, Z + DEPTH + 0.08, x1 - x0, 0.85, 0.16, toileMat);
    addBox((x0 + x1) / 2, 0.87, Z + DEPTH + 0.12, x1 - x0, 0.06, 0.22, bronzeMat);
  }

  // Deep portico: jambs, archivolt ring, coffered soffit
  const porticoDepth = 0.78;
  for (const side of [-1, 1]) {
    addBox(side * 1.58, 1.95, Z + DEPTH + porticoDepth / 2, 0.36, 3.9, porticoDepth, plasterMat);
    addBox(side * 1.4, 1.95, Z + DEPTH + 0.015, 0.035, 3.9, 0.03, bronzeMat);
    addBox(side * 1.4, 1.0, Z + DEPTH + porticoDepth - 0.02, 0.03, 2.0, 0.03, bronzeMat);
  }
  const archivolt = new THREE.Mesh(
    new THREE.TorusGeometry(1.58, 0.18, 10, 56, Math.PI),
    plasterMat
  );
  archivolt.position.set(0, 1.95, Z + DEPTH + porticoDepth / 2);
  archivolt.scale.set(1, 1, porticoDepth / 0.36);
  archivolt.castShadow = true;
  scene.add(archivolt);
  const archTrim = new THREE.Mesh(
    new THREE.TorusGeometry(1.4, 0.022, 8, 56, Math.PI),
    bronzeMat
  );
  archTrim.position.set(0, 1.95, Z + DEPTH + porticoDepth - 0.01);
  scene.add(archTrim);
  // Keystone — a small, deliberate fashion-house detail
  addBox(0, 3.52, Z + DEPTH + porticoDepth - 0.06, 0.24, 0.42, 0.14, bronzeMat);

  // Invisible click target in the doorway → walks into the first room
  const doorHit = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 3.3),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  doorHit.position.set(0, 1.68, Z + 0.1);
  doorHit.userData.enter = true;
  scene.add(doorHit);
  clickable.push(doorHit);
  disposables.push(doorHit.material);

  // Warm vestibule light so the entrance reads as an open, inhabited house
  const porchLight = new THREE.PointLight(0xfff4e2, 16, 10, 2);
  porchLight.position.set(0, 2.9, 4.35);
  scene.add(porchLight);

  // ---------------------------------------------------------------------------
  // 2. Vitrines — original works mounted in architectural display windows
  // ---------------------------------------------------------------------------
  const vitrineSpecs = [
    { cx: -4.45, works: ['laurel-pulse', 'harbor-board'], labelKey: 'facade.vitrine.costume' },
    { cx: 4.45, works: ['she-who-turns-to-air', 'historical-costume-lineup'], labelKey: 'facade.vitrine.form' }
  ];

  for (const v of vitrineSpecs) {
    const x0 = v.cx - 2.15;
    const x1 = v.cx + 2.15;
    // Keep the entire recess inside the wall thickness (Z .. Z + DEPTH).
    // Anything behind Z would sit in the first room and hide the works
    // mounted on its south wall, while interior partitions poking through
    // the opening would slice the vitrine frames in half.
    const backZ = Z + 0.30;

    // Recessed vitrine box; the extruded wall itself supplies the plaster reveal
    addBox(v.cx, 2.2, backZ, 4.3, 2.7, 0.06, windowDarkMat);

    // Interior side: cap the opening flush with the plaster wall so the gallery
    // reads as one continuous, flat surface. Seen from the street the vitrine
    // is still a recess; physical consistency between the two sides is
    // deliberately not a goal here.
    const innerFace = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.7), plasterMat);
    innerFace.rotation.y = Math.PI;
    innerFace.position.set(v.cx, 2.2, Z + 0.002);
    innerFace.receiveShadow = true;
    scene.add(innerFace);

    addBox(v.cx, 0.8, Z + DEPTH + 0.2, 4.62, 0.1, 0.44, toileMat);   // projecting sill
    addBox(v.cx, 0.86, Z + DEPTH + 0.2, 4.62, 0.02, 0.46, bronzeMat);

    // Bronze window frame + slim horizontal transom
    for (const edge of [x0, x1]) {
      addBox(edge, 2.2, Z + DEPTH + 0.02, 0.045, 2.72, 0.05, bronzeMat);
    }
    addBox(v.cx, 3.55, Z + DEPTH + 0.02, 4.32, 0.045, 0.05, bronzeMat);
    addBox(v.cx, 0.85, Z + DEPTH + 0.02, 4.32, 0.045, 0.05, bronzeMat);
    addBox(v.cx, 3.18, Z + DEPTH + 0.015, 4.3, 0.022, 0.04, bronzeMat);

    // Glass pane with a quiet diagonal sheen
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(4.28, 2.68), glassMat);
    glass.position.set(v.cx, 2.2, Z + DEPTH + 0.005);
    scene.add(glass);

    // Two original works per vitrine, framed with a hairline bronze edge
    const placements = [
      { x: v.cx - 1.02, w: 1.86, h: 1.62, y: 2.24 },
      { x: v.cx + 1.06, w: 1.72, h: 1.48, y: 2.18 }
    ];
    v.works.forEach((id, idx) => {
      const work = WORKS.find((w) => w.id === id);
      if (!work) return;
      const p = placements[idx];
      const frame = new THREE.Mesh(new THREE.PlaneGeometry(p.w + 0.03, p.h + 0.03), bronzeMat);
      frame.position.set(p.x, p.y, backZ + 0.04);
      scene.add(frame);
      const artMat = new THREE.MeshBasicMaterial({ color: 0xf3f0ea });
      disposables.push(artMat);
      const art = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), artMat);
      art.position.set(p.x, p.y, backZ + 0.05);
      art.userData.work = work;
      scene.add(art);
      clickable.push(art);

      loadTexture(work).then((tex) => {
        artMat.map = tex;
        artMat.color.setHex(0xffffff);
        artMat.needsUpdate = true;
      }).catch(() => { /* keeps the raw-toile backing on failure */ });
    });

    // Engraved vitrine caption on the stone plinth
    const cap = localText(
      () => [{ text: t(v.labelKey), font: '500 34px "Diatype Plus Variable", Arial, sans-serif', y: 128 }],
      { width: 1024, height: 200, color: '#6f6249' }
    );
    textCanvases.push(cap);
    const capMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.1, 0.6),
      new THREE.MeshBasicMaterial({ map: cap.tex, transparent: true, depthWrite: false })
    );
    capMesh.position.set(v.cx, 0.42, Z + DEPTH + 0.17);
    scene.add(capMesh);
    disposables.push(capMesh.material);

    const vitrineLight = new THREE.PointLight(0xfff8ec, 9, 6, 2);
    vitrineLight.position.set(v.cx, 3.35, Z + DEPTH - 0.12);
    scene.add(vitrineLight);
  }

  // Narrow flanking arched niches with tall draped cloth
  for (const side of [-1, 1]) {
    const cx = side * 8.4;
    addBox(cx, 2.2, Z + 0.30, 1.3, 2.3, 0.06, windowDarkMat);
    const archRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.025, 8, 32, Math.PI), bronzeMat);
    archRing.position.set(cx, 2.4, Z + DEPTH + 0.01);
    scene.add(archRing);
    const cloth = makeBanner(0.76, 2.15, null);
    cloth.material.color.setHex(TOILE);
    cloth.position.set(cx, 1.94, Z + DEPTH - 0.20);
    scene.add(cloth);
    banners.push({ mesh: cloth, phase: side });
  }

  // ---------------------------------------------------------------------------
  // 3. Pilasters — full-height classical rhythm that makes it read as a building
  // ---------------------------------------------------------------------------
  const pilasterXs = [-9.55, -7.05, -1.85, 1.85, 7.05, 9.55];
  for (const x of pilasterXs) {
    const w = x === -1.85 || x === 1.85 ? 0.52 : 0.44;
    const shaft = addBox(x, 4.55, Z + DEPTH + 0.16, w, 7.6, 0.32, plasterMat);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    addBox(x, 0.88, Z + DEPTH + 0.2, w + 0.14, 0.18, 0.4, toileMat);   // base
    addBox(x, 8.22, Z + DEPTH + 0.22, w + 0.18, 0.24, 0.44, toileMat);  // capital
    addBox(x, 8.36, Z + DEPTH + 0.24, w + 0.26, 0.06, 0.48, bronzeMat);
  }

  // Stringcourse between ground and piano nobile
  addBox(0, 4.38, Z + DEPTH + 0.24, 20.5, 0.26, 0.56, toileMat);
  addBox(0, 4.53, Z + DEPTH + 0.27, 20.6, 0.05, 0.6, bronzeMat);

  // ---------------------------------------------------------------------------
  // 4. First floor — three tall arched gallery windows + balcony
  // ---------------------------------------------------------------------------
  const upper = new THREE.Shape();
  upper.moveTo(-10, 4.68);
  upper.lineTo(10, 4.68);
  upper.lineTo(10, 8.35);
  upper.lineTo(-10, 8.35);
  upper.closePath();
  for (const cx of [-4.45, 0, 4.45]) {
    upper.holes.push(archedPath(cx, 5.02, 2.3, 1.82, 1.15));
  }
  const upperMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(upper, { depth: DEPTH, bevelEnabled: false, curveSegments: 36 }),
    plasterMat
  );
  upperMesh.position.z = Z;
  upperMesh.castShadow = true;
  upperMesh.receiveShadow = true;
  scene.add(upperMesh);

  for (const cx of [-4.45, 0, 4.45]) {
    // Deep window reveal + warm interior backing
    addBox(cx, 6.5, Z - 0.36, 2.3, 2.95, 0.06, glowMat);
    addBox(cx - 1.17, 6.5, Z - 0.14, 0.06, 2.95, 0.5, plasterMat);
    addBox(cx + 1.17, 6.5, Z - 0.14, 0.06, 2.95, 0.5, plasterMat);
    // Slim bronze mullions
    for (const dx of [-0.58, 0, 0.58]) {
      addBox(cx + dx, 6.42, Z + DEPTH + 0.01, 0.028, 2.55, 0.035, bronzeMat);
    }
    for (const y of [5.85, 6.68]) {
      addBox(cx, y, Z + DEPTH + 0.01, 2.3, 0.026, 0.035, bronzeMat);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.022, 8, 40, Math.PI), bronzeMat);
    ring.position.set(cx, 6.84, Z + DEPTH + 0.015);
    scene.add(ring);
    // Window sill
    addBox(cx, 4.98, Z + DEPTH + 0.16, 2.68, 0.1, 0.38, toileMat);
  }

  // Central stone balcony + hairline bronze balustrade
  addBox(0, 4.97, Z + DEPTH + 0.38, 3.4, 0.14, 0.8, toileMat);
  addBox(0, 5.04, Z + DEPTH + 0.76, 3.4, 0.025, 0.04, bronzeMat);
  addBox(0, 5.93, Z + DEPTH + 0.76, 3.4, 0.045, 0.05, bronzeMat);
  for (let x = -1.6; x <= 1.61; x += 0.2) {
    addBox(x, 5.49, Z + DEPTH + 0.76, 0.018, 0.86, 0.022, bronzeMat);
  }
  for (const side of [-1, 1]) {
    addBox(side * 1.62, 5.49, Z + DEPTH + 0.4, 0.03, 0.86, 0.78, bronzeMat);
  }
  // Juliet rails on flanking windows
  for (const cx of [-4.45, 4.45]) {
    addBox(cx, 5.42, Z + DEPTH + 0.22, 2.45, 0.035, 0.04, bronzeMat);
    for (let x = cx - 1.16; x <= cx + 1.17; x += 0.19) {
      addBox(x, 5.2, Z + DEPTH + 0.22, 0.016, 0.42, 0.02, bronzeMat);
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Cornice, attic, carved house name, rooftop pediment
  // ---------------------------------------------------------------------------
  const cornice = addBox(0, 8.47, Z + DEPTH + 0.26, 20.4, 0.2, 0.6, toileMat);
  cornice.castShadow = true;
  const cornice2 = addBox(0, 8.69, Z + DEPTH + 0.42, 20.9, 0.24, 0.9, plasterMat);
  cornice2.castShadow = true;
  addBox(0, 8.85, Z + DEPTH + 0.52, 21.3, 0.1, 1.1, bronzeMat);

  addBox(0, 9.9, Z + DEPTH / 2, 20, 1.95, DEPTH, plasterMat);
  // Recessed name plaque
  addBox(0, 9.93, Z + DEPTH + 0.06, 10.2, 1.42, 0.12, toileMat);
  addBox(0, 9.24, Z + DEPTH + 0.1, 10.4, 0.035, 0.16, bronzeMat);
  addBox(0, 10.62, Z + DEPTH + 0.1, 10.4, 0.035, 0.16, bronzeMat);

  const nameEntry = localText(() => [
    // The carved wordmark is a proper name and stays in Latin lettering in both languages.
    { text: 'IRENE LI', font: '400 108px "Instrument Serif", Georgia, serif', y: 104 },
    { text: t('facade.plaque'),
      font: '500 27px "Diatype Plus Variable", Arial, sans-serif', y: 198 }
  ], { width: 1536, height: 256, color: '#6f6249' });
  textCanvases.push(nameEntry);
  const namePlate = new THREE.Mesh(
    new THREE.PlaneGeometry(9.9, 1.32),
    new THREE.MeshBasicMaterial({ map: nameEntry.tex, transparent: true, depthWrite: false })
  );
  namePlate.position.set(0, 9.93, Z + DEPTH + 0.13);
  scene.add(namePlate);
  disposables.push(namePlate.material);

  // Attic slit windows
  for (const side of [-1, 1]) {
    for (const d of [0, 1.35, 2.7]) {
      const x = side * (6.35 + d);
      addBox(x, 9.95, Z + DEPTH + 0.02, 0.42, 0.86, 0.05, windowDarkMat);
      addBox(x, 9.95, Z + DEPTH + 0.05, 0.48, 0.92, 0.03, bronzeMat);
      addBox(x, 9.95, Z + DEPTH + 0.07, 0.42, 0.86, 0.02, windowDarkMat);
    }
  }
  const parapet = addBox(0, 11.02, Z + DEPTH + 0.28, 20.6, 0.24, 0.7, toileMat);
  parapet.castShadow = true;

  // Raised central pediment with a bronze oculus — the silhouette's signature
  const pediment = new THREE.Shape();
  pediment.moveTo(-2.9, 11.14);
  pediment.lineTo(2.9, 11.14);
  pediment.lineTo(2.9, 12.15);
  pediment.absarc(0, 12.15, 2.9, 0, Math.PI, false);
  pediment.closePath();
  const oculus = new THREE.Path();
  oculus.absarc(0, 12.65, 0.52, 0, Math.PI * 2, true);
  pediment.holes.push(oculus);
  const pedMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pediment, { depth: 0.42, bevelEnabled: false, curveSegments: 40 }),
    plasterMat
  );
  pedMesh.position.z = Z + DEPTH - 0.1;
  pedMesh.castShadow = true;
  scene.add(pedMesh);
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.035, 10, 48), bronzeMat);
  oculusRing.position.set(0, 12.65, Z + DEPTH + 0.34);
  scene.add(oculusRing);
  addBox(0, 12.15, Z + DEPTH + 0.34, 5.9, 0.05, 0.06, bronzeMat);

  // Neighbouring wing walls so the townhouse belongs to a continuous street
  for (const side of [-1, 1]) {
    const wing = addBox(side * 13.5, 3.6, Z + DEPTH / 2, 7, 7.2, DEPTH, toileMat);
    wing.receiveShadow = true;
    addBox(side * 13.5, 7.28, Z + DEPTH + 0.2, 7.2, 0.18, 0.48, plasterMat);
    for (const d of [1.8, 3.6, 5.4]) {
      addBox(side * (10 + d), 3.6, Z + DEPTH + 0.04, 0.04, 7.2, 0.08, bronzeMat);
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Draped fabric banners flanking the entrance
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    // Vertical "IRENE LI" is carved brand lettering, not copy: it stays put
    // in both languages, exactly like the wordmark in the masthead.
    const letters = ['I', 'R', 'E', 'N', 'E', 'L', 'I'];
    const entry = textTexture(
      letters.map((ch, i) => ({
        text: ch, font: '400 90px "Instrument Serif", Georgia, serif', y: 95 + i * 128
      })),
      { width: 256, height: 960, color: '#232522', bg: '#a8b7a9' }
    );
    textCanvases.push(entry);
    const banner = makeBanner(0.64, 2.85, entry.tex);
    banner.position.set(side * 1.92, 2.42, Z + DEPTH + porticoDepth + 0.06);
    scene.add(banner);
    banners.push({ mesh: banner, phase: side * 1.4 });
    // Hanging rod
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.8, 12), bronzeMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(side * 1.92, 3.87, Z + DEPTH + porticoDepth + 0.06);
    scene.add(rod);
  }

  // Re-paint canvas lettering once the local display font is ready
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => textCanvases.forEach(paintText));
  }

  // ---------------------------------------------------------------------------
  // 7. Forecourt: wide stone steps, paving joints, slender bronze lamps
  // ---------------------------------------------------------------------------
  const stepWidth = 6.2;
  const steps = [
    { z: 6.79, y: 0.05, h: 0.1, d: 0.45 },
    { z: 6.34, y: 0.1, h: 0.2, d: 0.45 },
    { z: 5.89, y: 0.15, h: 0.3, d: 0.45 }
  ];
  for (const s of steps) {
    const step = addBox(0, s.y, s.z, stepWidth, s.h, s.d, toileMat);
    step.receiveShadow = true;
    step.castShadow = true;
    addBox(0, s.y + s.h / 2 + 0.005, s.z + s.d / 2 - 0.01, stepWidth, 0.012, 0.02, bronzeMat);
  }

  // Paving rhythm across the forecourt, converging toward the doorway
  for (let z = 7.0; z <= 26.0; z += 2.0) {
    addBox(0, 0.004, z, 24, 0.008, 0.018, bronzeMat);
  }
  for (const x of [-9, -6, -3, 3, 6, 9]) {
    addBox(x, 0.004, 16.5, 0.018, 0.008, 19.0, bronzeMat);
  }

  for (const side of [-1, 1]) {
    const x = side * 4.15;
    const z = 7.5;
    addBox(x, 0.08, z, 0.42, 0.16, 0.42, toileMat);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 3.1, 12), bronzeMat);
    pole.position.set(x, 1.63, z);
    pole.castShadow = true;
    scene.add(pole);
    addBox(x, 3.24, z, 0.3, 0.34, 0.3, glowMat);
    addBox(x, 3.44, z, 0.36, 0.04, 0.36, bronzeMat);
    const lamp = new THREE.PointLight(0xffeed6, 6, 7, 2);
    lamp.position.set(x, 3.1, z);
    scene.add(lamp);
  }

  return {
    update(now) {
      for (const b of banners) {
        b.mesh.rotation.z = Math.sin(now * 0.0007 + b.phase) * 0.012;
      }
    },
    setLanguage() { setLanguageText(); },
    dispose() { disposables.forEach((m) => m.dispose()); }
  };
}
