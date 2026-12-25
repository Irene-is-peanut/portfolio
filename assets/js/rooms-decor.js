/**
 * Rooms 02–04 — themed interior fitting for The Toile Archive.
 *
 * Room 01 ("Fashion") has its own fitting in fashion-room.js. This module
 * gives the remaining three rooms the same architectural grammar — skirting,
 * bronze hairlines, cornice, floor inlay, ceiling track, and a localised wall
 * title — plus quiet, subject-specific furniture built from the same five
 * palette tokens:
 *
 *   Sculpture           cast-plaster plinth, lathed cast form, draped toile
 *                       panel, and directional lighting track.
 *   Zine                print-reading table with blank folio stacks, a low
 *                       bench, a wall-hung folio rail, and a small console.
 *   Still moving image  Super 8 projector silhouette, illuminated viewing
 *                       lightbox, bench, and a contact-sheet frame strip.
 *
 * Everything is procedural geometry. No light sources are added, nothing is
 * added to the raycast `clickable` list, and no original artwork is altered.
 */
import * as THREE from '../../vendor/three.module.min.js';
import { wallTitle } from './fashion-room.js?v=15';

const VERDIGRIS = 0xa8b7a9;
const WALL_H = 4.2;

/** Box along a wall: axis 'x' = wall runs along X (fixed z), 'z' = along Z. */
function along(axis, coord, mid, len, y, h, thick, mat, addBox) {
  return axis === 'x'
    ? addBox(mid, y, coord, len, h, thick, mat)
    : addBox(coord, y, mid, thick, h, len, mat);
}

/** Split a 10 m wall into skirting segments around its doorway opening(s). */
function segments(gaps) {
  const out = [];
  let cursor = -4.98;
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (a - 0.08 > cursor) out.push([cursor, a - 0.08]);
    cursor = Math.max(cursor, b + 0.08);
  }
  if (4.98 > cursor) out.push([cursor, 4.98]);
  return out;
}

/**
 * Skirting, bronze hairline and cornice for one room, using the same offsets
 * as Room 01. `openings` maps wall name → array of [u0, u1] doorway spans in
 * room-local coordinates (u along X for north/south, along Z for east/west).
 */
function roomTrim({ addBox, materials, center, openings }) {
  const [cx, cz] = center;
  const { toileMat, bronzeMat } = materials;
  const walls = [
    { name: 'north', axis: 'x', coord: cz - 4.84 },
    { name: 'south', axis: 'x', coord: cz + 4.84 },
    { name: 'west', axis: 'z', coord: cx - 4.84 },
    { name: 'east', axis: 'z', coord: cx + 4.84 }
  ];
  for (const wall of walls) {
    for (const [a, b] of segments(openings[wall.name] || [])) {
      const mid = (a + b) / 2;
      const len = b - a;
      along(wall.axis, wall.coord, mid, len, 0.15, 0.30, 0.05, toileMat, addBox);
      along(wall.axis, wall.coord, mid, len, 0.31, 0.018, 0.055, bronzeMat, addBox);
    }
    along(wall.axis, wall.coord, 0, 9.96, WALL_H - 0.13, 0.24, 0.06, toileMat, addBox);
    along(wall.axis, wall.coord, 0, 9.96, WALL_H - 0.25, 0.018, 0.065, bronzeMat, addBox);
  }
}

/** Quiet bronze rectangle inlaid into the floor, in room-local coordinates. */
function floorInlay({ addBox, bronzeMat, center, x0, x1, z0, z1 }) {
  const [cx, cz] = center;
  addBox(cx + (x0 + x1) / 2, 0.006, cz + z0, x1 - x0, 0.008, 0.018, bronzeMat);
  addBox(cx + (x0 + x1) / 2, 0.006, cz + z1, x1 - x0, 0.008, 0.018, bronzeMat);
  addBox(cx + x0, 0.006, cz + (z0 + z1) / 2, 0.018, 0.008, z1 - z0, bronzeMat);
  addBox(cx + x1, 0.006, cz + (z0 + z1) / 2, 0.018, 0.008, z1 - z0, bronzeMat);
}

/** Ceiling track with emissive heads only — no extra dynamic lights. */
function lightingTrack({ scene, addBox, bronzeMat, glowMat, center, zLocal, width = 6.6 }) {
  const [cx, cz] = center;
  const z = cz + zLocal;
  addBox(cx, 4.10, z, width, 0.045, 0.07, bronzeMat);
  for (const dx of [-width * 0.36, -width * 0.12, width * 0.12, width * 0.36]) {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.16, 12), bronzeMat);
    head.position.set(cx + dx, 4.0, z);
    scene.add(head);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.062, 16), glowMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(cx + dx, 3.915, z);
    scene.add(lens);
  }
}

