import * as THREE from 'three';

const COLS = 21;
const ROWS = 12;

// Strictly white, light silver, and soft grey shades matching the KAMCO card pattern
const SILVER_SHADES = [
  0xf6f6f5,
  0xededec,
  0xe4e5e8,
  0xdadce0,
  0xd0d3d8
];

function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 5);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Deterministic pseudo-random generator for smooth reproducible choreography
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Creates a Three.js InstancedMesh of 504 individual triangular fragments
 * that enter from off-screen (left, right, top, bottom, and camera depth),
 * rotate in 3D, and snap together into the exact 1050x600 card grid.
 */
export function createTriangleAssemblyIntro(cardW, cardH, faceZ) {
  const cellW = cardW / COLS; // 50
  const cellH = cardH / ROWS; // 50
  const hw = cellW * 0.5;
  const hh = cellH * 0.5;

  // Base right-isosceles triangle inside [-hw, +hw] x [-hh, +hh] with thin thickness
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const triGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.6,
    bevelEnabled: false
  });
  triGeo.translate(0, 0, -0.8);

  const triMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.58,
    metalness: 0.06,
    transparent: true,
    opacity: 1,
    side: THREE.DoubleSide
  });

  const count = COLS * ROWS * 2;
  const mesh = new THREE.InstancedMesh(triGeo, triMat, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const rand = mulberry32(1931);
  const particles = [];
  const color = new THREE.Color();

  const maxRad = Math.hypot(cardW * 0.5, cardH * 0.5);
  let idx = 0;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cx = (c + 0.5) * cellW - cardW * 0.5;
      const cy = cardH * 0.5 - (r + 0.5) * cellH;
      const diagAlt = (r + c) % 2 === 1;
      const targetAngles = diagAlt
        ? [Math.PI * 0.5, -Math.PI * 0.5]
        : [0, Math.PI];

      for (let t = 0; t < 2; t++) {
        const targetRotZ = targetAngles[t];
        const distFromCenter = Math.hypot(cx, cy) / maxRad;

        // Assign entry side (left, right, top, bottom) + camera depth
        const sidePick = idx % 4;
        const spread = (rand() - 0.5) * 1400;
        let sx = 0;
        let sy = 0;
        if (sidePick === 0) {
          sx = -1180 - rand() * 520;
          sy = spread;
        } else if (sidePick === 1) {
          sx = 1180 + rand() * 520;
          sy = spread;
        } else if (sidePick === 2) {
          sx = spread * 1.25;
          sy = 840 + rand() * 440;
        } else {
          sx = spread * 1.25;
          sy = -840 - rand() * 440;
        }

        // Depth: mix of fragments flying in from slightly toward camera and behind
        const sz = (rand() > 0.35 ? 1 : -0.6) * (120 + rand() * 420);

        particles.push({
          tx: cx,
          ty: cy,
          tz: faceZ + 0.5,
          tRotZ: targetRotZ,
          sx,
          sy,
          sz,
          sRotX: (rand() - 0.5) * 4.4,
          sRotY: (rand() - 0.5) * 4.4,
          sRotZ: targetRotZ + (rand() - 0.5) * 3.8,
          sScale: 0.42 + rand() * 0.52,
          // Staggered timing so inner and outer shards weave smoothly together (0..0.24s)
          delay: distFromCenter * 0.18 + rand() * 0.08
        });

        const shadeHex = SILVER_SHADES[(r * 3 + c * 5 + t) % SILVER_SHADES.length];
        color.setHex(shadeHex);
        mesh.setColorAt(idx, color);
        idx++;
      }
    }
  }

  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const dummy = new THREE.Object3D();

  const update = (elapsedMs) => {
    const tSec = elapsedMs / 1000;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      // Stage 1 + Stage 2: 0s..1.05s travel & snap into final grid
      const travelDur = 0.82;
      const localT = Math.max(0, Math.min(1, (tSec - p.delay) / travelDur));
      const posEase = easeOutQuint(localT);
      const rotEase = easeInOutCubic(localT);

      // Subtle curved arc perpendicular to travel path during mid-flight
      const arc = Math.sin(localT * Math.PI) * 38;

      dummy.position.set(
        p.sx + (p.tx - p.sx) * posEase,
        p.sy + (p.ty - p.sy) * posEase + arc * (i % 2 === 0 ? 1 : -1),
        p.sz + (p.tz - p.sz) * posEase
      );
      dummy.rotation.set(
        p.sRotX * (1 - rotEase),
        p.sRotY * (1 - rotEase),
        p.sRotZ + (p.tRotZ - p.sRotZ) * rotEase
      );

      // Brief 0.96 hairline gap during assembly snapping to 1.005 sealed grid at 1.0s
      const snapScale =
        localT < 0.92
          ? p.sScale + (0.96 - p.sScale) * posEase
          : 0.96 + 0.046 * ((localT - 0.92) / 0.08);
      dummy.scale.setScalar(snapScale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;

    // Stage 3 (1.05s..1.52s): cross-fade seamlessly into the real 3D card surface
    if (tSec >= 1.05) {
      const fadeP = Math.min(1, (tSec - 1.05) / 0.44);
      triMat.opacity = 1 - fadeP;
      mesh.visible = fadeP < 1;
    } else {
      triMat.opacity = 1;
      mesh.visible = true;
    }
  };

  // Initialize at t = 0
  update(0);

  return {
    mesh,
    update,
    dispose: () => {
      triGeo.dispose();
      triMat.dispose();
    }
  };
}
