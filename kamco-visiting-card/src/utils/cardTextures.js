import * as THREE from 'three';
import { BRAND_GRID_LAYOUT, BRAND_LOGOS } from '../data/brands.js';
import { CARD_DATA } from '../data/cardData.js';

const CARD_W = 2100;
const CARD_H = 1200;

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Draws an image preserving its exact aspect ratio inside (x, y, w, h)
 * (equivalent to CSS object-fit: contain).
 */
function drawImageContain(ctx, img, x, y, w, h, fillIfExact = false) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return;
  if (fillIfExact) {
    const targetRatio = w / h;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    if (Math.abs(targetRatio - imgRatio) < 0.08) {
      ctx.drawImage(img, x, y, w, h);
      return;
    }
  }
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  const dx = x + (w - dw) * 0.5;
  const dy = y + (h - dh) * 0.5;
  ctx.drawImage(img, dx, dy, dw, dh);
}

/**
 * Reproduces the physical card's subtle light-grey hex-star geometric texture
 * across the entire 2100x1200 surface cleanly and without photographic shadows.
 */
function drawGeometricBackground(ctx, width, height) {
  // Subtle satin warm-cool paper base calibrated for physically lit studio rendering
  const baseGrad = ctx.createLinearGradient(0, 0, width, height);
  baseGrad.addColorStop(0, '#E3E3E2');
  baseGrad.addColorStop(0.5, '#E7E7E6');
  baseGrad.addColorStop(1, '#DFDFDE');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // Equilateral hex-pinwheel lattice matching physical card pattern
  const L = 166;
  const rowStep = L * Math.sqrt(3);
  const colStep = L * 3;

  const hubs = [];
  for (let row = -2; row <= Math.ceil(height / (rowStep * 0.5)) + 2; row++) {
    const cy = row * (rowStep * 0.5);
    const offsetX = row % 2 === 0 ? 0 : colStep * 0.5;
    for (let col = -1; col <= Math.ceil(width / colStep) + 2; col++) {
      const cx = col * colStep + offsetX + 114;
      hubs.push([cx, cy]);
    }
  }

  // Draw tapered spokes from each 6-way hub to its 6 hex-corner Y-junctions
  for (const [cx, cy] of hubs) {
    for (let k = 0; k < 6; k++) {
      const angle = (k * Math.PI) / 3;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const px = -sin;
      const py = cos;

      const rInner = 16;
      const rOuter = L;
      const halfTip = 1.6;
      const halfOuter = 11.5;

      const x0 = cx + cos * rInner;
      const y0 = cy + sin * rInner;
      const x1 = cx + cos * rOuter;
      const y1 = cy + sin * rOuter;

      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      grad.addColorStop(0, 'rgba(182, 184, 188, 0.28)');
      grad.addColorStop(0.55, 'rgba(174, 176, 181, 0.52)');
      grad.addColorStop(1, 'rgba(166, 168, 174, 0.62)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x0 - px * halfTip, y0 - py * halfTip);
      ctx.lineTo(x0 + px * halfTip, y0 + py * halfTip);
      ctx.lineTo(x1 + px * halfOuter, y1 + py * halfOuter);
      ctx.lineTo(x1 - px * halfOuter, y1 - py * halfOuter);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Faint cardstock micro-vignette for natural studio depth
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    width * 0.28,
    width * 0.5,
    height * 0.5,
    width * 0.72
  );
  vig.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
  vig.addColorStop(1, 'rgba(0, 0, 0, 0.035)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
}

function drawTrackedText(ctx, text, centerX, y, trackingPx) {
  const chars = [...text];
  let totalWidth = 0;
  const widths = chars.map((ch) => {
    const w = ctx.measureText(ch).width;
    totalWidth += w;
    return w;
  });
  totalWidth += trackingPx * Math.max(0, chars.length - 1);

  let cursor = centerX - totalWidth * 0.5;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursor, y);
    cursor += widths[i] + trackingPx;
  }
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawMiniGlobe(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // Horizontal & vertical latitude/longitude lines
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.5, r, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawWhiteUserIcon(ctx, cx, cy) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy - 6, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy + 12, 12.5, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWhiteStarIcon(ctx, cx, cy) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  const outer = 13.5;
  const inner = 5.6;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCircleBadgeIcon(ctx, cx, cy, type) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, 18.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#C6261E';
  ctx.strokeStyle = '#C6261E';

  if (type === 'phone') {
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    ctx.beginPath();
    ctx.moveTo(-7, -8);
    ctx.quadraticCurveTo(-10, -5, -8, 1);
    ctx.quadraticCurveTo(-5, 7, 1, 9);
    ctx.quadraticCurveTo(7, 10, 9, 6);
    ctx.lineTo(5, 2.5);
    ctx.quadraticCurveTo(3.5, 4, 1, 3);
    ctx.quadraticCurveTo(-2, 1.5, -3.5, -1.5);
    ctx.quadraticCurveTo(-4.2, -3.5, -2.5, -5);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'email') {
    ctx.lineWidth = 2.1;
    ctx.strokeRect(cx - 10, cy - 7, 20, 14);
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 7);
    ctx.lineTo(cx, cy + 1.5);
    ctx.lineTo(cx + 10, cy - 7);
    ctx.stroke();
  } else if (type === 'location') {
    ctx.beginPath();
    ctx.arc(cx, cy - 2.5, 7.2, Math.PI, 0, false);
    ctx.lineTo(cx, cy + 10.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy - 2.5, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Generates high-DPI (2100x1200) Front & Back textures plus paper bump/roughness maps.
 */
export async function buildCardTextures(maxAnisotropy = 8) {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font load errors and proceed with fallbacks
    }
  }

  // Load all authentic image assets in parallel
  const [kamcoLogo, isoBadge, kamco94Badge, qrSave, qrCatalog, ...brandImages] =
    await Promise.all([
      loadImage('./assets/kamco-logo.png'),
      loadImage('./assets/badges/iso-9001.png'),
      loadImage('./assets/badges/kamco-94.png'),
      loadImage('./assets/qr/save-contact.png'),
      loadImage('./assets/qr/download-catalogs.png'),
      ...BRAND_LOGOS.map((b) => loadImage(b.src))
    ]);

  // ------------------------------------------------------------------
  // 1. FRONT FACE: THE KRISHNA AMERICAN OIL CO. (Company Side)
  // ------------------------------------------------------------------
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = CARD_W;
  frontCanvas.height = CARD_H;
  const fctx = frontCanvas.getContext('2d');

  drawGeometricBackground(fctx, CARD_W, CARD_H);

  // Top Badges & Central KAMCO Logo
  if (isoBadge) {
    fctx.save();
    fctx.shadowColor = 'rgba(0,0,0,0.12)';
    fctx.shadowBlur = 4;
    fctx.shadowOffsetY = 2;
    drawImageContain(fctx, isoBadge, 106, 103, 178, 175, true);
    fctx.restore();
  }

  if (kamcoLogo) {
    drawImageContain(fctx, kamcoLogo, 858, 89, 386, 298);
  }

  if (kamco94Badge) {
    fctx.save();
    fctx.shadowColor = 'rgba(0,0,0,0.14)';
    fctx.shadowBlur = 4;
    fctx.shadowOffsetY = 2;
    drawImageContain(fctx, kamco94Badge, 1826, 98, 180, 178, true);
    fctx.restore();
  }

  // Main Company Heading: THE KRISHNA AMERICAN OIL CO.
  fctx.save();
  fctx.fillStyle = '#BF2119';
  fctx.font = '700 120px "Oswald", "Arial Narrow", "Impact", sans-serif';
  fctx.textBaseline = 'alphabetic';
  const headingText = CARD_DATA.companyName;
  const measuredHeading = fctx.measureText(headingText).width;
  const targetHeadingWidth = 1894;
  const scaleX = targetHeadingWidth / Math.max(1, measuredHeading);
  fctx.translate(CARD_W * 0.5, 504);
  fctx.scale(scaleX, 1.0);
  fctx.textAlign = 'center';
  fctx.fillText(headingText, 0, 0);
  fctx.restore();

  // Horizontal red divider broken by AUTHORISED DISTRIBUTOR
  fctx.fillStyle = '#BF2119';
  fctx.fillRect(0, 540, 756, 4.5);
  fctx.fillRect(1344, 540, CARD_W - 1344, 4.5);

  fctx.save();
  fctx.fillStyle = '#18191B';
  fctx.font = '700 41px "Oswald", "Arial Narrow", sans-serif';
  fctx.textAlign = 'center';
  fctx.textBaseline = 'middle';
  fctx.fillText(CARD_DATA.subtitle, CARD_W * 0.5, 544);
  fctx.restore();

  // 4x8 Authorised Distributor Brand Tiles
  BRAND_LOGOS.forEach((brand, index) => {
    const img = brandImages[index];
    const colDef = BRAND_GRID_LAYOUT.columns[brand.col];
    const rowDef = BRAND_GRID_LAYOUT.rows[brand.row];
    if (!colDef || !rowDef) return;

    fctx.save();
    fctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
    fctx.shadowBlur = 5;
    fctx.shadowOffsetX = 1;
    fctx.shadowOffsetY = 3;
    fctx.fillStyle = '#FFFFFF';
    fctx.fillRect(colDef.x, rowDef.y, colDef.w, rowDef.h);
    fctx.restore();

    if (img) {
      drawImageContain(fctx, img, colDef.x, rowDef.y, colDef.w, rowDef.h, true);
    }

    // Subtle crisp hairline frame matching printed tile cut
    fctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
    fctx.lineWidth = 1.2;
    fctx.strokeRect(colDef.x + 0.5, rowDef.y + 0.5, colDef.w - 1, rowDef.h - 1);
  });

  // Front Website Footer: W W W . K A M C O . C O . I N
  fctx.save();
  fctx.fillStyle = '#17181A';
  fctx.font = '700 31px "Manrope", "Inter", "Segoe UI", sans-serif';
  fctx.textBaseline = 'middle';
  drawTrackedText(fctx, 'WWW.KAMCO.CO.IN', CARD_W * 0.5, 1118, 22);
  fctx.restore();

  // ------------------------------------------------------------------
  // 2. BACK FACE: ASHUTOSH SINGH (Contact Side)
  // ------------------------------------------------------------------
  const backCanvas = document.createElement('canvas');
  backCanvas.width = CARD_W;
  backCanvas.height = CARD_H;
  const bctx = backCanvas.getContext('2d');

  drawGeometricBackground(bctx, CARD_W, CARD_H);

  // Left Side: KAMCO Emblem
  if (kamcoLogo) {
    drawImageContain(bctx, kamcoLogo, 356, 202, 404, 312);
  }

  // Left Side: SAVE CONTACT QR Code + Label
  if (qrSave) {
    drawImageContain(bctx, qrSave, 407, 658, 302, 302, true);
  }
  bctx.save();
  bctx.fillStyle = '#17181A';
  bctx.font = '700 32px "Oswald", "Arial Narrow", sans-serif';
  bctx.textAlign = 'center';
  bctx.textBaseline = 'middle';
  bctx.fillText('SAVE CONTACT', 558, 998);
  bctx.restore();

  // Left Side Footer: Red Mini Globe + WWW.KAMCO.CO.IN
  drawMiniGlobe(bctx, 322, 1100, 12.5, '#BF2119');
  bctx.save();
  bctx.fillStyle = '#1B1C1E';
  bctx.font = '600 30px "Manrope", "Inter", "Segoe UI", sans-serif';
  bctx.textBaseline = 'middle';
  drawTrackedText(bctx, 'WWW.KAMCO.CO.IN', 580, 1101, 4.5);
  bctx.restore();

  // Center Red Vertical Accent Split into Top Pill + Bottom Column
  bctx.fillStyle = '#BF2119';
  // Top pill: y = 0 .. 418, bottom radius 28
  bctx.beginPath();
  bctx.moveTo(1020, 0);
  bctx.lineTo(1076, 0);
  bctx.lineTo(1076, 390);
  bctx.arc(1048, 390, 28, 0, Math.PI, false);
  bctx.lineTo(1020, 0);
  bctx.closePath();
  bctx.fill();

  drawWhiteUserIcon(bctx, 1048, 264);
  drawWhiteStarIcon(bctx, 1048, 384);

  // Bottom column: y = 494 .. 1200, top radius 28
  bctx.fillStyle = '#BF2119';
  bctx.beginPath();
  bctx.moveTo(1020, 1200);
  bctx.lineTo(1020, 522);
  bctx.arc(1048, 522, 28, Math.PI, 0, false);
  bctx.lineTo(1076, 1200);
  bctx.closePath();
  bctx.fill();

  drawCircleBadgeIcon(bctx, 1048, 526, 'phone');
  drawCircleBadgeIcon(bctx, 1048, 670, 'email');
  drawCircleBadgeIcon(bctx, 1048, 814, 'location');

  // Right Side: ASHUTOSH SINGH (Dual-weight A & S matching original print)
  bctx.save();
  bctx.textBaseline = 'alphabetic';
  bctx.textAlign = 'left';
  let nx = 1152;
  const ny = 306;
  const nameSegments = [
    { text: 'A', font: '700 84px "Manrope", "Inter", sans-serif', color: '#141517' },
    { text: 'SHUTOSH ', font: '400 82px "Manrope", "Inter", sans-serif', color: '#222427' },
    { text: 'S', font: '700 84px "Manrope", "Inter", sans-serif', color: '#141517' },
    { text: 'INGH', font: '400 82px "Manrope", "Inter", sans-serif', color: '#222427' }
  ];
  for (const seg of nameSegments) {
    bctx.font = seg.font;
    bctx.fillStyle = seg.color;
    bctx.fillText(seg.text, nx, ny);
    nx += bctx.measureText(seg.text).width + 1.5;
  }

  // Designation
  bctx.font = 'italic 600 41px "Manrope", "Inter", sans-serif';
  bctx.fillStyle = '#2E4060';
  bctx.fillText(CARD_DATA.contact.designationCard, 1154, 384);

  // Phone Numbers
  bctx.font = '700 38px "Manrope", "Inter", sans-serif';
  bctx.fillStyle = '#151618';
  bctx.fillText(CARD_DATA.contact.phones[0].display, 1152, 530);
  bctx.fillText(CARD_DATA.contact.phones[1].display, 1152, 586);

  // Email Addresses
  bctx.font = '600 37px "Manrope", "Inter", sans-serif';
  bctx.fillText(CARD_DATA.contact.emails[0].address, 1152, 670);
  bctx.fillText(CARD_DATA.contact.emails[1].address, 1152, 725);

  // Physical Address
  bctx.font = '600 36px "Manrope", "Inter", sans-serif';
  bctx.fillText(CARD_DATA.contact.addressLines[0], 1152, 808);
  bctx.fillText(CARD_DATA.contact.addressLines[1], 1152, 861);
  bctx.fillText(CARD_DATA.contact.addressLines[2], 1152, 914);
  bctx.restore();

  // Right Bottom: DOWNLOAD CATALOGS QR Code + Label
  if (qrCatalog) {
    drawImageContain(bctx, qrCatalog, 1474, 954, 130, 128, true);
  }
  bctx.save();
  bctx.fillStyle = '#1D1E20';
  bctx.font = '500 29px "Manrope", "Inter", sans-serif';
  bctx.textBaseline = 'middle';
  drawTrackedText(bctx, 'DOWNLOAD CATALOGS', 1539, 1104, 3.5);
  bctx.restore();

  // Convert canvases to high-anisotropy Three.js textures
  const frontTexture = new THREE.CanvasTexture(frontCanvas);
  frontTexture.colorSpace = THREE.SRGBColorSpace;
  frontTexture.anisotropy = maxAnisotropy;
  frontTexture.needsUpdate = true;

  const backTexture = new THREE.CanvasTexture(backCanvas);
  backTexture.colorSpace = THREE.SRGBColorSpace;
  backTexture.anisotropy = maxAnisotropy;
  backTexture.needsUpdate = true;

  const { bumpTexture, roughnessTexture } = createPaperMicroMaps(maxAnisotropy);

  return { frontTexture, backTexture, bumpTexture, roughnessTexture };
}

/**
 * Generates subtle fine matte-satin cardstock micro-grain bump and roughness maps.
 */
function createPaperMicroMaps(maxAnisotropy) {
  const size = 512;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d');

  const bImg = bctx.createImageData(size, size);
  const rImg = rctx.createImageData(size, size);

  // Deterministic pseudo-random cardstock fiber grain
  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < size * size; i++) {
    const n = nextRand();
    const grain = 120 + Math.floor(n * 24);
    const rough = 128 + Math.floor(n * 30);

    const p = i * 4;
    bImg.data[p] = grain;
    bImg.data[p + 1] = grain;
    bImg.data[p + 2] = grain;
    bImg.data[p + 3] = 255;

    rImg.data[p] = rough;
    rImg.data[p + 1] = rough;
    rImg.data[p + 2] = rough;
    rImg.data[p + 3] = 255;
  }

  bctx.putImageData(bImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const bumpTexture = new THREE.CanvasTexture(bumpCanvas);
  bumpTexture.wrapS = THREE.RepeatWrapping;
  bumpTexture.wrapT = THREE.RepeatWrapping;
  bumpTexture.repeat.set(6, 3.5);
  bumpTexture.anisotropy = maxAnisotropy;

  const roughnessTexture = new THREE.CanvasTexture(roughCanvas);
  roughnessTexture.wrapS = THREE.RepeatWrapping;
  roughnessTexture.wrapT = THREE.RepeatWrapping;
  roughnessTexture.repeat.set(6, 3.5);
  roughnessTexture.anisotropy = maxAnisotropy;

  return { bumpTexture, roughnessTexture };
}