/** Localised wall lettering placed on one of the four walls of a room. */
function addWallTitle({ scene, room, wall, cx, cz, y = 3.38, width = 4.6, height = 1.15 }) {
  const title = wallTitle(room);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: title.tex, transparent: true, depthWrite: false })
  );
  const offset = 0.06; // just proud of the wall / cornice face
  if (wall === 'north') mesh.position.set(cx, y, cz - 4.80 + offset);
  else if (wall === 'south') {
    mesh.position.set(cx, y, cz + 4.80 - offset);
    mesh.rotation.y = Math.PI;
  } else if (wall === 'east') {
    mesh.position.set(cx + 4.80 - offset, y, cz);
    mesh.rotation.y = -Math.PI / 2;
  } else {
    mesh.position.set(cx - 4.80 + offset, y, cz);
    mesh.rotation.y = Math.PI / 2;
  }
  scene.add(mesh);
  return title;
}

/** Four hairline bronze edges around a low furniture top. */
function topEdges({ addBox, bronzeMat, x, y, z, w, d }) {
  for (const [ew, ed, ex, ez] of [
    [w + 0.03, 0.018, x, z - d / 2], [w + 0.03, 0.018, x, z + d / 2],
    [0.018, d + 0.03, x - w / 2, z], [0.018, d + 0.03, x + w / 2, z]
  ]) addBox(ex, y, ez, ew, 0.012, ed, bronzeMat);
}

/** Gently folded hanging cloth, like a draped toile banner. */
function drapedPanel(scene, { x, y, z, w, h, mat }) {
  const geo = new THREE.PlaneGeometry(w, h, 8, 20);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const v = (py + h / 2) / h;
    pos.setZ(i, Math.sin((px / w) * Math.PI * 3 + v * 0.5) * 0.045 * (1 - v * 0.3));
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  scene.add(mesh);
  return mesh;
}

/* -------------------------------------------------------------------------- */
/* Room 02 — Sculpture: cast form, fabric, light                               */
/* -------------------------------------------------------------------------- */
function decorateSculpture({ scene, addBox, materials, room }) {
  const [cx, cz] = room.center;
  const { plasterMat, toileMat, bronzeMat, inkMat } = materials;
  const verdigrisMat = new THREE.MeshStandardMaterial({
    color: VERDIGRIS, roughness: 0.93, metalness: 0, side: THREE.DoubleSide
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xf6f2e8 });

  roomTrim({
    addBox, materials, center: room.center,
    openings: { west: [[-3.6, -1.4]], north: [[1.4, 3.6]] }
  });
  floorInlay({ addBox, bronzeMat, center: room.center, x0: -3.4, x1: 3.4, z0: -3.2, z1: 3.2 });
  lightingTrack({ scene, addBox, bronzeMat, glowMat, center: room.center, zLocal: -2.6 });

  // Casting plinth — low and offset to the west of the walking line so it
  // sits in the arrival foreground without covering either north-wall work.
  const px = cx - 2.0, pz = cz - 2.4;
  addBox(px, 0.21, pz, 1.10, 0.42, 1.10, toileMat);
  topEdges({ addBox, bronzeMat, x: px, y: 0.43, z: pz, w: 1.10, d: 1.10 });

  // Lathed cast form: a quiet, abstract plaster vessel standing in for the
  // cast body in "She Who Turns to Air" and "Blooming Cradle".
  const profile = [
    [0.20, 0.00], [0.27, 0.09], [0.31, 0.20], [0.29, 0.33],
    [0.21, 0.44], [0.17, 0.54], [0.20, 0.62], [0.14, 0.68], [0.03, 0.70]
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const cast = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), plasterMat);
  cast.position.set(px, 0.42, pz);
  cast.castShadow = true;
  scene.add(cast);

  // A smaller cast fragment on a low block, off to the east of the room.
  const fx = cx + 3.5, fz = cz + 1.2;
  addBox(fx, 0.16, fz, 0.70, 0.32, 0.70, toileMat);
  topEdges({ addBox, bronzeMat, x: fx, y: 0.33, z: fz, w: 0.70, d: 0.70 });
  const fragment = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), plasterMat);
  fragment.scale.set(1.0, 1.35, 0.85);
  fragment.position.set(fx, 0.60, fz);
  fragment.castShadow = true;
  scene.add(fragment);

  // Draped fabric panel and light slit in the north-east corner, echoing the
  // cloth installation and the light studies without covering any artwork.
  const dx = cx + 3.85, dz = cz + 3.6;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.32, 12), bronzeMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(dx, 3.35, dz);
  scene.add(rod);
  drapedPanel(scene, { x: dx, y: 2.20, z: dz, w: 1.18, h: 2.26, mat: verdigrisMat });
  addBox(dx, 2.35, dz - 0.16, 0.06, 2.55, 0.04, glowMat);

  return addWallTitle({ scene, room, wall: 'north', cx: cx + 2.6, cz });
}

