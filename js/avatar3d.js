import * as THREE from "three";
import { clamp, safeName } from "./customization.js";

function makeBuzzHairTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#888888";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 90 + Math.floor(Math.random() * 110);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 1.5, 2.2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeFabricBumpTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#a0a0a0";
  ctx.lineWidth = 1;
  for (let y = 0; y < 128; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(128, y + 0.5);
    ctx.stroke();
  }
  ctx.strokeStyle = "#686868";
  for (let x = 0; x < 128; x += 4) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, 128);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.colorSpace = THREE.NoColorSpace;
  return texture;
}

function drawFaceTexture(ctx, state, reaction, pokeSide, blinkAmt) {
  const W = 512;
  const H = 512;
  ctx.clearRect(0, 0, W, H);

  // Base skin fill with restrained painted volume: soft forehead light and
  // gentle perimeter shading help the UV face sit on the 3D head naturally.
  ctx.fillStyle = state.skin;
  ctx.fillRect(0, 0, W, H);
  const skinVolume = ctx.createRadialGradient(244, 174, 24, 256, 258, 282);
  skinVolume.addColorStop(0, "rgba(255,255,255,0.15)");
  skinVolume.addColorStop(0.56, "rgba(255,255,255,0.025)");
  skinVolume.addColorStop(1, "rgba(83,48,36,0.12)");
  ctx.fillStyle = skinVolume;
  ctx.fillRect(0, 0, W, H);

  // With headMesh.rotation.y = -Math.PI/2, u=0.5 (x=256), v=0.5 (y=256) faces +Z front!
  const cx = 256;
  const cy = 264;

  // 1. Soft airbrushed cheek blush (accentuated on poke side or joy/cheer)
  const blushBoost = reaction === "joy" || reaction === "cheer" ? 0.85 : reaction === "surprised" ? 0.88 : 0;
  const baseBlush = state.blush === "off" ? 0 : state.blush === "rosy" ? 0.68 : 0.4;
  const blushAlpha = Math.max(baseBlush, blushBoost);
  if (blushAlpha > 0.01) {
    const brBase = state.blush === "rosy" ? 34 : 28;
    [
      [cx - 64, "left"],
      [cx + 64, "right"]
    ].forEach(([bx, side]) => {
      const isPokedCheek = reaction === "surprised" && pokeSide === side;
      const br = isPokedCheek ? brBase + 8 : brBase;
      const alpha = isPokedCheek ? Math.min(0.95, blushAlpha + 0.1) : blushAlpha;
      const grad = ctx.createRadialGradient(bx, cy + 34, 2, bx, cy + 34, br);
      grad.addColorStop(0, `rgba(255, 112, 138, ${alpha})`);
      grad.addColorStop(0.65, `rgba(255, 136, 158, ${alpha * 0.45})`);
      grad.addColorStop(1, "rgba(255, 136, 158, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(bx, cy + 34, br, br * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // 2. Freckles & Raycasted UV Moles
  if (state.freckles === "on") {
    ctx.fillStyle = "rgba(150, 88, 64, 0.58)";
    [
      [cx - 72, cy + 32], [cx - 62, cy + 38], [cx - 54, cy + 30],
      [cx + 54, cy + 30], [cx + 62, cy + 38], [cx + 72, cy + 32]
    ].forEach(([fx, fy]) => {
      ctx.beginPath();
      ctx.arc(fx, fy, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (state.freckles === "mole" && Array.isArray(state.moles)) {
    state.moles.forEach((m) => {
      const mx = clamp(m.u, 0, 1) * W;
      const my = (1 - clamp(m.v, 0, 1)) * H;
      ctx.fillStyle = m.color || "#523226";
      ctx.beginPath();
      ctx.arc(mx, my, clamp(m.size ?? 4, 2, 8), 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // 3. Eye Coordinates
  const gap = 34 + ((clamp(state.eyeGap, 70, 135) - 70) / 65) * 24;
  const eyeScale = clamp(state.eyeSize, 75, 130) / 100;
  const lx = cx - gap;
  const rx = cx + gap;
  const ey = cy - 4;

  // 4. Eyebrows
  ctx.strokeStyle = "#5c3f32";
  ctx.lineCap = "round";
  ctx.lineWidth = state.brows === "thick" ? 7.5 : 5;
  const browY = ey - 32 * eyeScale;
  [
    [lx, state.expression === "cool" ? 0.12 : 0],
    [rx, state.expression === "cool" ? -0.15 : 0]
  ].forEach(([bx, rot]) => {
    ctx.save();
    ctx.translate(bx, browY);
    ctx.rotate(rot);
    ctx.beginPath();
    if (state.brows === "arched") {
      ctx.moveTo(-14, 3);
      ctx.quadraticCurveTo(0, -6, 14, 3);
    } else {
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
    }
    ctx.stroke();
    ctx.restore();
  });

  // 5. Eyes (Normal, Happy, Wink, Blink)
  const drawSingleEye = (ex, isWinkClosed, isWide) => {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.scale(eyeScale, eyeScale);

    if (reaction === "joy" || reaction === "cheer" || state.eyes === "smile" || blinkAmt > 0.65) {
      ctx.strokeStyle = "#453028";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      if (blinkAmt > 0.65 && reaction === "idle" && state.eyes !== "smile") {
        ctx.moveTo(-13, 2);
        ctx.quadraticCurveTo(0, 8, 13, 2);
      } else {
        ctx.moveTo(-13, 4);
        ctx.quadraticCurveTo(0, -10, 13, 4);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (isWinkClosed) {
      ctx.strokeStyle = "#453028";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      if (ex < cx) {
        ctx.moveTo(-12, -7);
        ctx.lineTo(10, 1);
        ctx.lineTo(-12, 9);
      } else {
        ctx.moveTo(12, -7);
        ctx.lineTo(-10, 1);
        ctx.lineTo(12, 9);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    const rxE = isWide ? 15.5 : state.eyes === "round" ? 15 : 13.2;
    const ryE = isWide ? 18.5 : state.eyes === "round" ? 18 : state.eyes === "narrow" ? 12 : 16;

    // Iris with a darker limbal ring and a soft radial color transition.
    const irisGradient = ctx.createRadialGradient(-3.5, -5.5, 1.5, 0, 0, ryE * 1.12);
    irisGradient.addColorStop(0, state.iris);
    irisGradient.addColorStop(0.62, state.iris);
    irisGradient.addColorStop(1, "#241b19");
    ctx.fillStyle = irisGradient;
    ctx.beginPath();
    ctx.ellipse(0, 0, rxE, ryE, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(35,24,21,0.62)";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Pupil
    ctx.fillStyle = "#1f1512";
    ctx.beginPath();
    ctx.ellipse(0, 1, rxE * 0.56, ryE * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Upper lash rim
    ctx.strokeStyle = "#33221c";
    ctx.lineWidth = 4.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-rxE - 1, -2);
    ctx.quadraticCurveTo(0, -ryE - 3, rxE + 1, -2);
    ctx.stroke();

    // Subtle lower-lid warmth gives the eye a little depth without heavy makeup.
    ctx.strokeStyle = "rgba(108,68,57,0.34)";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-rxE * 0.72, ryE * 0.48);
    ctx.quadraticCurveTo(0, ryE * 1.02, rxE * 0.72, ryE * 0.48);
    ctx.stroke();

    // Crisp catchlights
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-4.5, -5.5, 4.4, 0, Math.PI * 2);
    ctx.fill();
    if (state.eyes === "round" || isWide) {
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.beginPath();
      ctx.arc(4.5, 5.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  const winkLeft = reaction === "surprised" && pokeSide === "left";
  const winkRight = reaction === "surprised" && pokeSide !== "left";
  drawSingleEye(lx, winkLeft, winkRight);
  drawSingleEye(rx, winkRight, winkLeft);

  // 6. Mouth
  const my = cy + 52;
  ctx.save();
  ctx.translate(cx, my);
  if (reaction === "surprised") {
    ctx.fillStyle = "#ea938f";
    ctx.strokeStyle = "#874e46";
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.ellipse(0, 3, 8, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (reaction === "cheer") {
    ctx.fillStyle = "#ee8c8c";
    ctx.strokeStyle = "#874e46";
    ctx.lineWidth = 3.8;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.quadraticCurveTo(0, 20, 18, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (reaction === "joy") {
    ctx.strokeStyle = "#924a4f";
    ctx.lineWidth = 4.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.quadraticCurveTo(0, 16, 18, -2);
    ctx.stroke();
  } else {
    const mw = state.mouth === "wide" ? 21 : state.expression === "cool" ? 14 : 16;
    const depth = state.expression === "smile" ? 13 : state.mouth === "smile" ? 11 : state.expression === "cool" ? 3 : 6;
    if (state.expression === "cool") ctx.rotate(-0.07);
    ctx.strokeStyle = "#874e46";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-mw, 0);
    ctx.quadraticCurveTo(0, depth, mw, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawJerseyTexture(ctx, state) {
  const W = 512;
  const H = 512;
  ctx.clearRect(0, 0, W, H);

  const isLight = state.uniformStyle === "light";
  const isStripe = state.uniformStyle === "stripe";
  const baseCol = isLight ? "#fffdf7" : state.jersey;
  const trimCol = isLight ? state.jersey : "#fffdf7";
  const accentCol = isLight ? state.jersey : "#f6d96b";

  // 1. Base fabric
  ctx.fillStyle = baseCol;
  ctx.fillRect(0, 0, W, H);

  // 2. Fine double-knit fabric weave (subtle enough to read as sportswear).
  ctx.fillStyle = "rgba(54, 45, 38, 0.035)";
  for (let y = 0; y < H; y += 8) {
    for (let x = (y % 16 === 0 ? 0 : 4); x < W; x += 8) {
      ctx.fillRect(x, y, 1.1, 2.2);
    }
  }
  ctx.strokeStyle = "rgba(255,255,255,0.17)";
  ctx.lineWidth = 2;
  for (let y = 8; y < H; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // 3. Sideline Uniform: Bold Shoulder Color Blocks + Thick Dual Side Stripes + Piping
  if (isStripe) {
    // Contrasting shoulder yoke blocks (top left/right of front & back)
    ctx.fillStyle = "#fff8e9";
    ctx.fillRect(92, 0, 82, 92);
    ctx.fillRect(338, 0, 82, 92);

    // Thick side contrast panels (centered on u=0.25 x=128 and u=0.75 x=384, wrapping visibly onto front edges)
    ctx.fillStyle = "#fff8e9";
    ctx.fillRect(96, 86, 64, 426);
    ctx.fillRect(352, 86, 64, 426);

    // Inner racing stripe in Butter Yellow accent
    ctx.fillStyle = accentCol;
    ctx.fillRect(118, 86, 20, 426);
    ctx.fillRect(374, 86, 20, 426);

    // Outer piping lines along the front panel edges
    ctx.fillStyle = "rgba(82, 107, 89, 0.35)";
    ctx.fillRect(94, 86, 4, 426);
    ctx.fillRect(160, 86, 4, 426);
    ctx.fillRect(350, 86, 4, 426);
    ctx.fillRect(416, 86, 4, 426);

    // Bottom hem dual trim
    ctx.fillStyle = "#fff8e9";
    ctx.fillRect(0, H - 28, W, 18);
    ctx.fillStyle = accentCol;
    ctx.fillRect(0, H - 18, W, 8);
  } else {
    // Classic or Light Away: clean subtle side trim & hem
    ctx.fillStyle = isLight ? state.jersey : "rgba(255,255,255,0.2)";
    ctx.fillRect(120, 108, 16, 404);
    ctx.fillRect(376, 108, 16, 404);

    ctx.fillStyle = isLight ? state.jersey : "rgba(255,255,255,0.48)";
    ctx.fillRect(0, H - 22, W, 12);
  }

  // 4. Sleeveless Armholes (skin cutouts + ribbed piping at x=128 and x=384)
  [128, 384].forEach((ax) => {
    ctx.fillStyle = state.skin;
    ctx.beginPath();
    ctx.ellipse(ax, 54, 46, 82, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isStripe ? accentCol : trimCol;
    ctx.lineWidth = isStripe ? 14 : 11;
    ctx.beginPath();
    ctx.ellipse(ax, 54, 48, 84, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 5. V-Neck Collar Cutout + Ribbed Piping (front center x=256)
  ctx.fillStyle = state.skin;
  ctx.beginPath();
  ctx.moveTo(204, 0);
  ctx.lineTo(256, 84);
  ctx.lineTo(308, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = isStripe ? accentCol : trimCol;
  ctx.lineWidth = isStripe ? 15 : 12;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(202, 0);
  ctx.lineTo(256, 86);
  ctx.lineTo(310, 0);
  ctx.stroke();

  // 5b. Fine top-stitching around armholes and side panels.
  ctx.save();
  ctx.strokeStyle = "rgba(72, 58, 49, 0.20)";
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  [128, 384].forEach((ax) => {
    ctx.beginPath();
    ctx.ellipse(ax, 54, 57, 94, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.beginPath(); ctx.moveTo(104, 112); ctx.lineTo(104, 492); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(408, 112); ctx.lineTo(408, 492); ctx.stroke();
  ctx.restore();

  // 6. Centered Player / Team Name on Upper Chest
  const pName = safeName(state);
  ctx.fillStyle = isLight ? state.jersey : "#fffdf7";
  ctx.font = "900 25px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(pName.slice(0, 7), 256, 134);

  // 7. Large Centered Front Jersey Number (customizable numberColor)
  const numCol = state.numberColor || (isLight ? state.jersey : "#ffffff");
  const isDarkNum = numCol.toLowerCase() === "#24282e" || numCol.toLowerCase() === "#253752" || numCol.toLowerCase() === "#526d5b";
  ctx.fillStyle = numCol;
  ctx.strokeStyle = isDarkNum ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.22)";
  ctx.lineWidth = 6;
  ctx.font = "900 138px 'Nunito', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const numStr = String(clamp(state.number, 0, 99));
  ctx.strokeText(numStr, 256, 272);
  ctx.fillText(numStr, 256, 272);

  // Subtle fabric shadow folds near hem
  ctx.strokeStyle = "rgba(0,0,0,0.07)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(192, 390);
  ctx.quadraticCurveTo(212, 410, 224, 386);
  ctx.moveTo(320, 390);
  ctx.quadraticCurveTo(300, 410, 288, 386);
  ctx.stroke();
}

export function createAvatar3D() {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  const torsoGroup = new THREE.Group();
  const headGroup = new THREE.Group();
  const hairGroup = new THREE.Group();

  root.add(bodyGroup);
  bodyGroup.add(torsoGroup);
  root.add(headGroup);
  headGroup.add(hairGroup);

  // Shared Materials (smooth 3D clay/vinyl figurine feel)
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: "#f2c6a5",
    roughness: 0.72,
    metalness: 0,
    clearcoat: 0.08,
    clearcoatRoughness: 0.72,
    sheen: 0.16,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color("#f7cbb8")
  });
  const buzzTex = makeBuzzHairTexture();
  const fabricBumpTex = makeFabricBumpTexture();
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: "#3b2a24",
    roughness: 0.48,
    metalness: 0.02,
    sheen: 0.35,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color("#ffffff"),
    clearcoat: 0.22,
    clearcoatRoughness: 0.36
  });
  const sportHairMat = new THREE.MeshStandardMaterial({
    color: "#49352d",
    roughness: 0.85,
    bumpMap: buzzTex,
    bumpScale: 0.015,
    metalness: 0.02
  });
  const noseMat = new THREE.MeshStandardMaterial({
    color: "#d98970",
    roughness: 0.55,
    metalness: 0.02
  });
  const shortsMat = new THREE.MeshStandardMaterial({
    color: "#7565a8",
    roughness: 0.78,
    metalness: 0.02
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 0.55
  });

  // Dynamic Face CanvasTexture
  const faceCanvas = document.createElement("canvas");
  faceCanvas.width = 512;
  faceCanvas.height = 512;
  const faceCtx = faceCanvas.getContext("2d");
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  const faceMat = new THREE.MeshPhysicalMaterial({
    map: faceTex,
    roughness: 0.7,
    metalness: 0,
    clearcoat: 0.06,
    clearcoatRoughness: 0.8
  });

  // Dynamic Jersey CanvasTexture
  const jerseyCanvas = document.createElement("canvas");
  jerseyCanvas.width = 512;
  jerseyCanvas.height = 512;
  const jerseyCtx = jerseyCanvas.getContext("2d");
  const jerseyTex = new THREE.CanvasTexture(jerseyCanvas);
  jerseyTex.colorSpace = THREE.SRGBColorSpace;
  const jerseyMat = new THREE.MeshStandardMaterial({
    map: jerseyTex,
    roughness: 0.88,
    metalness: 0,
    bumpMap: fabricBumpTex,
    bumpScale: 0.006
  });

  // 1. Head + Ears + 3D Nose
  headGroup.position.set(0, 1.50, 0);
  const headGeo = new THREE.SphereGeometry(0.55, 56, 44);
  const headPos = headGeo.attributes.position;
  for (let i = 0; i < headPos.count; i++) {
    const x = headPos.getX(i);
    const y = headPos.getY(i);
    const z = headPos.getZ(i);
    const ny = THREE.MathUtils.clamp(y / 0.55, -1, 1);
    // A softly tapered jaw with fuller cheek volume; preserve the existing UV layout.
    const jawTaper = ny < -0.08 ? 1 - Math.pow((-ny - 0.08) / 0.92, 1.25) * 0.105 : 1;
    const cheekFullness = Math.exp(-Math.pow((ny + 0.18) / 0.32, 2)) * 0.018;
    headPos.setXYZ(i, x * jawTaper, y, z * (jawTaper + cheekFullness));
  }
  headGeo.computeVertexNormals();
  const headMesh = new THREE.Mesh(headGeo, faceMat);
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  const longHairGroup = new THREE.Group();
  headGroup.add(longHairGroup);

  const earGeo = new THREE.SphereGeometry(0.115, 20, 18);
  const leftEar = new THREE.Mesh(earGeo, skinMat);
  leftEar.position.set(-0.53, -0.02, 0.02);
  leftEar.scale.set(0.65, 1.0, 0.78);
  leftEar.castShadow = true;
  const rightEar = new THREE.Mesh(earGeo, skinMat);
  rightEar.position.set(0.53, -0.02, 0.02);
  rightEar.scale.set(0.65, 1.0, 0.78);
  rightEar.castShadow = true;
  headGroup.add(leftEar, rightEar);

  const noseMesh = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 14), noseMat);
  noseMesh.position.set(0, -0.07, 0.54);
  noseMesh.scale.set(1.0, 0.85, 0.85);
  headGroup.add(noseMesh);

  // 2. Neck, Collarbone Skin Bridge, Trapezius & Anatomical Sculpted Torso
  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.195, 0.24, 24), skinMat);
  neckMesh.position.set(0, 1.04, 0);
  neckMesh.castShadow = true;
  torsoGroup.add(neckMesh);

  const collarBase = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 16), skinMat);
  collarBase.position.set(0, 0.94, 0.01);
  collarBase.scale.set(1.32, 0.45, 0.88);
  torsoGroup.add(collarBase);

  // Clavicle / Trapezius bridges connecting neck/upper-chest to left/right shoulder sockets
  const makeClavicleBridge = (dir) => {
    const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.18, 8, 16), skinMat);
    cap.rotation.z = dir * 1.28;
    cap.position.set(dir * 0.19, 0.94, 0);
    cap.castShadow = true;
    torsoGroup.add(cap);
    return cap;
  };
  const clavicleLeft = makeClavicleBridge(-1);
  const clavicleRight = makeClavicleBridge(1);

  // Vertex-sculpted Torso Cylinder (rotation.y = Math.PI so u=0.5 faces +Z FRONT!)
  const torsoGeo = new THREE.CylinderGeometry(1, 1, 0.56, 36, 20);
  const baseTorsoPos = Float32Array.from(torsoGeo.attributes.position.array);
  const torsoMesh = new THREE.Mesh(torsoGeo, jerseyMat);
  torsoMesh.position.set(0, 0.72, 0);
  torsoMesh.rotation.y = Math.PI;
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoGroup.add(torsoMesh);

  // 3D Sideline Uniform Silhouette Trim (collar band + shoulder yoke trim + side piping)
  const sidelineGroup = new THREE.Group();
  const sidelineTrimMat = new THREE.MeshStandardMaterial({ color: "#f2d477", roughness: 0.55 });
  const collarTrim = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.024, 10, 28), sidelineTrimMat);
  collarTrim.rotation.x = Math.PI / 2;
  collarTrim.position.set(0, 0.96, 0.02);
  collarTrim.scale.set(1.12, 0.92, 1);
  sidelineGroup.add(collarTrim);

  const sidePipingLeft = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.44, 6, 10), sidelineTrimMat);
  sidePipingLeft.position.set(-0.31, 0.72, 0.02);
  const sidePipingRight = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.44, 6, 10), sidelineTrimMat);
  sidePipingRight.position.set(0.31, 0.72, 0.02);
  sidelineGroup.add(sidePipingLeft, sidePipingRight);
  torsoGroup.add(sidelineGroup);

  // 3. Basketball Shorts, Thighs, Calves & Rounded Sneakers
  const legsGroup = new THREE.Group();
  bodyGroup.add(legsGroup);

  const waistBand = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 28), shortsMat);
  waistBand.position.set(0, 0.46, 0);
  legsGroup.add(waistBand);

  const makeLeg = (sx) => {
    const legG = new THREE.Group();
    legG.position.set(sx, 0, 0);

    const thighMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.16, 0.22, 22), shortsMat);
    thighMesh.position.set(0, 0.35, 0);
    thighMesh.castShadow = true;
    legG.add(thighMesh);

    const stripeMat = new THREE.MeshStandardMaterial({ color: "#fff8e9", roughness: 0.55 });
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.21, 0.08), stripeMat);
    stripe.position.set(sx < 0 ? -0.145 : 0.145, 0.35, 0);
    legG.add(stripe);

    const hem = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.012, 6, 24),
      new THREE.MeshStandardMaterial({ color: "#fff8e9", roughness: 0.72 })
    );
    hem.rotation.x = Math.PI / 2;
    hem.position.y = 0.238;
    hem.scale.set(1, 0.78, 1);
    legG.add(hem);

    const calfMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.076, 0.18, 18), skinMat);
    calfMesh.position.set(0, 0.17, 0);
    calfMesh.castShadow = true;
    legG.add(calfMesh);

    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), whiteMat);
    shoe.position.set(0, 0.06, 0.045);
    shoe.scale.set(0.92, 0.62, 1.32);
    shoe.castShadow = true;
    legG.add(shoe);

    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.035, 20), shortsMat);
    sole.position.set(0, 0.02, 0.045);
    sole.scale.set(0.92, 1, 1.32);
    legG.add(sole);

    const laceMat = new THREE.MeshStandardMaterial({ color: "#fffdf7", roughness: 0.62 });
    const laces = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const lace = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.052, 3, 8), laceMat);
      lace.position.set(0, 0.095 - i * 0.022, 0.132);
      lace.rotation.z = i % 2 === 0 ? 0.16 : -0.16;
      laces.add(lace);
    }
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), whiteMat);
    tongue.scale.set(0.8, 1.25, 0.35);
    tongue.position.set(0, 0.105, 0.11);
    laces.add(tongue);
    legG.add(laces);

    return { legG, thighMesh, stripe, calfMesh, hem, shoe, sole, laces };
  };
  const leftLeg = makeLeg(-0.155);
  const rightLeg = makeLeg(0.155);
  legsGroup.add(leftLeg.legG, rightLeg.legG);

  // 4. Continuous SkinnedMesh + Skeleton Arms (Shoulder -> Elbow -> Wrist) + Sculpted Mitten Hands
  const makeMittenHand = (dir) => {
    const handGroup = new THREE.Group();
    const palmShape = new THREE.Shape();
    palmShape.moveTo(-0.048, 0.02);
    palmShape.quadraticCurveTo(-0.064, -0.045, -0.042, -0.1);
    palmShape.quadraticCurveTo(0, -0.132, 0.042, -0.1);
    palmShape.quadraticCurveTo(0.064, -0.045, 0.048, 0.02);
    palmShape.quadraticCurveTo(0, 0.04, -0.048, 0.02);

    const extrudeGeo = new THREE.ExtrudeGeometry(palmShape, {
      depth: 0.038,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.02,
      bevelSegments: 4,
      curveSegments: 12
    });
    extrudeGeo.center();
    const palmMesh = new THREE.Mesh(extrudeGeo, skinMat);
    palmMesh.position.set(0, -0.055, 0.008);
    palmMesh.castShadow = true;
    palmMesh.receiveShadow = true;
    handGroup.add(palmMesh);

    const thumbMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.036, 6, 12), skinMat);
    thumbMesh.position.set(-dir * 0.052, -0.032, 0.032);
    thumbMesh.rotation.z = dir * 0.45;
    thumbMesh.rotation.x = 0.22;
    thumbMesh.castShadow = true;
    handGroup.add(thumbMesh);

    // Four soft, individually modeled fingers make the hand read as a palm
    // rather than a mitten, while keeping the toy-like rounded silhouette.
    const fingerGroup = new THREE.Group();
    const fingerLengths = [0.092, 0.108, 0.101, 0.084];
    const fingerXs = [-0.039, -0.013, 0.014, 0.039];
    const fingerMeshes = [];
    fingerLengths.forEach((length, index) => {
      const finger = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.0145, length, 5, 10),
        skinMat
      );
      finger.position.set(fingerXs[index], -0.112 - length * 0.42, 0.018);
      finger.rotation.z = (index - 1.5) * -0.055;
      finger.castShadow = true;
      finger.receiveShadow = true;
      fingerGroup.add(finger);
      fingerMeshes.push(finger);

      const nail = new THREE.Mesh(
        new THREE.SphereGeometry(0.0105, 10, 8),
        new THREE.MeshStandardMaterial({
          color: "#f4d8cc",
          roughness: 0.58,
          transparent: true,
          opacity: 0.78
        })
      );
      nail.scale.set(0.9, 0.62, 0.32);
      nail.position.set(fingerXs[index], -0.112 - length * 0.42 - length * 0.48, 0.034);
      fingerGroup.add(nail);
    });
    handGroup.add(fingerGroup);

    return { group: handGroup, fingerGroup, fingerMeshes };
  };

  const makeArm = (side) => {
    const dir = side === "left" ? -1 : 1;
    const rootGroup = new THREE.Group();
    rootGroup.position.set(dir * 0.31, 0.91, 0);

    const armLen = 0.44;
    const armGeo = new THREE.CylinderGeometry(0.092, 0.06, armLen, 22, 22, false);
    armGeo.translate(0, -armLen / 2, 0);
    const baseArmPos = Float32Array.from(armGeo.attributes.position.array);

    const pos = armGeo.attributes.position;
    const skinIndices = [];
    const skinWeights = [];

    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = THREE.MathUtils.clamp(-y / armLen, 0, 1);

      if (t <= 0.45) {
        const wElbow = THREE.MathUtils.smoothstep(t, 0.18, 0.45);
        skinIndices.push(0, 1, 0, 0);
        skinWeights.push(1 - wElbow, wElbow, 0, 0);
      } else {
        const wWrist = THREE.MathUtils.smoothstep(t, 0.68, 0.96);
        skinIndices.push(1, 2, 0, 0);
        skinWeights.push(1 - wWrist, wWrist, 0, 0);
      }
    }

    armGeo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndices, 4));
    armGeo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeights, 4));

    const shoulderBone = new THREE.Bone();
    shoulderBone.position.set(0, 0, 0);

    const elbowBone = new THREE.Bone();
    elbowBone.position.set(0, -0.22, 0);
    shoulderBone.add(elbowBone);

    const wristBone = new THREE.Bone();
    wristBone.position.set(0, -0.22, 0);
    elbowBone.add(wristBone);

    const armMesh = new THREE.SkinnedMesh(armGeo, skinMat);
    armMesh.castShadow = true;
    armMesh.receiveShadow = true;
    armMesh.add(shoulderBone);

    const skeleton = new THREE.Skeleton([shoulderBone, elbowBone, wristBone]);
    armMesh.bind(skeleton);

    const deltoidCap = new THREE.Mesh(new THREE.SphereGeometry(0.096, 18, 16), skinMat);
    deltoidCap.castShadow = true;
    shoulderBone.add(deltoidCap);

    const handParts = makeMittenHand(dir);
    wristBone.add(handParts.group);

    const elbowPad = new THREE.Mesh(new THREE.SphereGeometry(0.066, 18, 14), skinMat);
    elbowPad.scale.set(0.94, 0.9, 0.92);
    elbowPad.position.y = -0.006;
    elbowPad.castShadow = true;
    elbowBone.add(elbowPad);

    const wristPad = new THREE.Mesh(new THREE.SphereGeometry(0.047, 16, 12), skinMat);
    wristPad.scale.set(0.92, 0.88, 0.9);
    wristPad.position.y = -0.006;
    wristBone.add(wristPad);

    shoulderBone.rotation.z = dir * -0.18;
    elbowBone.rotation.z = dir * 0.1;

    rootGroup.add(armMesh);

    return {
      rootGroup, armGeo, baseArmPos, shoulderBone, elbowBone, wristBone,
      deltoidCap, handGroup: handParts.group, fingerGroup: handParts.fingerGroup,
      fingerMeshes: handParts.fingerMeshes, elbowPad, wristPad
    };
  };

  const leftArm = makeArm("left");
  const rightArm = makeArm("right");
  torsoGroup.add(leftArm.rootGroup, rightArm.rootGroup);

  let currentState = null;
  let currentReaction = "idle";
  let currentPokeSide = "right";
  let currentBlink = 0;

  function disposeGroupChildren(grp) {
    grp.traverse((obj) => {
      if (obj.isMesh && obj.geometry) obj.geometry.dispose();
    });
    grp.clear();
  }

  function rebuildHair(state) {
    disposeGroupChildren(hairGroup);
    disposeGroupChildren(longHairGroup);
    hairMat.color.set(state.hair);
    hairMat.side = THREE.DoubleSide;
    sportHairMat.color.set(state.hair);

    const hs = state.hairStyle || "comma";

    const frontHair = new THREE.Group();
    const leftFrontHair = new THREE.Group();
    const rightFrontHair = new THREE.Group();
    const topHair = new THREE.Group();
    const sideHair = new THREE.Group();
    const backHair = new THREE.Group();
    hairGroup.add(topHair, frontHair, leftFrontHair, rightFrontHair);
    longHairGroup.add(sideHair, backHair);

    // Helper: multi-strand layered bangs (covers forehead naturally)
    const buildLayeredBangs = ({ count = 6, baseLen = 0.42, spread = 0.46, wispy = true, curveZ = 0.02 }) => {
      const thetaStart = 0.40;
      for (let i = 0; i < count; i++) {
        const frac = i / count;
        const gapFactor = wispy ? 0.78 : 0.96;
        const pStart = Math.PI * (0.5 - spread / 2 + frac * spread);
        const pLen = ((Math.PI * spread) / count) * gapFactor;
        const layerJitter = ((i * 7) % 3 - 1) * 0.045;
        const r = 0.573 + (i % 2) * 0.006;

        const geo = new THREE.SphereGeometry(r, 10, 10, pStart, pLen, thetaStart, Math.max(0.16, baseLen + layerJitter));
        const pos = geo.attributes.position;
        for (let v = 0; v < pos.count; v++) {
          const y = pos.getY(v);
          const tipDrop = THREE.MathUtils.clamp((0.4 - y) / 0.5, 0, 1);
          pos.setZ(v, pos.getZ(v) + tipDrop * curveZ);
        }
        geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, hairMat);
        m.position.set(0, 0.025, -0.005);
        m.castShadow = true;
        frontHair.add(m);
      }
    };

    // Helper: clean parted hairline & temple sweep (for no-bangs styles, ZERO forehead cover)
    const buildNoBangParting = (sideDrop = 0.24) => {
      [-1, 1].forEach((dir) => {
        const sweepPts = [
          new THREE.Vector3(dir * 0.03, 0.50, 0.22),
          new THREE.Vector3(dir * 0.22, 0.47, 0.24),
          new THREE.Vector3(dir * 0.42, 0.34, 0.21),
          new THREE.Vector3(dir * 0.51, 0.14, 0.14)
        ];
        const sweepGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sweepPts), 14, 0.068, 10, false);
        const sweepMesh = new THREE.Mesh(sweepGeo, hairMat);
        sweepMesh.castShadow = true;
        sideHair.add(sweepMesh);

        const sidePts = [
          new THREE.Vector3(dir * 0.44, 0.32, 0.20),
          new THREE.Vector3(dir * 0.51, 0.14, 0.15),
          new THREE.Vector3(dir * 0.51, 0.12 - sideDrop, 0.10)
        ];
        const sideGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sidePts), 12, 0.056, 10, false);
        const sideMesh = new THREE.Mesh(sideGeo, hairMat);
        sideMesh.castShadow = true;
        sideHair.add(sideMesh);
      });
    };

    // Helper: smooth contoured back hair drape
    const buildBackDrape = (len, flare = -0.15, cCurl = 0) => {
      const geo = new THREE.CylinderGeometry(0.55, 0.59 + Math.min(0.05, len * 0.04), len, 30, 8, false, Math.PI * 0.58, Math.PI * 0.84);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const downFrac = THREE.MathUtils.clamp((len / 2 - y) / len, 0, 1);
        const zShift = downFrac * downFrac * flare + Math.sin(downFrac * Math.PI) * cCurl;
        pos.setZ(i, z + zShift);
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, hairMat);
      mesh.position.set(0, 0.08 - len * 0.46, -0.03);
      mesh.castShadow = true;
      backHair.add(mesh);
    };

    // Helper: bob side locks (ending above shoulders with inward C-curl)
    const buildBobSides = () => {
      [-1, 1].forEach((dir) => {
        const pts = [
          new THREE.Vector3(dir * 0.49, 0.18, 0.12),
          new THREE.Vector3(dir * 0.53, -0.06, 0.14),
          new THREE.Vector3(dir * 0.46, -0.26, 0.18)
        ];
        const bGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.076, 10, false);
        const bMesh = new THREE.Mesh(bGeo, hairMat);
        bMesh.castShadow = true;
        sideHair.add(bMesh);
      });
    };

    // Helper: long side locks draping past shoulders
    const buildLongSides = () => {
      [-0.495, 0.495].forEach((sx, idx) => {
        const dir = idx === 0 ? -1 : 1;
        const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.076, 0.42, 8, 14), hairMat);
        lock.scale.set(0.72, 1, 1.05);
        lock.position.set(sx, 0.14 - 0.42 * 0.46, 0.09);
        lock.rotation.z = dir * -0.05;
        lock.castShadow = true;
        sideHair.add(lock);

        const pts = [
          new THREE.Vector3(dir * 0.47, 0.06, 0.06),
          new THREE.Vector3(dir * 0.46, -0.18, 0.16),
          new THREE.Vector3(dir * 0.40, -0.52, 0.24),
          new THREE.Vector3(dir * 0.36, -0.78, 0.22)
        ];
        const sGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.056, 10, false);
        const sMesh = new THREE.Mesh(sGeo, hairMat);
        sMesh.castShadow = true;
        sideHair.add(sMesh);
      });
    };

    if (hs === "bang_bob") {
      // A. 앞머리 있는 단발
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.576, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat);
      cap.position.set(0, 0.025, -0.01);
      cap.rotation.x = -0.05;
      cap.castShadow = true;
      topHair.add(cap);

      buildLayeredBangs({ count: 6, baseLen: 0.42, spread: 0.46, wispy: true, curveZ: 0.018 });
      buildBobSides();
      buildBackDrape(0.46, -0.04, 0.065);
    } else if (hs === "bang_long") {
      // B. 앞머리 있는 장발
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.576, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat);
      cap.position.set(0, 0.025, -0.01);
      cap.rotation.x = -0.05;
      cap.castShadow = true;
      topHair.add(cap);

      buildLayeredBangs({ count: 6, baseLen: 0.42, spread: 0.45, wispy: true, curveZ: 0.018 });
      buildLongSides();
      buildBackDrape(0.98, -0.18, 0);
    } else if (hs === "nobang_bob") {
      // C. 앞머리 없는 단발 (앞머리 메시 완전 미생성 + 이마 100% 노출)
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.574, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.45), hairMat);
      cap.position.set(0, 0.038, -0.075);
      cap.rotation.x = -0.28;
      cap.castShadow = true;
      topHair.add(cap);

      buildNoBangParting(0.24);
      buildBobSides();
      buildBackDrape(0.46, -0.04, 0.065);
    } else if (hs === "nobang_long") {
      // D. 앞머리 없는 장발 (앞머리 메시 완전 미생성 + 이마 100% 노출)
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.574, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.45), hairMat);
      cap.position.set(0, 0.038, -0.075);
      cap.rotation.x = -0.28;
      cap.castShadow = true;
      topHair.add(cap);

      buildNoBangParting(0.32);
      buildLongSides();
      buildBackDrape(0.98, -0.18, 0);
    } else if (hs === "slick") {
      // E. 깐머리
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.568, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.46), hairMat);
      cap.position.set(0, 0.04, -0.085);
      cap.rotation.x = -0.34;
      cap.castShadow = true;
      topHair.add(cap);

      [-0.20, -0.07, 0.06, 0.19].forEach((bx, idx) => {
        const pts = [
          new THREE.Vector3(bx, 0.40, 0.33 - Math.abs(bx) * 0.2),
          new THREE.Vector3(bx * 0.95, 0.54, 0.21),
          new THREE.Vector3(bx * 0.9, 0.57, 0.04),
          new THREE.Vector3(bx * 0.85, 0.46, -0.18)
        ];
        const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.056 + (idx === 1 ? 0.01 : 0), 10, false);
        const m = new THREE.Mesh(geo, hairMat);
        m.castShadow = true;
        frontHair.add(m);
      });

      const fade = new THREE.Mesh(new THREE.CylinderGeometry(0.552, 0.54, 0.19, 26, 1, false, Math.PI * 0.58, Math.PI * 0.84), sportHairMat);
      fade.position.set(0, 0.02, -0.02);
      backHair.add(fade);
      buildBackDrape(0.22, -0.02);
    } else {
      // F. 반깐머리 (중앙 이마가 드러나고 한쪽으로 흐르는 쉼표 실루엣)
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.568, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.46), hairMat);
      cap.position.set(0, 0.035, -0.075);
      cap.rotation.x = -0.30;
      cap.castShadow = true;
      topHair.add(cap);

      [
        { sx: -0.04, mx: -0.22, ex: -0.44, yTop: 0.49 },
        { sx: -0.12, mx: -0.32, ex: -0.49, yTop: 0.45 }
      ].forEach((cfg) => {
        const pts = [
          new THREE.Vector3(cfg.sx, cfg.yTop, 0.25),
          new THREE.Vector3(cfg.mx, cfg.yTop - 0.01, 0.30),
          new THREE.Vector3(cfg.ex, 0.28, 0.20)
        ];
        const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.062, 10, false), hairMat);
        m.castShadow = true;
        leftFrontHair.add(m);
      });

      const commaMainPts = [
        new THREE.Vector3(0.02, 0.49, 0.27),
        new THREE.Vector3(0.18, 0.45, 0.41),
        new THREE.Vector3(0.27, 0.30, 0.48),
        new THREE.Vector3(0.20, 0.18, 0.51),
        new THREE.Vector3(0.09, 0.16, 0.52)
      ];
      const commaMain = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(commaMainPts), 20, 0.058, 12, false), hairMat);
      commaMain.castShadow = true;
      rightFrontHair.add(commaMain);

      const commaSubPts = [
        new THREE.Vector3(0.09, 0.47, 0.25),
        new THREE.Vector3(0.29, 0.40, 0.36),
        new THREE.Vector3(0.37, 0.23, 0.39),
        new THREE.Vector3(0.28, 0.14, 0.43)
      ];
      const commaSub = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(commaSubPts), 16, 0.052, 10, false), hairMat);
      commaSub.castShadow = true;
      rightFrontHair.add(commaSub);

      [-0.495, 0.495].forEach((sx, idx) => {
        const dir = idx === 0 ? -1 : 1;
        const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.24, 8, 14), hairMat);
        lock.scale.set(0.72, 1, 1.05);
        lock.position.set(sx, 0.14 - 0.24 * 0.46, 0.09);
        lock.rotation.z = dir * -0.05;
        lock.castShadow = true;
        sideHair.add(lock);
      });
      buildBackDrape(0.26, -0.04);
    }
  }

  function applyBodyAnatomy(state) {
    const buildBias = {
      slim: { w: 0.88, m: 0.75, c: 0.9 },
      athletic: { w: 1.0, m: 1.05, c: 1.0 },
      muscular: { w: 1.12, m: 1.28, c: 1.1 },
      broad: { w: 1.18, m: 1.12, c: 1.15 }
    }[state.build] || { w: 1.0, m: 1.0, c: 1.0 };

    const sh = clamp(state.shoulders, 80, 130) / 100;
    const cl = clamp(state.clavicle, 80, 125) / 100;
    const ch = clamp(state.chest, 80, 125) / 100;
    const wa = clamp(state.waist, 75, 125) / 100;
    const hi = clamp(state.hips, 80, 125) / 100;
    const ts = clamp(state.torso, 80, 125) / 100;
    const ar = clamp(state.arms, 75, 130) / 100;
    const uaLen = clamp(state.upperArmLen, 85, 120) / 100;
    const faLen = clamp(state.forearmLen, 85, 120) / 100;
    const th = clamp(state.thigh, 80, 130) / 100;
    const ca = clamp(state.calf, 80, 130) / 100;
    const mu = (clamp(state.muscle, 70, 135) / 100) * buildBias.m;

    // 1. Sculpt Torso Vertices (shoulder/clavicle -> chest/lats -> waist -> hips)
    const pos = torsoMesh.geometry.attributes.position;
    const halfH = 0.28;
    for (let i = 0; i < pos.count; i++) {
      const bx = baseTorsoPos[i * 3];
      const by = baseTorsoPos[i * 3 + 1];
      const bz = baseTorsoPos[i * 3 + 2];

      const v = THREE.MathUtils.clamp((by + halfH) / (halfH * 2), 0, 1); // 0 = bottom waist, 1 = top shoulders

      // Width profile along torso height
      const wTop = 0.31 * sh * cl * (0.95 + (mu - 1) * 0.16);
      const wChest = 0.32 * ch * buildBias.w * (0.95 + (mu - 1) * 0.18);
      const wWaist = 0.29 * wa * buildBias.w;
      const wHip = 0.32 * hi * buildBias.w;

      let rx;
      if (v < 0.35) {
        rx = THREE.MathUtils.lerp(wHip, wWaist, v / 0.35);
      } else if (v < 0.72) {
        rx = THREE.MathUtils.lerp(wWaist, wChest, (v - 0.35) / 0.37);
      } else {
        rx = THREE.MathUtils.lerp(wChest, wTop, (v - 0.72) / 0.28);
      }

      // Depth profile (chest/pec & back lat thickness scales with muscle & chest)
      const chestDepth = 0.27 * ch * buildBias.w * (0.95 + (mu - 1) * 0.22);
      const waistDepth = 0.25 * wa * buildBias.w;
      const rz = THREE.MathUtils.lerp(waistDepth, chestDepth, Math.sin(v * Math.PI * 0.85));

      pos.setXYZ(i, bx * rx, by * ts, bz * rz);
    }
    pos.needsUpdate = true;
    torsoMesh.geometry.computeVertexNormals();

    // 2. Clavicle / Trapezius Bridges & Shoulder Sockets
    const shoulderX = 0.305 * sh * cl * (0.95 + (mu - 1) * 0.15);
    const topY = 0.72 + halfH * ts - 0.04;

    clavicleLeft.position.set(-shoulderX * 0.56, topY + 0.015, 0);
    clavicleLeft.scale.set(0.95 + (mu - 1) * 0.22, sh * cl, 0.95 + (mu - 1) * 0.2);
    clavicleRight.position.set(shoulderX * 0.56, topY + 0.015, 0);
    clavicleRight.scale.set(0.95 + (mu - 1) * 0.22, sh * cl, 0.95 + (mu - 1) * 0.2);

    // 3. Arms: Vertex-sculpted biceps/forearm muscle contour + Skeleton bone lengths
    [
      [leftArm, -1],
      [rightArm, 1]
    ].forEach(([arm, dir]) => {
      arm.rootGroup.position.set(dir * shoulderX, topY - 0.03, 0);
      arm.deltoidCap.scale.setScalar(ar * (0.96 + (mu - 1) * 0.28));

      const aPos = arm.armGeo.attributes.position;
      for (let i = 0; i < aPos.count; i++) {
        const bx = arm.baseArmPos[i * 3];
        const by = arm.baseArmPos[i * 3 + 1];
        const bz = arm.baseArmPos[i * 3 + 2];
        const t = THREE.MathUtils.clamp(-by / 0.44, 0, 1);

        // Biceps bulge around t=0.22, forearm bulge around t=0.68
        const bicepBulge = Math.exp(-Math.pow((t - 0.22) / 0.14, 2)) * (mu - 0.85) * 0.28;
        const forearmBulge = Math.exp(-Math.pow((t - 0.68) / 0.14, 2)) * (mu - 0.85) * 0.2;
        const radScale = ar * (1 + Math.max(-0.1, bicepBulge + forearmBulge));

        const lenScale = t <= 0.5 ? uaLen : faLen;
        aPos.setXYZ(i, bx * radScale, by * lenScale, bz * radScale);
      }
      aPos.needsUpdate = true;
      arm.armGeo.computeVertexNormals();

      arm.elbowBone.position.y = -0.22 * uaLen;
      arm.wristBone.position.y = -0.22 * faLen;
    });

    // 4. Waistband, Thighs & Calves
    waistBand.scale.set(hi * buildBias.w * 0.96, 1, hi * buildBias.w * 0.86);
    const legX = 0.152 * hi * buildBias.w;
    [
      [leftLeg, -1],
      [rightLeg, 1]
    ].forEach(([leg, dir]) => {
      leg.legG.position.x = dir * legX;
      const thScale = th * (0.95 + (mu - 1) * 0.2);
      const caScale = ca * (0.95 + (mu - 1) * 0.16);
      leg.thighMesh.scale.set(thScale, 1, thScale);
      leg.stripe.position.x = dir * 0.146 * thScale;
      leg.stripe.material.color.set(state.uniformStyle === "stripe" ? "#f6d96b" : state.uniformStyle === "light" ? state.jersey : "#ffffff");
      leg.stripe.scale.set(state.uniformStyle === "stripe" ? 1.4 : 0.9, 1, state.uniformStyle === "stripe" ? 1.5 : 0.9);
      leg.calfMesh.scale.set(caScale, 1, caScale);
    });

    sidelineGroup.visible = state.uniformStyle === "stripe";
    sidelineTrimMat.color.set("#f2d477");
  }

  function update(state) {
    currentState = state;
    skinMat.color.set(state.skin);
    shortsMat.color.set(state.jersey);

    // Face shape + proportions
    const fw = clamp(state.faceWidth, 80, 120) / 100;
    const jaw = clamp(state.jaw, 80, 120) / 100;
    const facePreset = {
      round: [1.04, 0.96, 1.0],
      oval: [0.96, 1.03, 0.98],
      square: [1.05, 0.94, 1.02],
      long: [0.94, 1.09, 0.96]
    }[state.face] || [1, 1, 1];
    headGroup.scale.set(facePreset[0] * fw, facePreset[1] * jaw, facePreset[2]);

    const nw = state.nose === "wide" ? 1.35 : 1.0;
    const nh = state.nose === "long" ? 1.35 : 0.88;
    noseMesh.scale.set(nw, nh, 0.9);

    applyBodyAnatomy(state);
    rebuildHair(state);

    drawFaceTexture(faceCtx, state, currentReaction, currentPokeSide, currentBlink);
    faceTex.needsUpdate = true;

    drawJerseyTexture(jerseyCtx, state);
    jerseyTex.needsUpdate = true;
  }

  function setReaction(reaction, pokeSide = "right", blinkAmt = 0) {
    if (!currentState) return;
    if (
      reaction === currentReaction &&
      pokeSide === currentPokeSide &&
      Math.abs(blinkAmt - currentBlink) < 0.1
    ) {
      return;
    }
    currentReaction = reaction;
    currentPokeSide = pokeSide;
    currentBlink = blinkAmt;

    // Tiny mesh-level squash/stretch supports the drawn expression instead of
    // relying on the face texture alone. Reset on idle to avoid accumulated scale.
    if (reaction === "surprised") {
      headMesh.scale.set(0.985, 1.012, 1);
    } else if (reaction === "joy" || reaction === "cheer") {
      headMesh.scale.set(1.008, 0.997, 1);
    } else {
      headMesh.scale.set(1, 1, 1);
    }

    drawFaceTexture(faceCtx, currentState, currentReaction, currentPokeSide, currentBlink);
    faceTex.needsUpdate = true;
  }

  return {
    group: root,
    headMesh,
    joints: {
      root,
      bodyGroup,
      torsoGroup,
      headGroup,
      neckMesh,
      longHairGroup,
      leftArm,
      rightArm
    },
    update,
    setReaction
  };
}
