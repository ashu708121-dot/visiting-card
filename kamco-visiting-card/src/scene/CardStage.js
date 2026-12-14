import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import htm from 'htm';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CSS3DObject, CSS3DRenderer } from 'three/addons/renderers/CSS3DRenderer.js';
import { CardFrontFace } from '../components/CardFrontFace.js';
import { CardBackFace } from '../components/CardBackFace.js';
import { createTriangleAssemblyIntro } from './TriangleAssemblyIntro.js';

const html = htm.bind(React.createElement);

// 1 Three.js unit = 1 CSS pixel so CSS3D faces render at native 1:1 sharpness
const CARD_W = 1050;
const CARD_H = 600;
const CARD_T = 14;
const CORNER_R = 22;
const FACE_Z = CARD_T * 0.5 + 2.6;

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

function createSoftShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(256, 128, 14, 256, 128, 215);
  grad.addColorStop(0, 'rgba(18, 20, 24, 0.22)');
  grad.addColorStop(0.4, 'rgba(22, 24, 28, 0.10)');
  grad.addColorStop(0.75, 'rgba(26, 28, 32, 0.025)');
  grad.addColorStop(1, 'rgba(26, 28, 32, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function CardStage({
  isFlipped,
  onToggleFlip,
  onActivateContact,
  onActivateWebsite,
  onReady,
  onRevealUI,
  onIntroComplete,
  reducedMotion
}) {
  const containerRef = useRef(null);
  const [stageReady, setStageReady] = useState(false);
  const onRevealUIRef = useRef(onRevealUI);
  onRevealUIRef.current = onRevealUI;
  const onIntroCompleteRef = useRef(onIntroComplete);
  onIntroCompleteRef.current = onIntroComplete;

  // Detached DOM host nodes mounted into CSS3DObject for Front & Back faces
  const { frontHost, backHost } = useMemo(() => {
    const f = document.createElement('div');
    f.className = 'css3d-face-host';
    const b = document.createElement('div');
    b.className = 'css3d-face-host';
    return { frontHost: f, backHost: b };
  }, []);

  const flipStateRef = useRef({
    targetFlipped: isFlipped,
    startAngle: isFlipped ? Math.PI : 0,
    currentAngle: isFlipped ? Math.PI : 0,
    targetAngle: isFlipped ? Math.PI : 0,
    animating: false,
    startTime: 0
  });
  const onToggleFlipRef = useRef(onToggleFlip);
  onToggleFlipRef.current = onToggleFlip;

  // Trigger 800ms smooth physical flip whenever isFlipped prop changes
  useEffect(() => {
    const fs = flipStateRef.current;
    if (fs.targetFlipped === isFlipped) return;
    fs.targetFlipped = isFlipped;
    fs.startAngle = fs.currentAngle;
    fs.targetAngle = isFlipped ? Math.PI : 0;
    if (reducedMotion) {
      fs.currentAngle = fs.targetAngle;
      fs.animating = false;
    } else {
      fs.startTime = performance.now();
      fs.animating = true;
    }
  }, [isFlipped, reducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let animFrameId = 0;

    // 1. WebGL Renderer (physical 3D card body, beveled thickness, studio shadows)
    const webglRenderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    webglRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    webglRenderer.outputColorSpace = THREE.SRGBColorSpace;
    webglRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    webglRenderer.toneMappingExposure = 0.98;
    webglRenderer.shadowMap.enabled = true;
    webglRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    webglRenderer.domElement.className = 'stage-webgl-layer';
    container.appendChild(webglRenderer.domElement);

    // 2. Synchronized CSS3D Renderer (crisp HTML/CSS/SVG/PNG Front & Back faces)
    const cssRenderer = new CSS3DRenderer();
    cssRenderer.domElement.className = 'stage-css3d-layer';
    container.appendChild(cssRenderer.domElement);

    const scene = new THREE.Scene();

    // Softbox studio environment reflections for beveled card edges
    const pmrem = new THREE.PMREMGenerator(webglRenderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(32, 1, 20, 12000);

    // Three-point studio softbox lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe8e7e4, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffdf9, 1.18);
    keyLight.position.set(-900, 1450, 1150);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 200;
    keyLight.shadow.camera.far = 4200;
    keyLight.shadow.camera.left = -900;
    keyLight.shadow.camera.right = 900;
    keyLight.shadow.camera.top = 700;
    keyLight.shadow.camera.bottom = -700;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf2f5fa, 0.52);
    fillLight.position.set(1250, 520, 950);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.95);
    rimLight.position.set(850, 900, -1100);
    scene.add(rimLight);

    // Seamless transparent shadow-receiving studio floor + soft AO contact shadow
    const pedestalY = -375;
    const pedestalGeo = new THREE.PlaneGeometry(4600, 3200);
    const pedestalMat = new THREE.ShadowMaterial({
      color: 0x16181c,
      opacity: 0.095
    });
    const pedestalMesh = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestalMesh.rotation.x = -Math.PI / 2;
    pedestalMesh.position.y = pedestalY;
    pedestalMesh.receiveShadow = true;
    scene.add(pedestalMesh);

    const shadowTex = createSoftShadowTexture();
    const contactShadowGeo = new THREE.PlaneGeometry(1720, 800);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = pedestalY + 1;
    scene.add(contactShadow);

    // Physical 3D Extruded Card Body (laminated cardstock chassis + beveled edges)
    const cardRoot = new THREE.Group();
    scene.add(cardRoot);

    const coreShape = makeRoundedRectShape(CARD_W - 4, CARD_H - 4, CORNER_R);
    const coreGeo = new THREE.ExtrudeGeometry(coreShape, {
      depth: CARD_T,
      bevelEnabled: true,
      bevelThickness: 2.2,
      bevelSize: 2.2,
      bevelSegments: 4,
      curveSegments: 24
    });
    coreGeo.translate(0, 0, -CARD_T * 0.5);

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xe3e3e0,
      roughness: 0.45,
      metalness: 0.08,
      clearcoat: 0.18,
      clearcoatRoughness: 0.38,
      envMapIntensity: 0.65,
      transparent: !reducedMotion,
      opacity: reducedMotion ? 1 : 0
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.castShadow = !reducedMotion ? false : true;
    coreMesh.receiveShadow = false;
    cardRoot.add(coreMesh);

    // Subtle dark satin cardstock center ply around the perimeter edge for realistic thickness cue
    const plyShape = makeRoundedRectShape(CARD_W - 0.5, CARD_H - 0.5, CORNER_R + 1);
    const plyGeo = new THREE.ExtrudeGeometry(plyShape, {
      depth: 3.4,
      bevelEnabled: false,
      curveSegments: 24
    });
    plyGeo.translate(0, 0, -1.7);
    const plyMat = new THREE.MeshPhysicalMaterial({
      color: 0xbfc0c3,
      roughness: 0.5,
      metalness: 0.15,
      transparent: !reducedMotion,
      opacity: reducedMotion ? 1 : 0
    });
    const plyMesh = new THREE.Mesh(plyGeo, plyMat);
    cardRoot.add(plyMesh);

    // Three.js Triangle Particle Assembly Intro (0..1.7s)
    const particleIntro = reducedMotion
      ? null
      : createTriangleAssemblyIntro(CARD_W, CARD_H, FACE_Z);
    if (particleIntro) {
      cardRoot.add(particleIntro.mesh);
    }

    // Attach Front & Back HTML/CSS/SVG CSS3DObjects to the same 3D cardGroup
    const frontCSSObj = new CSS3DObject(frontHost);
    frontCSSObj.position.set(0, 0, FACE_Z);
    if (!reducedMotion) {
      frontHost.style.opacity = '0';
    }
    cardRoot.add(frontCSSObj);

    const backCSSObj = new CSS3DObject(backHost);
    backCSSObj.position.set(0, 0, -FACE_Z);
    backCSSObj.rotation.y = Math.PI;
    cardRoot.add(backCSSObj);

    const updateSize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      webglRenderer.setSize(w, h, false);
      cssRenderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const vFovRad = (camera.fov * Math.PI) / 180;
      const tanHalfFov = Math.tan(vFovRad * 0.5);
      const isNarrow = w < 768;
      const targetScreenFillX = isNarrow ? 0.91 : 0.56;
      const distForWidth =
        CARD_W / (2 * tanHalfFov * camera.aspect * targetScreenFillX);
      const distForHeight =
        CARD_H / (2 * tanHalfFov * (isNarrow ? 0.56 : 0.62));
      camera.position.set(0, 12, Math.max(distForWidth, distForHeight, 1320));
      camera.lookAt(0, -12, 0);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    // Pointer parallax + drag-to-inspect 3D tilt + click/swipe-to-flip
    const pointer = {
      targetX: 0,
      targetY: 0,
      smoothX: 0,
      smoothY: 0,
      dragRotX: 0,
      dragRotY: 0,
      smoothDragX: 0,
      smoothDragY: 0,
      downX: 0,
      downY: 0,
      downTime: 0,
      isDown: false
    };

    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointer.targetX = Math.max(-1, Math.min(1, nx));
      pointer.targetY = Math.max(-1, Math.min(1, ny));

      if (pointer.isDown && !reducedMotion) {
        const dx = (e.clientX - pointer.downX) / Math.max(160, rect.width * 0.35);
        const dy = (e.clientY - pointer.downY) / Math.max(160, rect.height * 0.35);
        pointer.dragRotY = Math.max(-0.82, Math.min(0.82, dx * 0.78));
        pointer.dragRotX = Math.max(-0.48, Math.min(0.48, dy * 0.45));
      }
    };

    const handlePointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const handlePointerDown = (e) => {
      pointer.isDown = true;
      pointer.downX = e.clientX;
      pointer.downY = e.clientY;
      pointer.downTime = performance.now();
    };

    const handlePointerUp = (e) => {
      if (!pointer.isDown) return;
      pointer.isDown = false;
      pointer.dragRotX = 0;
      pointer.dragRotY = 0;

      const dx = e.clientX - pointer.downX;
      const dy = e.clientY - pointer.downY;
      const dist = Math.hypot(dx, dy);
      const elapsed = performance.now() - pointer.downTime;

      // Quick swipe on touch/trackpad triggers flip
      if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.5 && elapsed < 360) {
        onToggleFlipRef.current();
        return;
      }

      // Clean click on card body (not intercepted by interactive links/buttons) flips it
      if (dist < 10 && elapsed < 360) {
        const target = e.target;
        const clickedCardOrStage =
          container.contains(target) &&
          !target.closest('button, a, .kamco-emblem-interactive, .brand-tile');
        if (clickedCardOrStage) {
          onToggleFlipRef.current();
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);

    const introStartTime = performance.now();
    let introActive = !reducedMotion;
    let uiTriggered = reducedMotion;

    // Wait briefly for fonts + images so stage marks ready
    Promise.resolve(document.fonts ? document.fonts.ready : undefined).finally(() => {
      if (disposed) return;
      setStageReady(true);
      if (onReady) onReady();
    });

    const faceNormal = new THREE.Vector3();
    const viewDir = new THREE.Vector3();

    const animate = (now) => {
      if (disposed) return;
      animFrameId = requestAnimationFrame(animate);

      const introElapsed = now - introStartTime;
      let cardMaterialize = 1;
      let introForwardZ = 0;

      if (introActive && particleIntro) {
        particleIntro.update(introElapsed);

        // Stage 3 (1000ms..1620ms): real 3D card emerges seamlessly out of assembled triangles
        if (introElapsed < 1000) {
          cardMaterialize = 0;
          introForwardZ = -32;
        } else if (introElapsed < 1620) {
          const p = (introElapsed - 1000) / 620;
          cardMaterialize = easeOutQuart(p);
          introForwardZ = (1 - cardMaterialize) * -32;
          coreMesh.castShadow = cardMaterialize > 0.25;
        } else {
          cardMaterialize = 1;
          introForwardZ = 0;
          introActive = false;
          coreMesh.castShadow = true;
          coreMat.transparent = false;
          coreMat.opacity = 1;
          coreMat.needsUpdate = true;
          plyMat.transparent = false;
          plyMat.opacity = 1;
          plyMat.needsUpdate = true;
          frontHost.style.opacity = '1';
          cardRoot.remove(particleIntro.mesh);
          particleIntro.dispose();
          if (onIntroCompleteRef.current) onIntroCompleteRef.current();
        }

        if (introActive) {
          coreMat.opacity = cardMaterialize;
          plyMat.opacity = cardMaterialize;
          frontHost.style.opacity = cardMaterialize.toFixed(3);
        }

        if (!uiTriggered && introElapsed >= 1150) {
          uiTriggered = true;
          if (onRevealUIRef.current) onRevealUIRef.current();
        }
      }

      const fs = flipStateRef.current;
      let flipArc = 0;
      if (fs.animating) {
        const elapsed = now - fs.startTime;
        const p = Math.min(1, elapsed / 800);
        const eased = easeInOutCubic(p);
        fs.currentAngle = fs.startAngle + (fs.targetAngle - fs.startAngle) * eased;
        flipArc = Math.sin(Math.PI * p);
        if (p >= 1) {
          fs.currentAngle = fs.targetAngle;
          fs.animating = false;
        }
      }

      const isMobile = (container.clientWidth || window.innerWidth) < 768;
      const maxRotX = isMobile ? (2.4 * Math.PI) / 180 : (5.0 * Math.PI) / 180;
      const maxRotY = isMobile ? (3.4 * Math.PI) / 180 : (7.0 * Math.PI) / 180;

      const damp = reducedMotion ? 1 : 0.08;
      pointer.smoothX += (pointer.targetX - pointer.smoothX) * damp;
      pointer.smoothY += (pointer.targetY - pointer.smoothY) * damp;
      pointer.smoothDragX += (pointer.dragRotX - pointer.smoothDragX) * 0.14;
      pointer.smoothDragY += (pointer.dragRotY - pointer.smoothDragY) * 0.14;

      // Subtle vertical float (~4px equivalent, 5.2s smooth sine)
      const floatY = reducedMotion
        ? 0
        : Math.sin((now * Math.PI * 2) / 5200) * 6.5;

      cardRoot.scale.setScalar(1);
      cardRoot.position.set(
        0,
        floatY + flipArc * 10,
        introForwardZ + flipArc * 46
      );

      // Almost front-facing hero pose with subtle 3D edge visibility
      const baseTiltY = -0.095;
      const baseTiltX = 0.04;

      cardRoot.rotation.order = 'YXZ';
      cardRoot.rotation.y =
        fs.currentAngle +
        baseTiltY +
        pointer.smoothDragY +
        (reducedMotion ? 0 : pointer.smoothX * maxRotY);
      cardRoot.rotation.x =
        baseTiltX +
        pointer.smoothDragX +
        (reducedMotion ? 0 : -pointer.smoothY * maxRotX) +
        flipArc * 0.055;
      cardRoot.rotation.z = flipArc * -0.024;

      const flatFactor = Math.max(0.28, Math.abs(Math.cos(cardRoot.rotation.y)));
      contactShadow.scale.set(
        flatFactor * (1.0 - floatY * 0.0028),
        1.0 + Math.abs(Math.sin(cardRoot.rotation.y)) * 0.28,
        1
      );
      contactShadowMat.opacity = (0.62 - floatY * 0.004) * cardMaterialize;

      cardRoot.updateMatrixWorld(true);

      // Toggle front/back CSS3D face visibility cleanly across 90deg edge-on flip
      faceNormal.set(0, 0, 1).applyQuaternion(cardRoot.quaternion).normalize();
      viewDir.copy(camera.position).sub(cardRoot.position).normalize();
      const frontDot = faceNormal.dot(viewDir);

      frontCSSObj.visible = frontDot > 0.03;
      backCSSObj.visible = frontDot < -0.03;
      frontHost.style.pointerEvents = frontDot > 0.2 ? 'auto' : 'none';
      backHost.style.pointerEvents = frontDot < -0.2 ? 'auto' : 'none';

      // Update dynamic angle-reactive satin softbox sheen on the active HTML face
      const sheenX = 50 + Math.sin(cardRoot.rotation.y) * 35;
      const sheenY = 36 - Math.sin(cardRoot.rotation.x) * 30;
      frontHost.style.setProperty('--sheen-x', `${sheenX.toFixed(1)}%`);
      frontHost.style.setProperty('--sheen-y', `${sheenY.toFixed(1)}%`);
      backHost.style.setProperty('--sheen-x', `${(100 - sheenX).toFixed(1)}%`);
      backHost.style.setProperty('--sheen-y', `${sheenY.toFixed(1)}%`);

      webglRenderer.render(scene, camera);
      cssRenderer.render(scene, camera);
    };

    animFrameId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(animFrameId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);

      if (particleIntro) {
        particleIntro.dispose();
      }
      coreGeo.dispose();
      coreMat.dispose();
      plyGeo.dispose();
      plyMat.dispose();
      pedestalGeo.dispose();
      pedestalMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      pmrem.dispose();
      webglRenderer.dispose();

      if (webglRenderer.domElement.parentNode) {
        webglRenderer.domElement.parentNode.removeChild(webglRenderer.domElement);
      }
      if (cssRenderer.domElement.parentNode) {
        cssRenderer.domElement.parentNode.removeChild(cssRenderer.domElement);
      }
    };
  }, [frontHost, backHost, onReady, reducedMotion]);

  return html`
    <div
      ref=${containerRef}
      className=${`card-canvas-container ${stageReady ? 'is-ready' : ''}`}
      aria-label="Interactive 3D KAMCO Visiting Card"
    >
      ${createPortal(
        html`<${CardFrontFace} onActivateWebsite=${onActivateWebsite} />`,
        frontHost
      )}
      ${createPortal(
        html`<${CardBackFace} onActivateContact=${onActivateContact} />`,
        backHost
      )}
    </div>
  `;
}