/* -------------------------------------------------------------------------- */
/* Room 03 — Zine: printed fragments and collected worlds                     */
/* -------------------------------------------------------------------------- */
function decorateZine({ scene, addBox, materials, room }) {
  const [cx, cz] = room.center;
  const { plasterMat, toileMat, bronzeMat } = materials;
  const verdigrisMat = new THREE.MeshStandardMaterial({
    color: VERDIGRIS, roughness: 0.93, metalness: 0, side: THREE.DoubleSide
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xf6f2e8 });

  roomTrim({
    addBox, materials, center: room.center,
    openings: { south: [[1.4, 3.6]], west: [[-3.6, -1.4]] }
  });
  floorInlay({ addBox, bronzeMat, center: room.center, x0: -3.6, x1: 3.6, z0: -3.1, z1: 3.1 });
  lightingTrack({ scene, addBox, bronzeMat, glowMat, center: room.center, zLocal: 2.6 });

  // Print-reading table with blank folio stacks — sample paper, never a copy
  // of the designer's originals. Set south of the arrival point so it reads
  // in the foreground without crossing the doorway walking line.
  const tx = cx - 0.6, tz = cz + 1.0;
  addBox(tx, 0.36, tz, 2.4, 0.72, 1.05, toileMat);
  topEdges({ addBox, bronzeMat, x: tx, y: 0.73, z: tz, w: 2.4, d: 1.05 });
  const stacks = [
    { x: tx - 0.82, z: tz, w: 0.44, d: 0.60, h: 0.08, mat: plasterMat },
    { x: tx - 0.15, z: tz - 0.08, w: 0.40, d: 0.54, h: 0.12, mat: toileMat },
    { x: tx + 0.55, z: tz + 0.04, w: 0.46, d: 0.58, h: 0.05, mat: verdigrisMat }
  ];
  for (const s of stacks) addBox(s.x, 0.73 + s.h / 2, s.z, s.w, s.h, s.d, s.mat);
  // Bronze straightedge and bone folder on the table.
  addBox(tx + 0.02, 0.745, tz + 0.36, 1.10, 0.012, 0.022, bronzeMat);
  addBox(tx - 0.58, 0.745, tz + 0.28, 0.24, 0.010, 0.035, bronzeMat);

  // Low reading bench just beyond the table, toward the south wall.
  const bx = cx - 0.6, bz = cz + 2.55;
  addBox(bx, 0.21, bz, 1.85, 0.42, 0.46, toileMat);
  topEdges({ addBox, bronzeMat, x: bx, y: 0.43, z: bz, w: 1.85, d: 0.46 });

  // Wall-hung folio rail on the free stretch of the north wall: blank vertical
  // sheets held by a bronze rail, like a print-drying / binding rack.
  const rx = cx + 3.75, rz = cz - 4.72;
  addBox(rx, 2.42, rz, 2.05, 0.028, 0.05, bronzeMat);
  addBox(rx, 1.30, rz, 2.05, 0.018, 0.04, bronzeMat);
  const sheets = [
    { x: rx - 0.72, mat: plasterMat, w: 0.36, h: 0.96 },
    { x: rx - 0.24, mat: toileMat, w: 0.40, h: 1.04 },
    { x: rx + 0.26, mat: verdigrisMat, w: 0.36, h: 0.92 },
    { x: rx + 0.74, mat: plasterMat, w: 0.34, h: 1.00 }
  ];
  for (const s of sheets) {
    addBox(s.x, 2.40 - s.h / 2, rz + 0.02, s.w, s.h, 0.018, s.mat);
  }

  // Narrow console on the south wall, visible on arrival, holding a few
  // stacked booklets.
  const sx = cx + 0.35, sz = cz + 4.66;
  addBox(sx, 0.92, sz, 1.55, 0.045, 0.30, toileMat);
  addBox(sx, 0.945, sz, 1.58, 0.012, 0.32, bronzeMat);
  for (const side of [-1, 1]) {
    addBox(sx + side * 0.68, 0.46, sz - 0.04, 0.035, 0.92, 0.035, bronzeMat);
  }
  addBox(sx - 0.35, 1.01, sz, 0.38, 0.08, 0.24, plasterMat);
  addBox(sx + 0.28, 0.99, sz, 0.34, 0.04, 0.22, verdigrisMat);

  return addWallTitle({ scene, room, wall: 'south', cx: cx - 1.0, cz });
}

