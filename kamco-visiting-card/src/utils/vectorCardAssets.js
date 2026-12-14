import * as THREE from 'three';
import { BRAND_LOGOS } from '../data/brands.js';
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

function drawRoundedRect(ctx, x, y, w, h, r) {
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

/**
 * Draws the hex-pinwheel lattice onto color, bump, and roughness canvases
 * so the cardstock pattern has genuine physical debossed/embossed relief.
 */
function drawHexPattern(ctx, bumpCtx, roughCtx, width, height) {
  // Subtle studio cardstock gradient (the physical 3D hex-lattice geometry sits on top in CardModel3D)
  const baseGrad = ctx.createRadialGradient(
    width * 0.45,
    height * 0.35,
    width * 0.08,
    width * 0.5,
    height * 0.5,
    width * 0.78
  );
  baseGrad.addColorStop(0, '#F1F1EF');
  baseGrad.addColorStop(0.55, '#E9E9E7');
  baseGrad.addColorStop(1, '#DFDFDD');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  bumpCtx.fillStyle = 'rgb(128,128,128)';
  bumpCtx.fillRect(0, 0, width, height);

  roughCtx.fillStyle = 'rgb(156,156,156)';
  roughCtx.fillRect(0, 0, width, height);

  const L = 166;
  const rowStep = L * Math.sqrt(3);
  const colStep = L * 3;
  const hubs = [];

  for (let row = -2; row <= Math.ceil(height / (rowStep * 0.5)) + 2; row++) {
    const cy = row * (rowStep * 0.5);
    const offsetX = row % 2 === 0 ? 0 : colStep * 0.5;
    for (let col = -1; col <= Math.ceil(width / colStep) + 2; col++) {
      hubs.push([col * colStep + offsetX + 114, cy]);
    }
  }

  for (const [cx, cy] of hubs) {
    for (let k = 0; k < 6; k++) {
      const angle = (k * Math.PI) / 3;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const px = -sin;
      const py = cos;

      const x0 = cx + cos * 16;
      const y0 = cy + sin * 16;
      const x1 = cx + cos * L;
      const y1 = cy + sin * L;
      const halfTip = 1.4;
      const halfOuter = 11.2;

      const traceSpoke = (c) => {
        c.beginPath();
        c.moveTo(x0 - px * halfTip, y0 - py * halfTip);
        c.lineTo(x0 + px * halfTip, y0 + py * halfTip);
        c.lineTo(x1 + px * halfOuter, y1 + py * halfOuter);
        c.lineTo(x1 - px * halfOuter, y1 - py * halfOuter);
        c.closePath();
      };

      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      grad.addColorStop(0, 'rgba(196, 198, 202, 0.14)');
      grad.addColorStop(0.55, 'rgba(182, 184, 189, 0.30)');
      grad.addColorStop(1, 'rgba(170, 173, 178, 0.38)');
      ctx.fillStyle = grad;
      traceSpoke(ctx);
      ctx.fill();

      bumpCtx.fillStyle = 'rgba(102, 102, 102, 0.65)';
      traceSpoke(bumpCtx);
      bumpCtx.fill();

      roughCtx.fillStyle = 'rgba(182, 182, 182, 0.45)';
      traceSpoke(roughCtx);
      roughCtx.fill();
    }
  }
}

/**
 * Generates crisp vector QR code matrix image from a clean QR reference PNG
 * by snapping sampled modules to an exact pixel-crisp grid (no JPEG blur).
 */
async function createCrispQRTexture(src, maxAniso) {
  const img = await loadImage(src);
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F2F2F0';
  ctx.fillRect(0, 0, size, size);

  if (img) {
    ctx.imageSmoothingEnabled = false;
    // Draw clean high-contrast modules
    const tmp = document.createElement('canvas');
    tmp.width = img.naturalWidth;
    tmp.height = img.naturalHeight;
    const tctx = tmp.getContext('2d');
    tctx.drawImage(img, 0, 0);
    const id = tctx.getImageData(0, 0, tmp.width, tmp.height);
    for (let i = 0; i < id.data.length; i += 4) {
      const a = id.data[i + 3];
      const r = id.data[i];
      const g = id.data[i + 1];
      const b = id.data[i + 2];
      // Strip outer red border if present; the 3D red bezel frames the QR
      const isRed = r - g > 30 && r - b > 30;
      if (a > 80 && !isRed && r < 140) {
        id.data[i] = 20;
        id.data[i + 1] = 21;
        id.data[i + 2] = 24;
        id.data[i + 3] = 255;
      } else {
        id.data[i + 3] = 0;
      }
    }
    tctx.putImageData(id, 0, 0);
    const pad = 18;
    ctx.drawImage(tmp, pad, pad, size - pad * 2, size - pad * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds crisp vector textures for the Front and Back cardstock base plates,
 * including debossed hex pattern + spot-UV gloss typography bump & roughness maps.
 */
export async function createCardBaseMaps(maxAniso = 8) {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts
    }
  }

  // Front face base + bump + roughness
  const fColor = document.createElement('canvas');
  fColor.width = CARD_W;
  fColor.height = CARD_H;
  const fctx = fColor.getContext('2d');

  const fBump = document.createElement('canvas');
  fBump.width = CARD_W;
  fBump.height = CARD_H;
  const fbctx = fBump.getContext('2d');

  const fRough = document.createElement('canvas');
  fRough.width = CARD_W;
  fRough.height = CARD_H;
  const frctx = fRough.getContext('2d');

  drawHexPattern(fctx, fbctx, frctx, CARD_W, CARD_H);

  // Front Typography: THE KRISHNA AMERICAN OIL CO. (with embossed spot-UV relief!)
  const drawFrontTitle = (ctx, fill, shadow) => {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.font = '700 120px "Oswald", "Arial Narrow", "Impact", sans-serif';
    ctx.textBaseline = 'alphabetic';
    const measured = ctx.measureText(CARD_DATA.companyName).width;
    const scaleX = 1894 / Math.max(1, measured);
    ctx.translate(CARD_W * 0.5, 504);
    ctx.scale(scaleX, 1.0);
    ctx.textAlign = 'center';
    if (shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.16)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = 3;
    }
    ctx.fillText(CARD_DATA.companyName, 0, 0);
    ctx.restore();
  };
  drawFrontTitle(fctx, '#BF2119', true);
  drawFrontTitle(fbctx, 'rgb(218,218,218)', false);
  drawFrontTitle(frctx, 'rgb(52,52,52)', false);

  // AUTHORISED DISTRIBUTOR text (3D red divider bars flank this on the mesh)
  const drawSubtitle = (ctx, fill) => {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.font = '700 41px "Oswald", "Arial Narrow", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(CARD_DATA.subtitle, CARD_W * 0.5, 544);
    ctx.restore();
  };
  drawSubtitle(fctx, '#1A1B1E');
  drawSubtitle(fbctx, 'rgb(195,195,195)', false);
  drawSubtitle(frctx, 'rgb(70,70,70)', false);

  // Bottom WWW.KAMCO.CO.IN
  const drawFrontUrl = (ctx, fill) => {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.font = '700 31px "Manrope", "Inter", sans-serif';
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, 'WWW.KAMCO.CO.IN', CARD_W * 0.5, 1120, 22);
    ctx.restore();
  };
  drawFrontUrl(fctx, '#18191B');
  drawFrontUrl(fbctx, 'rgb(190,190,190)');
  drawFrontUrl(frctx, 'rgb(70,70,70)');

  // Back face base + bump + roughness
  const bColor = document.createElement('canvas');
  bColor.width = CARD_W;
  bColor.height = CARD_H;
  const bctx = bColor.getContext('2d');

  const bBump = document.createElement('canvas');
  bBump.width = CARD_W;
  bBump.height = CARD_H;
  const bbctx = bBump.getContext('2d');

  const bRough = document.createElement('canvas');
  bRough.width = CARD_W;
  bRough.height = CARD_H;
  const brctx = bRough.getContext('2d');

  drawHexPattern(bctx, bbctx, brctx, CARD_W, CARD_H);

  // Back Typography (ASHUTOSH SINGH + contacts + labels)
  const drawBackText = (ctx, primary, secondary, blue) => {
    ctx.save();
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    let nx = 1152;
    const ny = 306;
    const nameSegments = [
      { text: 'A', font: '700 84px "Manrope", "Inter", sans-serif', color: primary },
      { text: 'SHUTOSH ', font: '400 82px "Manrope", "Inter", sans-serif', color: secondary },
      { text: 'S', font: '700 84px "Manrope", "Inter", sans-serif', color: primary },
      { text: 'INGH', font: '400 82px "Manrope", "Inter", sans-serif', color: secondary }
    ];
    for (const seg of nameSegments) {
      ctx.font = seg.font;
      ctx.fillStyle = seg.color;
      ctx.fillText(seg.text, nx, ny);
      nx += ctx.measureText(seg.text).width + 1.5;
    }

    ctx.font = 'italic 600 41px "Manrope", "Inter", sans-serif';
    ctx.fillStyle = blue;
    ctx.fillText(CARD_DATA.contact.designationCard, 1154, 384);

    ctx.font = '700 38px "Manrope", "Inter", sans-serif';
    ctx.fillStyle = primary;
    ctx.fillText(CARD_DATA.contact.phones[0].display, 1152, 530);
    ctx.fillText(CARD_DATA.contact.phones[1].display, 1152, 586);

    ctx.font = '600 37px "Manrope", "Inter", sans-serif';
    ctx.fillText(CARD_DATA.contact.emails[0].address, 1152, 670);
    ctx.fillText(CARD_DATA.contact.emails[1].address, 1152, 725);

    ctx.font = '600 36px "Manrope", "Inter", sans-serif';
    ctx.fillText(CARD_DATA.contact.addressLines[0], 1152, 808);
    ctx.fillText(CARD_DATA.contact.addressLines[1], 1152, 861);
    ctx.fillText(CARD_DATA.contact.addressLines[2], 1152, 914);

    ctx.fillStyle = primary;
    ctx.font = '700 32px "Oswald", "Arial Narrow", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SAVE CONTACT', 558, 1002);

    ctx.fillStyle = secondary;
    ctx.font = '600 30px "Manrope", "Inter", sans-serif';
    drawTrackedText(ctx, 'WWW.KAMCO.CO.IN', 580, 1101, 4.5);

    ctx.font = '500 29px "Manrope", "Inter", sans-serif';
    drawTrackedText(ctx, 'DOWNLOAD CATALOGS', 1539, 1104, 3.5);
    ctx.restore();
  };

  drawBackText(bctx, '#151618', '#25272A', '#2F4162');
  drawBackText(bbctx, 'rgb(205,205,205)', 'rgb(190,190,190)', 'rgb(185,185,185)');
  drawBackText(brctx, 'rgb(60,60,60)', 'rgb(75,75,75)', 'rgb(75,75,75)');

  const toTex = (canvas, isSRGB) => {
    const t = new THREE.CanvasTexture(canvas);
    if (isSRGB) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    t.needsUpdate = true;
    return t;
  };

  const [qrSaveTex, qrCatalogTex] = await Promise.all([
    createCrispQRTexture('./assets/qr/save-contact.png', maxAniso),
    createCrispQRTexture('./assets/qr/download-catalogs.png', maxAniso)
  ]);

  return {
    frontColor: toTex(fColor, true),
    frontBump: toTex(fBump, false),
    frontRough: toTex(fRough, false),
    backColor: toTex(bColor, true),
    backBump: toTex(bBump, false),
    backRough: toTex(bRough, false),
    qrSaveTex,
    qrCatalogTex
  };
}

