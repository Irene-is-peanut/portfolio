/**
 * Room 01 — "Fashion" interior fitting.
 *
 * The catalogue supplies the walls and the mounted originals; this module
 * supplies the room's architecture and atelier furniture so the first space
 * reads as a fashion exhibition rather than an empty box:
 *
 *   skirting + cornice + bronze hairlines, an inlaid floor frame,
 *   a low display table with fabric rolls, a ceiling lighting track,
 *   and a large localised wall title.
 *
 * Everything is procedural geometry from the same five palette tokens; no
 * external assets, no new light sources, and nothing is added to the
 * raycast `clickable` list, so artwork picking and camera routes are intact.
 */
import * as THREE from '../../vendor/three.module.min.js';
import { t, roomText } from './i18n.js?v=15';

const VERDIGRIS = 0xa8b7a9;
const WALL_H = 4.2;

/** Localised wall lettering, repainted in place when the language changes. */
export function wallTitle(room) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  function repaint() {
    const rt = roomText(room);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#6f6249';
    ctx.font = '400 224px "Instrument Serif", Georgia, serif';
    ctx.fillText(rt.name, 20, 245);
    ctx.font = '500 40px "Diatype Plus Variable", Arial, sans-serif';
    ctx.fillText(t('door.eyebrow'), 28, 328);
    ctx.fillStyle = '#6f6249';
    ctx.font = '400 44px "Diatype Plus Variable", Arial, sans-serif';
    ctx.fillText(rt.note.slice(0, 72), 28, 408);
    // Hairline rule under the caption, in oxidised bronze.
    ctx.fillRect(28, 448, 560, 3);
    tex.needsUpdate = true;
  }
  repaint();
  return { tex, repaint };
}

export function decorateFashionRoom({ scene, addBox, materials, room }) {
  const { plasterMat, toileMat, bronzeMat } = materials;
  const verdigrisMat = new THREE.MeshStandardMaterial({
    color: VERDIGRIS, roughness: 0.93, metalness: 0, side: THREE.DoubleSide
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xf6f2e8 });

  /** Box along a wall: axis 'x' = wall runs along X (fixed z), 'z' = along Z. */
  function along(axis, coord, mid, len, y, h, thick, mat) {
    return axis === 'x'
      ? addBox(mid, y, coord, len, h, thick, mat)
      : addBox(coord, y, mid, thick, h, len, mat);
  }

  // -------------------------------------------------------------------------
  // 1. Architectural trim — skirting, bronze hairline, cornice band.
  //    Segments skip the entrance arch and the doorway to room 02.
  // -------------------------------------------------------------------------
  const walls = [
    { axis: 'x', coord: -4.84, skirting: [[-4.98, 4.98]] },
    { axis: 'x', coord: 4.96, skirting: [[-4.98, -1.5], [1.5, 4.98]] },
    { axis: 'z', coord: -4.84, skirting: [[-4.98, 4.98]] },
    { axis: 'z', coord: 4.84, skirting: [[-4.98, -3.7], [-1.3, 4.98]] }
  ];
  for (const wall of walls) {
    for (const [a, b] of wall.skirting) {
      const mid = (a + b) / 2;
      const len = b - a;
      along(wall.axis, wall.coord, mid, len, 0.15, 0.30, 0.05, toileMat);
      along(wall.axis, wall.coord, mid, len, 0.31, 0.018, 0.055, bronzeMat);
    }
    // Cornice sits above every opening (doorways are only 2.6 m high).
    along(wall.axis, wall.coord, 0, 9.96, WALL_H - 0.13, 0.24, 0.06, toileMat);
    along(wall.axis, wall.coord, 0, 9.96, WALL_H - 0.25, 0.018, 0.065, bronzeMat);
  }

  // -------------------------------------------------------------------------
  // 2. Inlaid floor frame — a quiet bronze rectangle defining the display area.
  // -------------------------------------------------------------------------
  const fx0 = -3.4, fx1 = 3.4, fz0 = -3.7, fz1 = 1.9;
  addBox((fx0 + fx1) / 2, 0.006, fz0, fx1 - fx0, 0.008, 0.018, bronzeMat);
  addBox((fx0 + fx1) / 2, 0.006, fz1, fx1 - fx0, 0.008, 0.018, bronzeMat);
  addBox(fx0, 0.006, (fz0 + fz1) / 2, 0.018, 0.008, fz1 - fz0, bronzeMat);
  addBox(fx1, 0.006, (fz0 + fz1) / 2, 0.018, 0.008, fz1 - fz0, bronzeMat);

  // -------------------------------------------------------------------------
  // 3. Low display table with three fabric rolls (samples, not artworks).
  //    Kept north of the walking line from the portico to the east doorway.
  // -------------------------------------------------------------------------
  addBox(0, 0.28, -0.35, 2.2, 0.56, 0.86, toileMat);
  // Bronze as a hairline only: four thin edges, never a solid metal slab.
  for (const [w, d, x, z] of [
    [2.24, 0.018, 0, -0.80], [2.24, 0.018, 0, 0.10],
    [0.018, 0.90, -1.11, -0.35], [0.018, 0.90, 1.11, -0.35]
  ]) addBox(x, 0.566, z, w, 0.012, d, bronzeMat);
  const rolls = [
    { x: -0.63, mat: toileMat },
    { x: 0, mat: plasterMat },
    { x: 0.63, mat: verdigrisMat }
  ];
  for (const r of rolls) {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.46, 20), r.mat);
    roll.rotation.z = Math.PI / 2;
    roll.position.set(r.x, 0.68, -0.35);
    roll.castShadow = true;
    scene.add(roll);
    for (const side of [-1, 1]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.018, 20), bronzeMat);
      cap.rotation.z = Math.PI / 2;
      cap.position.set(r.x + side * 0.24, 0.68, -0.35);
      scene.add(cap);
    }
  }

  // -------------------------------------------------------------------------
  // 4. Ceiling lighting track — emissive heads only, no extra dynamic lights.
  // -------------------------------------------------------------------------
  addBox(0, 4.10, -2.6, 7.6, 0.045, 0.07, bronzeMat);
  for (const x of [-2.7, -0.9, 0.9, 2.7]) {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.16, 12), bronzeMat);
    head.position.set(x, 4.0, -2.6);
    scene.add(head);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.062, 16), glowMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(x, 3.915, -2.6);
    scene.add(lens);
  }

  // -------------------------------------------------------------------------
  // 5. Exhibition wall title above the two entrance-wall boards.
  // -------------------------------------------------------------------------
  const title = wallTitle(room);
  const titleMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 1.15),
    new THREE.MeshBasicMaterial({ map: title.tex, transparent: true, depthWrite: false })
  );
  titleMesh.position.set(-1.9, 3.38, -4.83);
  scene.add(titleMesh);
  if (document.fonts?.ready) document.fonts.ready.then(title.repaint);

  return {
    setLanguage() { title.repaint(); }
  };
}