/* -------------------------------------------------------------------------- */
/* Room 04 — Still moving image: Super 8 frames and quiet studies             */
/* -------------------------------------------------------------------------- */
function decorateFilm({ scene, addBox, materials, room }) {
  const [cx, cz] = room.center;
  const { plasterMat, toileMat, bronzeMat, inkMat } = materials;
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xf6f2e8 });

  roomTrim({
    addBox, materials, center: room.center,
    openings: { east: [[-3.6, -1.4]] }
  });
  floorInlay({ addBox, bronzeMat, center: room.center, x0: -3.5, x1: 3.5, z0: -2.8, z1: 2.8 });
  lightingTrack({ scene, addBox, bronzeMat, glowMat, center: room.center, zLocal: 2.6 });

  // Super 8 projector silhouette on a slender bronze stand: two reels, a
  // compact body, and a small lens aimed toward the screening wall. Kept
  // clear of the contact-sheet strip on the south wall.
  const px = cx - 3.35, pz = cz + 2.85;
  addBox(px, 0.04, pz, 0.46, 0.08, 0.46, toileMat);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.32, 12), bronzeMat);
  pole.position.set(px, 0.74, pz);
  pole.castShadow = true;
  scene.add(pole);
  addBox(px, 1.44, pz, 0.42, 0.22, 0.20, inkMat);
  for (const side of [-1, 1]) {
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.022, 28), bronzeMat);
    reel.rotation.x = Math.PI / 2;
    reel.position.set(px + side * 0.30, 1.76, pz);
    reel.castShadow = true;
    scene.add(reel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16), plasterMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(px + side * 0.30, 1.76, pz + 0.012);
    scene.add(hub);
  }
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.18, 14), bronzeMat);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(px + 0.22, 1.44, pz + 0.14);
  scene.add(lens);

  // Illuminated viewing / editing lightbox with a bench beside it.
  const lx = cx + 1.55, lz = cz + 1.15;
  addBox(lx, 0.38, lz, 1.45, 0.76, 0.88, toileMat);
  topEdges({ addBox, bronzeMat, x: lx, y: 0.77, z: lz, w: 1.45, d: 0.88 });
  addBox(lx, 0.782, lz, 1.12, 0.012, 0.58, bronzeMat);
  addBox(lx, 0.79, lz, 1.06, 0.010, 0.52, glowMat);
  const bx = cx + 1.55, bz = cz + 2.40;
  addBox(bx, 0.21, bz, 1.35, 0.42, 0.44, toileMat);
  topEdges({ addBox, bronzeMat, x: bx, y: 0.43, z: bz, w: 1.35, d: 0.44 });

  // Contact-sheet strip on the south wall: five blank bronze-framed frames,
  // like a Super 8 proof sheet, keeping the originals untouched.
  const stripZ = cz + 4.80 - 0.06;
  for (let i = 0; i < 5; i++) {
    const fx = cx - 3.6 + i * 0.56;
    addBox(fx, 1.90, stripZ, 0.44, 0.34, 0.012, bronzeMat);
    addBox(fx, 1.90, stripZ - 0.008, 0.40, 0.30, 0.008, i % 2 ? plasterMat : toileMat);
    // Sprocket hairlines above and below each frame.
    addBox(fx, 2.12, stripZ, 0.44, 0.010, 0.012, bronzeMat);
    addBox(fx, 1.68, stripZ, 0.44, 0.010, 0.012, bronzeMat);
  }

  return addWallTitle({
    scene, room, wall: 'south', cx: cx + 0.6, cz, y: 3.42, width: 4.0, height: 1.0
  });
}

/**
 * Fit the three remaining rooms. Returns a `setLanguage()` hook so repainting
 * the wall titles follows the same i18n pub/sub as the façade and Room 01.
 */
export function decorateOtherRooms({ scene, addBox, materials, rooms }) {
  const byId = Object.fromEntries(rooms.map((r) => [r.id, r]));
  const titles = [
    decorateSculpture({ scene, addBox, materials, room: byId.sculpture }),
    decorateZine({ scene, addBox, materials, room: byId.zine }),
    decorateFilm({ scene, addBox, materials, room: byId['still-moving-image'] })
  ];
  if (document.fonts?.ready) document.fonts.ready.then(() => titles.forEach((t) => t.repaint()));
  return {
    setLanguage() { titles.forEach((t) => t.repaint()); }
  };
}
