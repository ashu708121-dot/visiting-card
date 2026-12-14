import * as THREE from 'three';
import { BRAND_GRID_LAYOUT, BRAND_LOGOS } from '../data/brands.js';
import {
  create94BadgeTexture,
  createBrandPlaqueTexture,
  createCardBaseMaps,
  createIsoBadgeTexture,
  loadSuppliedKamcoLogoTextures
} from '../utils/vectorCardAssets.js';

export const CARD_W = 3.5;
export const CARD_H = 2.0;
export const CARD_T = 0.068;
export const CORNER_R = 0.072;
export const FACE_OFFSET = CARD_T * 0.5 + 0.0058;

const toCardX = (px) => (px / 2100 - 0.5) * CARD_W;
const toCardY = (py) => (0.5 - py / 1200) * CARD_H;
const toCardW = (pw) => (pw / 2100) * CARD_W;
const toCardH = (ph) => (ph / 1200) * CARD_H;

function makeRoundedRectShape(width, height, radius) {
  const hw = width * 0.5;
  const hh = height * 0.5;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createRoundedFaceGeometry(width, height, radius) {
  const shape = makeRoundedRectShape(width, height, radius);
  const geom = new THREE.ShapeGeometry(shape, 20);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + width * 0.5) / width;
    uvs[i * 2 + 1] = (pos.getY(i) + height * 0.5) / height;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geom;
}

function createNormalizedPlaneGeometry(width, height) {
  return new THREE.PlaneGeometry(width, height);
}

/**
 * Builds a single-draw-call merged 3D prism lattice matching the reference hex-star pattern.
 */