/**
 * Loads the user-provided high-resolution KAMCO logo (./assets/kamco-logo.png)
 * and synthesizes a subtle embossed bump map from its artwork without altering any pixel.
 */
export async function loadSuppliedKamcoLogoTextures(maxAniso = 8) {
  const img = await loadImage('./assets/kamco-logo.png');
  if (!img) return null;

  const w = img.naturalWidth || 1024;
  const h = img.naturalHeight || 967;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cctx = colorCanvas.getContext('2d');
  cctx.drawImage(img, 0, 0, w, h);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d');
  bctx.drawImage(img, 0, 0, w, h);
  const bData = bctx.getImageData(0, 0, w, h);
  for (let i = 0; i < bData.data.length; i += 4) {
    const r = bData.data[i];
    const g = bData.data[i + 1];
    const b = bData.data[i + 2];
    const a = bData.data[i + 3];
    if (a < 20) {
      bData.data[i] = 128;
      bData.data[i + 1] = 128;
      bData.data[i + 2] = 128;
      bData.data[i + 3] = 255;
    } else {
      const isRed = r - g > 35 && r - b > 35;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const heightVal = isRed ? 215 : lum > 220 ? 195 : 155;
      bData.data[i] = heightVal;
      bData.data[i + 1] = heightVal;
      bData.data[i + 2] = heightVal;
      bData.data[i + 3] = 255;
    }
  }
  bctx.putImageData(bData, 0, 0);

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = maxAniso;
  colorTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.anisotropy = maxAniso;
  bumpTex.needsUpdate = true;

  return { colorTex, bumpTex, aspect: w / h };
}
export function createKamcoRingTexture(maxAniso = 8) {
  const s = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  const cx = s * 0.5;
  const cy = s * 0.5;

  // Brushed charcoal-gunmetal outer ring
  const ringGrad = ctx.createRadialGradient(cx, cy, s * 0.30, cx, cy, s * 0.50);
  ringGrad.addColorStop(0, '#3C3A37');
  ringGrad.addColorStop(0.6, '#2D2B29');
  ringGrad.addColorStop(1, '#242220');
  ctx.fillStyle = ringGrad;
  ctx.fillRect(0, 0, s, s);

  const drawArcText = (str, radius, startAngle, step, flipBottom = false) => {
    ctx.save();
    ctx.fillStyle = '#F7F7F5';
    ctx.font = flipBottom
      ? '700 44px "Oswald", "Arial Narrow", sans-serif'
      : '700 50px "Oswald", "Arial Narrow", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = [...str];
    const total = (chars.length - 1) * step;
    chars.forEach((ch, i) => {
      const a = startAngle - total * 0.5 + i * step;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      ctx.rotate(flipBottom ? a - Math.PI / 2 : a + Math.PI / 2);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
    ctx.restore();
  };

  // Top arc: SERVING THE TRADE & INDUSTRY
  drawArcText('SERVING THE TRADE & INDUSTRY', s * 0.405, -Math.PI / 2, 0.145, false);

  // Bottom arc: SINCE 1931 (reading upright)
  ctx.save();
  ctx.fillStyle = '#F7F7F5';
  ctx.font = '700 44px "Oswald", "Arial Narrow", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const bottomStr = 'SINCE 1931';
  const bChars = [...bottomStr];
  const bStep = 0.125;
  const bTotal = (bChars.length - 1) * bStep;
  bChars.forEach((ch, i) => {
    const a = Math.PI / 2 + bTotal * 0.5 - i * bStep;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * (s * 0.405), cy + Math.sin(a) * (s * 0.405));
    ctx.rotate(a - Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  ctx.restore();

  // Left and right 5-point stars on ring
  const drawStar = (sx, sy, outerR, innerR) => {
    ctx.fillStyle = '#F7F7F5';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = sx + Math.cos(ang) * r;
      const y = sy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  };
  drawStar(cx + Math.cos(Math.PI * 0.78) * s * 0.405, cy + Math.sin(Math.PI * 0.78) * s * 0.405, 21, 9);
  drawStar(cx + Math.cos(Math.PI * 0.22) * s * 0.405, cy + Math.sin(Math.PI * 0.22) * s * 0.405, 21, 9);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Texture for the 3D central KAMCO globe dome (red globe + white meridians + KAMCO band).
 */
export function createKamcoGlobeTexture(maxAniso = 8) {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  const cx = s * 0.5;
  const cy = s * 0.5;
  const r = s * 0.48;

  const grad = ctx.createRadialGradient(cx - 40, cy - 50, 20, cx, cy, r);
  grad.addColorStop(0, '#D4342B');
  grad.addColorStop(0.7, '#BE241C');
  grad.addColorStop(1, '#9E1B14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  // Globe latitude/longitude ribs
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 240, 230, 0.85)';
  ctx.lineWidth = 5;
  for (const rx of [0.22, 0.45, 0.70, 0.92]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * rx, r * 0.94, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.restore();

  // Central rounded band for KAMCO wordmark
  ctx.save();
  drawRoundedRect(ctx, cx - 210, cy - 92, 420, 184, 34);
  ctx.fillStyle = '#C1251D';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(255, 240, 230, 0.92)';
  ctx.stroke();

  ctx.fillStyle = '#F7F3EA';
  ctx.font = '700 138px "Oswald", "Impact", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.translate(cx, cy + 5);
  ctx.scale(0.84, 1.0);
  ctx.fillText('KAMCO', 0, 0);
  ctx.restore();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Curved text texture for the 3D SYMBOL OF TRUST ribbon banner.
 */
export function createRibbonTexture(maxAniso = 8) {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#A51E17');
  grad.addColorStop(0.5, '#C72920');
  grad.addColorStop(1, '#A51E17');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 48px "Oswald", "Arial Narrow", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, 'SYMBOL OF TRUST', w * 0.5, h * 0.5, 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createIsoBadgeTexture(maxAniso = 8) {
  const s = 384;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, s, s);
  grad.addColorStop(0, '#CF332A');
  grad.addColorStop(1, '#B4221A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  // Wireframe globe behind ISO
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 4;
  const cx = s * 0.5;
  const cy = s * 0.41;
  const r = 118;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.55, r, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.restore();

  // Bold ISO block
  ctx.fillStyle = '#B8231B';
  ctx.fillRect(28, 108, s - 56, 102);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 112px "Manrope", "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ISO', cx, 162);

  // Horizontal rule + 9001:2015
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(26, 286, s - 52, 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 44px "Oswald", "Arial Narrow", sans-serif';
  ctx.fillText('9001:2015', cx, 336);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function create94BadgeTexture(maxAniso = 8) {
  const s = 384;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');

  // Dark textured heritage square
  ctx.fillStyle = '#383634';
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let y = 0; y < s; y += 6) {
    for (let x = 0; x < s; x += 6) {
      if ((x + y) % 12 === 0) ctx.fillRect(x, y, 3, 3);
    }
  }

  const cx = s * 0.5;
  const cy = s * 0.5;

  // Gold scalloped seal
  ctx.save();
  ctx.fillStyle = '#D6AD49';
  ctx.beginPath();
  const lobes = 24;
  for (let i = 0; i <= lobes * 4; i++) {
    const a = (i / (lobes * 4)) * Math.PI * 2;
    const rr = 128 + Math.sin(a * lobes) * 8;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 110, 0, Math.PI * 2);
  ctx.fillStyle = '#AE2820';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#E8CA7A';
  ctx.stroke();

  ctx.fillStyle = '#FBF5E3';
  ctx.font = '700 84px "Manrope", "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('94', cx, cy - 22);

  // Ribbon band across seal
  drawRoundedRect(ctx, 40, cy + 12, s - 80, 52, 8);
  ctx.fillStyle = '#C0271E';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#E6C36B';
  ctx.stroke();

  ctx.fillStyle = '#FFF9EA';
  ctx.font = '700 32px "Oswald", "Arial Narrow", sans-serif';
  drawTrackedText(ctx, 'KAMCO', cx, cy + 39, 10);

  ctx.fillStyle = '#F5DF9E';
  ctx.font = '600 18px "Manrope", sans-serif';
  ctx.fillText('SINCE 1931', cx, cy + 84);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Vector-crisp brand plaque specifications matching the exact 4x8 layout,
 * brand colors, emblems, and typography from the reference card.
 */
const BRAND_STYLES = {
  deerfos: { bg: '#2C7B33', fg: '#FFFFFF', title: 'DEERFOS', badge: 'circle-top' },
  totem: { bg: '#C69119', fg: '#FFFFFF', title: 'TOTEM', badge: 'wing' },
  tvs: { bg: '#272974', fg: '#FFFFFF', title: 'TVS', sub: 'TOOLS', badge: 'oval' },
  makita: { bg: '#C52923', fg: '#FFFFFF', title: 'Makita', italic: true },
  fag: { bg: '#EBECEB', fg: '#C22620', title: 'FAG', sub: 'SCHAEFFLER', subColor: '#1E6E3B' },
  bpt: { bg: '#DFAD22', fg: '#1D1E20', title: 'BPT', sub: 'BIRLA PRECISION', badge: 'diamond' },
  greenleaf: { bg: '#22592B', fg: '#FFFFFF', title: 'Greenleaf', badge: 'leaf' },
  hurco: { bg: '#1D74BD', fg: '#112545', title: 'HURCO', badge: 'square' },

  vargus: { bg: '#A5A8AA', fg: '#B9241E', title: 'vargus', badge: 'wave' },
  seco: { bg: '#222426', fg: '#FFFFFF', title: 'Seco', badge: 'seco' },
  insize: { bg: '#2D8A38', fg: '#FFFFFF', title: 'INSIZE', italic: true, badge: 'arrows' },
  orient: { bg: '#7FB72A', fg: '#1D2218', title: 'ORIENT', badge: 'q' },
  addison: { bg: '#1C2268', fg: '#FFFFFF', title: 'ADDISON', badge: 'oval-outline' },
  'dewalt-stanley': { bg: '#E3B41B', fg: '#1A1A1A', title: 'DEWALT', sub: 'STANLEY', badge: 'split' },
  stihl: { bg: '#D66E1D', fg: '#FFFFFF', title: 'STIHL', italic: true },
  bosch: { bg: '#CA2D22', fg: '#FFFFFF', title: 'BOSCH', sub: 'POWER TOOLS', badge: 'bosch' },

  tg: { bg: '#C8221D', fg: '#FFFFFF', title: 'YG', badge: 'stripes' },
  'sunner-india': { bg: '#95B526', fg: '#FFFFFF', title: 'SUNNER INDIA', italic: true },
  continental: { bg: '#BE7A1F', fg: '#FFFFFF', title: 'Continental', sub: 'V-BELTS' },
  pidilite: { bg: '#9CC0DC', fg: '#1E468A', title: 'Pidilite', badge: 'sun' },
  'dh-secheron': { bg: '#AE221E', fg: '#FFFFFF', title: 'D&H', sub: 'secheron' },
  cumi: { bg: '#1E4C9C', fg: '#FFFFFF', title: 'CUMI', badge: 'oval-outline' },
  rolon: { bg: '#C42B22', fg: '#FFFFFF', title: 'ROLON', badge: 'pill' },
  meba: { bg: '#D67C1E', fg: '#FFFFFF', title: 'MEBA', italic: true },

  apl: { bg: '#1A3C8B', fg: '#FFFFFF', title: 'APL' },
  raaj: { bg: '#1B499B', fg: '#FFFFFF', title: 'RAAJ', badge: 'oval-outline' },
  molygraph: { bg: '#BE671C', fg: '#FFFFFF', title: 'MOLYGRAPH', sub: 'LUBRICANTS', italic: true },
  milwaukee: { bg: '#B9201C', fg: '#FFFFFF', title: 'Milwaukee', sub: 'Nothing but HEAVY DUTY', italic: true, badge: 'bolt' },
  hilti: { bg: '#9F1E1A', fg: '#FFFFFF', title: 'HILTI' },
  katashi: { bg: '#BE251E', fg: '#FFFFFF', title: 'KATASHI', badge: 'box' },
  bds: { bg: '#2C87C8', fg: '#13161B', title: 'BDS', sub: 'MASCHINEN' },
  veedol: { bg: '#AC231E', fg: '#FFFFFF', title: 'Veedol', badge: 'box' }
};

export async function createBrandPlaqueTexture(brand, maxAniso = 8) {
  const w = 440;
  const h = 220;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // If user dropped a custom high-res file into ./assets/brands-custom/<slug>.png, use it with contain fit
  const customImg = brand.customSrc ? await loadImage(brand.customSrc) : null;
  if (customImg && customImg.naturalWidth > 0) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    const scale = Math.min(w / customImg.naturalWidth, h / customImg.naturalHeight);
    const dw = customImg.naturalWidth * scale;
    const dh = customImg.naturalHeight * scale;
    ctx.drawImage(customImg, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
  } else {
    const st = BRAND_STYLES[brand.slug] || { bg: '#2A2C30', fg: '#FFFFFF', title: brand.name };

    // Satin plaque gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, st.bg);
    bgGrad.addColorStop(1, st.bg);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle top sheen
    const sheen = ctx.createLinearGradient(0, 0, 0, h);
    sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.10)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = st.fg;
    ctx.strokeStyle = st.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (st.badge === 'split') {
      // DEWALT / STANLEY dual tile
      ctx.fillStyle = '#181818';
      ctx.fillRect(46, 26, w - 92, 80);
      ctx.fillStyle = '#EAB81B';
      ctx.font = '900 62px "Oswald", "Impact", sans-serif';
      ctx.fillText('DEWALT', w * 0.5, 68);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 54px "Manrope", "Inter", sans-serif';
      ctx.fillText('STANLEY', w * 0.5, 160);
    } else if (st.badge === 'bosch') {
      // Bosch armature circle + BOSCH POWER TOOLS
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(82, 102, 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(62, 86, 40, 32);
      ctx.fillStyle = st.bg;
      ctx.fillRect(72, 92, 20, 20);
      ctx.fillStyle = st.fg;
      ctx.textAlign = 'left';
      ctx.font = '800 64px "Manrope", "Inter", sans-serif';
      ctx.fillText('BOSCH', 142, 92);
      ctx.font = '700 22px "Manrope", "Inter", sans-serif';
      ctx.fillText('POWER TOOLS', 146, 146);
    } else if (st.badge === 'bolt') {
      // Milwaukee + lightning bolt
      ctx.font = 'italic 800 76px "Manrope", "Inter", sans-serif';
      ctx.fillText(st.title, w * 0.5, 76);
      ctx.beginPath();
      ctx.moveTo(64, 152);
      ctx.lineTo(226, 118);
      ctx.lineTo(212, 138);
      ctx.lineTo(382, 108);
      ctx.lineTo(202, 156);
      ctx.lineTo(214, 138);
      ctx.closePath();
      ctx.fill();
      ctx.font = '700 22px "Manrope", "Inter", sans-serif';
      ctx.fillText(st.sub, w * 0.5, 186);
    } else if (st.badge === 'box') {
      drawRoundedRect(ctx, 34, 34, w - 68, h - 68, 18);
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.font = '800 68px "Manrope", "Inter", sans-serif';
      ctx.fillText(st.title, w * 0.5, h * 0.52);
    } else if (st.badge === 'oval-outline') {
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.5, 148, 66, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '800 58px "Manrope", "Inter", sans-serif';
      ctx.fillText(st.title, w * 0.5, h * 0.52);
    } else if (st.badge === 'seco') {
      ctx.fillStyle = '#F2A91B';
      ctx.beginPath();
      ctx.arc(92, h * 0.5, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 68px "Manrope", "Inter", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Seco', 148, h * 0.52);
    } else if (st.badge === 'leaf') {
      ctx.beginPath();
      ctx.arc(w * 0.5, 72, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = st.bg;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - 10, 96);
      ctx.quadraticCurveTo(w * 0.5 - 2, 64, w * 0.5 + 16, 48);
      ctx.quadraticCurveTo(w * 0.5 + 12, 82, w * 0.5 - 10, 96);
      ctx.fill();
      ctx.fillStyle = st.fg;
      ctx.font = '700 58px "Manrope", "Inter", sans-serif';
      ctx.fillText('Greenleaf', w * 0.5, 162);
    } else if (st.badge === 'sun') {
      ctx.fillStyle = '#EAB81C';
      ctx.beginPath();
      ctx.arc(w * 0.5, 62, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1E468A';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, 114, 108, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '800 58px "Manrope", "Inter", sans-serif';
      ctx.fillText('Pidilite', w * 0.5, 166);
    } else if (st.badge === 'arrows') {
      ctx.font = 'italic 900 72px "Oswald", "Arial Narrow", sans-serif';
      ctx.fillText('INSIZE', w * 0.5, h * 0.52);
      // Left & right arrows
      ctx.beginPath();
      ctx.moveTo(22, h * 0.5);
      ctx.lineTo(54, h * 0.5 - 24);
      ctx.lineTo(54, h * 0.5 + 24);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w - 22, h * 0.5);
      ctx.lineTo(w - 54, h * 0.5 - 24);
      ctx.lineTo(w - 54, h * 0.5 + 24);
      ctx.closePath();
      ctx.fill();
    } else if (st.badge === 'circle-top') {
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(w * 0.5, 68, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w * 0.5, 68, 16, 0.3, Math.PI * 1.7);
      ctx.stroke();
      ctx.font = '800 54px "Manrope", "Inter", sans-serif';
      ctx.fillText(st.title, w * 0.5, 162);
    } else if (st.sub) {
      ctx.font = `${st.italic ? 'italic ' : ''}800 ${st.title.length > 7 ? 56 : 74}px "Oswald", "Manrope", sans-serif`;
      ctx.fillText(st.title, w * 0.5, 86);
      ctx.fillStyle = st.subColor || st.fg;
      ctx.font = `700 ${st.sub.length > 12 ? 26 : 36}px "Manrope", "Inter", sans-serif`;
      ctx.fillText(st.sub, w * 0.5, 162);
    } else {
      const fontSize = st.title.length > 9 ? 46 : st.title.length > 6 ? 64 : 84;
      ctx.font = `${st.italic ? 'italic ' : ''}800 ${fontSize}px "Manrope", "Oswald", sans-serif`;
      ctx.fillText(st.title, w * 0.5, h * 0.52);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}