function buildHexLatticeGeometry() {
  const L = toCardW(166);
  const rowStep = L * Math.sqrt(3);
  const colStep = L * 3;

  const positions = [];
  const pushTri = (ax, ay, az, bx, by, bz, cx, cy, cz) => {
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  };

  const maxX = CARD_W * 0.5 - 0.06;
  const maxY = CARD_H * 0.5 - 0.06;

  for (let row = -3; row <= 5; row++) {
    const cy = toCardY(row * (166 * Math.sqrt(3) * 0.5));
    const offsetX = row % 2 === 0 ? 0 : colStep * 0.5;
    for (let col = -1; col <= 4; col++) {
      const cx = toCardX(col * 166 * 3 + 114) + offsetX;
      for (let k = 0; k < 6; k++) {
        const angle = (k * Math.PI) / 3;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const px = -sin;
        const py = cos;

        const r0 = toCardW(18);
        const r1 = L * 0.94;
        const x0 = cx + cos * r0;
        const y0 = cy + sin * r0;
        const x1 = cx + cos * r1;
        const y1 = cy + sin * r1;

        if (
          Math.abs(x0) > maxX ||
          Math.abs(y0) > maxY ||
          Math.abs(x1) > maxX ||
          Math.abs(y1) > maxY
        ) {
          continue;
        }

        const hw0 = 0.0018;
        const hw1 = 0.011;
        const ridgeZ = 0.0026;

        // Left sloped prism facet + right sloped prism facet
        pushTri(
          x0 - px * hw0, y0 - py * hw0, 0,
          x1 - px * hw1, y1 - py * hw1, 0,
          x1, y1, ridgeZ
        );
        pushTri(
          x0 - px * hw0, y0 - py * hw0, 0,
          x1, y1, ridgeZ,
          x0, y0, ridgeZ * 0.45
        );
        pushTri(
          x0, y0, ridgeZ * 0.45,
          x1, y1, ridgeZ,
          x1 + px * hw1, y1 + py * hw1, 0
        );
        pushTri(
          x0, y0, ridgeZ * 0.45,
          x1 + px * hw1, y1 + py * hw1, 0,
          x0 + px * hw0, y0 + py * hw0, 0
        );
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a curved notched ribbon banner below the KAMCO circular gear emblem.
 */
function createCurvedRibbonGeometry(innerR, outerR, arcHalfAngle, depth) {
  const shape = new THREE.Shape();
  const segs = 28;
  const centerAngle = -Math.PI / 2;

  for (let i = 0; i <= segs; i++) {
    const a = centerAngle - arcHalfAngle + (i / segs) * (arcHalfAngle * 2);
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const midR = (innerR + outerR) * 0.5;
  const rightA = centerAngle + arcHalfAngle;
  shape.lineTo(Math.cos(rightA - 0.05) * midR, Math.sin(rightA - 0.05) * midR);

  for (let i = segs; i >= 0; i--) {
    const a = centerAngle - arcHalfAngle + (i / segs) * (arcHalfAngle * 2);
    shape.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
  }
  const leftA = centerAngle - arcHalfAngle;
  shape.lineTo(Math.cos(leftA + 0.05) * midR, Math.sin(leftA + 0.05) * midR);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.0024,
    bevelSize: 0.0024,
    bevelSegments: 2,
    curveSegments: 24
  });
}

function createIconDiscTexture(type, maxAniso) {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = '#C0221A';
  ctx.strokeStyle = '#C0221A';

  const cx = s * 0.5;
  const cy = s * 0.5;
  if (type === 'phone') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    ctx.beginPath();
    ctx.moveTo(-20, -24);
    ctx.quadraticCurveTo(-28, -14, -22, 4);
    ctx.quadraticCurveTo(-14, 20, 4, 26);
    ctx.quadraticCurveTo(20, 28, 26, 16);
    ctx.lineTo(14, 8);
    ctx.quadraticCurveTo(10, 12, 3, 9);
    ctx.quadraticCurveTo(-6, 5, -10, -4);
    ctx.quadraticCurveTo(-12, -10, -7, -14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (type === 'email') {
    ctx.lineWidth = 6;
    ctx.strokeRect(cx - 28, cy - 20, 56, 40);
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 20);
    ctx.lineTo(cx, cy + 5);
    ctx.lineTo(cx + 28, cy - 20);
    ctx.stroke();
  } else if (type === 'location') {
    ctx.beginPath();
    ctx.arc(cx, cy - 7, 20, Math.PI, 0, false);
    ctx.lineTo(cx, cy + 29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy - 7, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

/**
 * Builds a 3D sculpted convex medallion assembly featuring the exact user-provided KAMCO logo
 * mounted on a thick beveled 3D circular + curved ribbon plinth with real dome curvature.
 */
function buildSuppliedKamcoLogo3D(shared, logoData, targetHeight, track) {
  const group = new THREE.Group();
  const aspect = logoData ? logoData.aspect : 1.059;
  const H = targetHeight;
  const W = H * aspect;

  // 1. Thick Beveled 3D Circular Medallion Plinth (gunmetal metallic outer rim)
  const circleRadius = H * 0.415;
  const circleShape = new THREE.Shape();
  circleShape.absarc(0, 0, circleRadius, 0, Math.PI * 2, false);
  const discGeo = track(
    new THREE.ExtrudeGeometry(circleShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.0032,
      bevelSize: 0.0032,
      bevelSegments: 3,
      curveSegments: 44
    })
  );
  const discMesh = new THREE.Mesh(discGeo, shared.silverTrimMat);
  discMesh.position.set(0, H * 0.062, 0);
  discMesh.castShadow = true;
  group.add(discMesh);

  // 2. 3D Curved Ribbon Plinth behind SYMBOL OF TRUST
  const ribGeo = track(createCurvedRibbonGeometry(H * 0.36, H * 0.51, 0.80, 0.015));
  const ribMesh = new THREE.Mesh(ribGeo, shared.redEnamelMat);
  ribMesh.position.set(0, H * 0.045, 0);
  ribMesh.castShadow = true;
  group.add(ribMesh);

  // 3. Sculpted 3D Convex Mesh mapped cleanly to exact User-Provided KAMCO Logo
  if (logoData) {
    const faceGeo = track(new THREE.PlaneGeometry(W, H, 48, 48));
    const pos = faceGeo.attributes.position;
    const cy = H * 0.062;
    const globeR = H * 0.19;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const distCircle = Math.hypot(x, y - cy);

      let zLift = 0.0195;
      if (distCircle < circleRadius * 1.04) {
        const norm = Math.min(1, distCircle / (circleRadius * 1.04));
        zLift += 0.014 * Math.sqrt(Math.max(0, 1 - norm * norm * 0.72));
        if (distCircle < globeR) {
          const gNorm = distCircle / globeR;
          zLift += 0.011 * (1 - gNorm * gNorm);
        }
      } else if (y < -H * 0.16) {
        // Gentle 3D curved wave along the ribbon
        const rx = Math.max(-1, Math.min(1, x / (W * 0.45)));
        zLift += 0.011 * Math.cos(rx * 1.1);
      }
      pos.setZ(i, zLift);
    }
    faceGeo.computeVertexNormals();

    const faceMesh = new THREE.Mesh(faceGeo, shared.suppliedLogoMat);
    faceMesh.castShadow = true;
    group.add(faceMesh);
  }

  return group;
}

/**
 * Builds the complete scratch-modeled 3D KAMCO visiting card assembly.
 */
export async function buildCard3DModel(maxAniso = 8) {
  const disposables = [];
  const track = (obj) => {
    disposables.push(obj);
    return obj;
  };

  const baseMaps = await createCardBaseMaps(maxAniso);
  track(baseMaps.frontColor);
  track(baseMaps.frontBump);
  track(baseMaps.frontRough);
  track(baseMaps.backColor);
  track(baseMaps.backBump);
  track(baseMaps.backRough);
  track(baseMaps.qrSaveTex);
  track(baseMaps.qrCatalogTex);

  const suppliedLogo = await loadSuppliedKamcoLogoTextures(maxAniso);
  if (suppliedLogo) {
    track(suppliedLogo.colorTex);
    track(suppliedLogo.bumpTex);
  }

  const isoTex = track(createIsoBadgeTexture(maxAniso));
  const badge94Tex = track(create94BadgeTexture(maxAniso));
  const phoneDiscTex = track(createIconDiscTexture('phone', maxAniso));
  const emailDiscTex = track(createIconDiscTexture('email', maxAniso));
  const locDiscTex = track(createIconDiscTexture('location', maxAniso));

  const brandTextures = await Promise.all(
    BRAND_LOGOS.map((b) => createBrandPlaqueTexture(b, maxAniso).then(track))
  );

  // Shared PBR Materials
  const shared = {
    gunmetalMat: track(
      new THREE.MeshPhysicalMaterial({
        color: 0x2a2826,
        metalness: 0.48,
        roughness: 0.32,
        clearcoat: 0.30,
        clearcoatRoughness: 0.32
      })
    ),
    silverTrimMat: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd9dad8,
        metalness: 0.42,
        roughness: 0.30,
        clearcoat: 0.35
      })
    ),
    whiteEnamelMat: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xf7f7f5,
        metalness: 0.06,
        roughness: 0.30,
        clearcoat: 0.35
      })
    ),
    redEnamelMat: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xbf2119,
        metalness: 0.10,
        roughness: 0.26,
        clearcoat: 0.52,
        clearcoatRoughness: 0.24
      })
    ),
    hexRibMat: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd4d6da,
        metalness: 0.18,
        roughness: 0.40,
        clearcoat: 0.22,
        transparent: true,
        opacity: 0.36
      })
    ),
    suppliedLogoMat: suppliedLogo
      ? track(
          new THREE.MeshPhysicalMaterial({
            map: suppliedLogo.colorTex,
            bumpMap: suppliedLogo.bumpTex,
            bumpScale: 0.0055,
            transparent: true,
            alphaTest: 0.08,
            roughness: 0.44,
            clearcoat: 0.14,
            clearcoatRoughness: 0.38
          })
        )
      : null
  };

  const cardGroup = new THREE.Group();

  // ------------------------------------------------------------------
  // 1. MULTI-PLY LUXURY 3D CARD CHASSIS (VISIBLE LAYERED THICKNESS)
  // ------------------------------------------------------------------
  const coreShape = makeRoundedRectShape(CARD_W - 0.004, CARD_H - 0.004, CORNER_R);
  const coreGeo = track(
    new THREE.ExtrudeGeometry(coreShape, {
      depth: CARD_T,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 4,
      curveSegments: 20
    })
  );
  coreGeo.translate(0, 0, -CARD_T * 0.5);

  const coreMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdcdbd7,
      roughness: 0.42,
      metalness: 0.16,
      clearcoat: 0.22,
      clearcoatRoughness: 0.36,
      envMapIntensity: 0.70
    })
  );
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.castShadow = true;
  coreMesh.receiveShadow = true;
  cardGroup.add(coreMesh);

  // Contrasting brushed crimson-red center inlay stripe visible around the 3D card edge!
  const inlayShape = makeRoundedRectShape(CARD_W + 0.0064, CARD_H + 0.0064, CORNER_R + 0.005);
  const inlayGeo = track(
    new THREE.ExtrudeGeometry(inlayShape, {
      depth: 0.016,
      bevelEnabled: false,
      curveSegments: 20
    })
  );
  inlayGeo.translate(0, 0, -0.008);
  const inlayMesh = new THREE.Mesh(inlayGeo, shared.redEnamelMat);
  cardGroup.add(inlayMesh);

  // Front & Back Cardstock Face Plates with Debossed Pattern + Spot-UV Relief
  const frontFaceGeo = track(createRoundedFaceGeometry(CARD_W, CARD_H, CORNER_R));
  const frontMat = track(
    new THREE.MeshPhysicalMaterial({
      map: baseMaps.frontColor,
      bumpMap: baseMaps.frontBump,
      bumpScale: 0.0075,
      roughnessMap: baseMaps.frontRough,
      roughness: 0.52,
      clearcoat: 0.20,
      clearcoatRoughness: 0.36,
      envMapIntensity: 0.45
    })
  );
  const frontMesh = new THREE.Mesh(frontFaceGeo, frontMat);
  frontMesh.position.z = FACE_OFFSET;
  frontMesh.receiveShadow = true;
  cardGroup.add(frontMesh);

  const backFaceGeo = track(createRoundedFaceGeometry(CARD_W, CARD_H, CORNER_R));
  const backMat = track(
    new THREE.MeshPhysicalMaterial({
      map: baseMaps.backColor,
      bumpMap: baseMaps.backBump,
      bumpScale: 0.0075,
      roughnessMap: baseMaps.backRough,
      roughness: 0.52,
      clearcoat: 0.20,
      clearcoatRoughness: 0.36,
      envMapIntensity: 0.45
    })
  );
  const backMesh = new THREE.Mesh(backFaceGeo, backMat);
  backMesh.position.z = -FACE_OFFSET;
  backMesh.rotation.y = Math.PI;
  backMesh.receiveShadow = true;
  cardGroup.add(backMesh);

  // Physical 3D Hex-Star Prism Lattice on both faces
  const hexLatticeGeo = track(buildHexLatticeGeometry());
  const frontHexMesh = new THREE.Mesh(hexLatticeGeo, shared.hexRibMat);
  frontHexMesh.position.z = FACE_OFFSET + 0.0004;
  frontHexMesh.receiveShadow = true;
  cardGroup.add(frontHexMesh);

  const backHexMesh = new THREE.Mesh(hexLatticeGeo, shared.hexRibMat);
  backHexMesh.position.z = -FACE_OFFSET - 0.0004;
  backHexMesh.rotation.y = Math.PI;
  backHexMesh.receiveShadow = true;
  cardGroup.add(backHexMesh);

  // ------------------------------------------------------------------
  // 2. FRONT FACE 3D RELIEF ASSEMBLY (+Z)
  // ------------------------------------------------------------------
  const frontRelief = new THREE.Group();
  frontRelief.position.z = FACE_OFFSET;
  cardGroup.add(frontRelief);

  // 3D Sculpted Convex KAMCO Medallion (Top Center)
  const frontEmblem = buildSuppliedKamcoLogo3D(shared, suppliedLogo, 0.50, track);
  frontEmblem.position.set(toCardX(1050), toCardY(234), 0);
  frontRelief.add(frontEmblem);

  // 3D ISO 9001:2015 Plaque (Top Left)
  const isoW = toCardW(178);
  const isoH = toCardH(175);
  const isoGeo = track(
    new THREE.ExtrudeGeometry(makeRoundedRectShape(isoW, isoH, 0.012), {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.0036,
      bevelSize: 0.0036,
      bevelSegments: 2
    })
  );
  const isoBody = new THREE.Mesh(isoGeo, shared.redEnamelMat);
  isoBody.position.set(toCardX(195), toCardY(191), 0);
  isoBody.castShadow = true;
  frontRelief.add(isoBody);

  const isoFace = new THREE.Mesh(
    track(createNormalizedPlaneGeometry(isoW * 0.98, isoH * 0.98)),
    track(new THREE.MeshPhysicalMaterial({ map: isoTex, roughness: 0.30, clearcoat: 0.35 }))
  );
  isoFace.position.set(toCardX(195), toCardY(191), 0.0222);
  frontRelief.add(isoFace);

  // 3D 94 KAMCO Heritage Plaque (Top Right)
  const b94W = toCardW(180);
  const b94H = toCardH(178);
  const b94Geo = track(
    new THREE.ExtrudeGeometry(makeRoundedRectShape(b94W, b94H, 0.012), {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.0036,
      bevelSize: 0.0036,
      bevelSegments: 2
    })
  );
  const b94Body = new THREE.Mesh(b94Geo, shared.gunmetalMat);
  b94Body.position.set(toCardX(1916), toCardY(187), 0);
  b94Body.castShadow = true;
  frontRelief.add(b94Body);

  const b94Face = new THREE.Mesh(
    track(createNormalizedPlaneGeometry(b94W * 0.98, b94H * 0.98)),
    track(new THREE.MeshPhysicalMaterial({ map: badge94Tex, roughness: 0.32, clearcoat: 0.32 }))
  );
  b94Face.position.set(toCardX(1916), toCardY(187), 0.0222);
  frontRelief.add(b94Face);

  // 3D Red Divider Bars flanking AUTHORISED DISTRIBUTOR
  const leftBarW = toCardW(756);
  const rightBarW = toCardW(756);
  const barH = toCardH(8);
  const barDepth = 0.010;
  const leftBar = new THREE.Mesh(
    track(new THREE.BoxGeometry(leftBarW, barH, barDepth)),
    shared.redEnamelMat
  );
  leftBar.position.set(toCardX(378), toCardY(542), barDepth * 0.5);
  leftBar.castShadow = true;
  frontRelief.add(leftBar);

  const rightBar = new THREE.Mesh(
    track(new THREE.BoxGeometry(rightBarW, barH, barDepth)),
    shared.redEnamelMat
  );
  rightBar.position.set(toCardX(1722), toCardY(542), barDepth * 0.5);
  rightBar.castShadow = true;
  frontRelief.add(rightBar);

  // 32 Raised 3D Beveled Brand Plaques (4 rows x 8 cols)
  const tileW = toCardW(218);
  const tileH = toCardH(109);
  const tileDepth = 0.016;
  const tileGeo = track(
    new THREE.ExtrudeGeometry(makeRoundedRectShape(tileW, tileH, 0.009), {
      depth: tileDepth,
      bevelEnabled: true,
      bevelThickness: 0.0036,
      bevelSize: 0.0036,
      bevelSegments: 2
    })
  );
  const tileFaceGeo = track(createNormalizedPlaneGeometry(tileW * 0.985, tileH * 0.985));
  const tileBodyMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x28292c,
      roughness: 0.36,
      metalness: 0.25,
      clearcoat: 0.25
    })
  );

  BRAND_LOGOS.forEach((brand, index) => {
    const colDef = BRAND_GRID_LAYOUT.columns[brand.col];
    const rowDef = BRAND_GRID_LAYOUT.rows[brand.row];
    if (!colDef || !rowDef) return;

    const cx = toCardX(colDef.x + colDef.w * 0.5);
    const cy = toCardY(rowDef.y + rowDef.h * 0.5);

    const tileBody = new THREE.Mesh(tileGeo, tileBodyMat);
    tileBody.position.set(cx, cy, 0);
    tileBody.castShadow = true;
    tileBody.receiveShadow = true;
    frontRelief.add(tileBody);

    const tileFaceMat = track(
      new THREE.MeshPhysicalMaterial({
        map: brandTextures[index],
        roughness: 0.30,
        metalness: 0.04,
        clearcoat: 0.42,
        clearcoatRoughness: 0.22
      })
    );
    const tileFace = new THREE.Mesh(tileFaceGeo, tileFaceMat);
    tileFace.position.set(cx, cy, tileDepth + 0.0042);
    frontRelief.add(tileFace);
  });

  // ------------------------------------------------------------------
  // 3. BACK FACE 3D RELIEF ASSEMBLY (-Z, rotated PI around Y)
  // ------------------------------------------------------------------
  const backRelief = new THREE.Group();
  backRelief.position.z = -FACE_OFFSET;
  backRelief.rotation.y = Math.PI;
  cardGroup.add(backRelief);

  // 3D Sculpted Convex KAMCO Medallion (Left Upper)
  const backEmblem = buildSuppliedKamcoLogo3D(shared, suppliedLogo, 0.56, track);
  backEmblem.position.set(toCardX(558), toCardY(360), 0);
  backRelief.add(backEmblem);

  // 3D Red Split Vertical Accent Pill (Top)
  const pillW = toCardW(56);
  const pillH = toCardH(418);
  const pillShape = new THREE.Shape();
  const pr = pillW * 0.5;
  pillShape.moveTo(-pr, pillH * 0.5);
  pillShape.lineTo(pr, pillH * 0.5);
  pillShape.lineTo(pr, -pillH * 0.5 + pr);
  pillShape.absarc(0, -pillH * 0.5 + pr, pr, 0, -Math.PI, true);
  pillShape.closePath();

  const pillGeo = track(
    new THREE.ExtrudeGeometry(pillShape, {
      depth: 0.019,
      bevelEnabled: true,
      bevelThickness: 0.0032,
      bevelSize: 0.0032,
      bevelSegments: 2,
      curveSegments: 16
    })
  );
  const topPill = new THREE.Mesh(pillGeo, shared.redEnamelMat);
  topPill.position.set(toCardX(1048), toCardY(209), 0);
  topPill.castShadow = true;
  backRelief.add(topPill);

  // 3D White User Head + Shoulders on Top Pill
  const userHead = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.013, 16, 12)),
    shared.whiteEnamelMat
  );
  userHead.scale.set(1, 1, 0.55);
  userHead.position.set(toCardX(1048), toCardY(254), 0.024);
  backRelief.add(userHead);

  const shoulderShape = new THREE.Shape();
  shoulderShape.absarc(0, 0, 0.022, 0, Math.PI, false);
  shoulderShape.closePath();
  const userShoulders = new THREE.Mesh(
    track(
      new THREE.ExtrudeGeometry(shoulderShape, {
        depth: 0.006,
        bevelEnabled: true,
        bevelThickness: 0.001,
        bevelSize: 0.001
      })
    ),
    shared.whiteEnamelMat
  );
  userShoulders.position.set(toCardX(1048), toCardY(282), 0.021);
  backRelief.add(userShoulders);

  // 3D 5-Point Star on Top Pill
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.023 : 0.0095;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const sx = Math.cos(a) * r;
    const sy = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(sx, sy);
    else starShape.lineTo(sx, sy);
  }
  starShape.closePath();
  const starMesh = new THREE.Mesh(
    track(
      new THREE.ExtrudeGeometry(starShape, {
        depth: 0.006,
        bevelEnabled: true,
        bevelThickness: 0.001,
        bevelSize: 0.001
      })
    ),
    shared.whiteEnamelMat
  );
  starMesh.position.set(toCardX(1048), toCardY(384), 0.021);
  backRelief.add(starMesh);

  // 3D Red Split Vertical Column (Bottom)
  const colH = toCardH(706);
  const colShape = new THREE.Shape();
  colShape.moveTo(-pr, -colH * 0.5);
  colShape.lineTo(pr, -colH * 0.5);
  colShape.lineTo(pr, colH * 0.5 - pr);
  colShape.absarc(0, colH * 0.5 - pr, pr, 0, Math.PI, false);
  colShape.closePath();

  const colGeo = track(
    new THREE.ExtrudeGeometry(colShape, {
      depth: 0.019,
      bevelEnabled: true,
      bevelThickness: 0.0032,
      bevelSize: 0.0032,
      bevelSegments: 2,
      curveSegments: 16
    })
  );
  const bottomCol = new THREE.Mesh(colGeo, shared.redEnamelMat);
  bottomCol.position.set(toCardX(1048), toCardY(847), 0);
  bottomCol.castShadow = true;
  backRelief.add(bottomCol);

  // 3D Raised White Circular Medallions for Phone, Email, Location
  const discGeo = track(new THREE.CylinderGeometry(0.031, 0.031, 0.008, 24));
  discGeo.rotateX(Math.PI / 2);
  const discFaceGeo = track(new THREE.CircleGeometry(0.030, 24));
  const discSpecs = [
    { py: 526, tex: phoneDiscTex },
    { py: 670, tex: emailDiscTex },
    { py: 814, tex: locDiscTex }
  ];
  for (const d of discSpecs) {
    const disc = new THREE.Mesh(discGeo, shared.whiteEnamelMat);
    disc.position.set(toCardX(1048), toCardY(d.py), 0.024);
    disc.castShadow = true;
    backRelief.add(disc);

    const discFace = new THREE.Mesh(
      discFaceGeo,
      track(new THREE.MeshBasicMaterial({ map: d.tex }))
    );
    discFace.position.set(toCardX(1048), toCardY(d.py), 0.0284);
    backRelief.add(discFace);
  }

  // 3D Red Bezel Frame + SAVE CONTACT QR Plate
  const qrSize = toCardW(298);
  const bezelOuter = makeRoundedRectShape(qrSize + 0.026, qrSize + 0.026, 0.028);
  const bezelInner = makeRoundedRectShape(qrSize - 0.008, qrSize - 0.008, 0.018);
  bezelOuter.holes.push(bezelInner);
  const bezelGeo = track(
    new THREE.ExtrudeGeometry(bezelOuter, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.0028,
      bevelSize: 0.0028,
      bevelSegments: 2
    })
  );
  const qrBezel = new THREE.Mesh(bezelGeo, shared.redEnamelMat);
  qrBezel.position.set(toCardX(558), toCardY(809), 0);
  qrBezel.castShadow = true;
  backRelief.add(qrBezel);

  const qrSavePlate = new THREE.Mesh(
    track(createNormalizedPlaneGeometry(qrSize, qrSize)),
    track(new THREE.MeshStandardMaterial({ map: baseMaps.qrSaveTex, roughness: 0.5 }))
  );
  qrSavePlate.position.set(toCardX(558), toCardY(809), 0.004);
  qrSavePlate.receiveShadow = true;
  backRelief.add(qrSavePlate);

  // DOWNLOAD CATALOGS QR Plate
  const qrCatW = toCardW(130);
  const qrCatH = toCardH(128);
  const qrCatPlate = new THREE.Mesh(
    track(createNormalizedPlaneGeometry(qrCatW, qrCatH)),
    track(new THREE.MeshStandardMaterial({ map: baseMaps.qrCatalogTex, roughness: 0.5 }))
  );
  qrCatPlate.position.set(toCardX(1539), toCardY(1018), 0.004);
  backRelief.add(qrCatPlate);

  // 3D Red Mini Globe beside WWW.KAMCO.CO.IN
  const miniGlobe = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.023, 18, 14)),
    shared.redEnamelMat
  );
  miniGlobe.scale.set(1, 1, 0.52);
  miniGlobe.position.set(toCardX(322), toCardY(1100), 0.006);
  miniGlobe.castShadow = true;
  backRelief.add(miniGlobe);

  return {
    cardGroup,
    pickMeshes: [coreMesh, frontMesh, backMesh],
    dispose: () => {
      for (const item of disposables) {
        if (item && typeof item.dispose === 'function') item.dispose();
      }
    }
  };
}
