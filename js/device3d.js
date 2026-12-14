import * as THREE from "three";

function makeBabyPinkShellTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#f1d8dd");
  grad.addColorStop(0.55, "#e8c9d0");
  grad.addColorStop(1, "#d9aab6");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const drawHeart = (cx, cy, s, col) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s * 0.9, -s * 0.35, -s * 0.45, -s * 0.95, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.45, -s * 0.95, s * 0.9, -s * 0.35, 0, s * 0.35);
    ctx.fill();
    ctx.restore();
  };

  const drawStar = (cx, cy, r, col) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.42;
      const ang = (i * Math.PI) / 4;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  [
    [92, 175, 11, "#f8f4ec"],
    [82, 235, 10, "#d9aab6"],
    [96, 305, 11, "#f8f4ec"],
    [164, 175, 11, "#f8f4ec"],
    [174, 235, 10, "#d9aab6"],
    [160, 305, 11, "#f8f4ec"],
    [128, 342, 9, "#d9aab6"]
  ].forEach(([x, y, s, col]) => drawHeart(x, y, s, col));

  [
    [86, 204, 6, "#ebd58e"],
    [170, 204, 6, "#ebd58e"],
    [88, 272, 6, "#b9d8c8"],
    [168, 272, 6, "#b9d8c8"]
  ].forEach(([x, y, r, col]) => drawStar(x, y, r, col));

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePearlMicroGrainTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#5e5e5e";
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2200; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 80 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 1.4, 1.4);
  }

  ctx.strokeStyle = "rgba(185,185,185,0.22)";
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const len = 7 + Math.random() * 18;
    const ang = Math.random() * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeMiniBasketballTextures() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e87a3d";
  ctx.fillRect(0, 0, 256, 128);

  // Pebbled leather dots
  ctx.fillStyle = "rgba(140, 58, 18, 0.25)";
  for (let i = 0; i < 900; i++) {
    ctx.fillRect(Math.random() * 256, Math.random() * 128, 1.5, 1.5);
  }

  // Classic black basketball seam grooves
  ctx.strokeStyle = "#2b1b14";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(256, 64);
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 128);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(64, 64, 42, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(192, 64, 42, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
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

function makeWingMesh(dir, mat) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.28);
  s.quadraticCurveTo(dir * 0.34, 0.34, dir * 0.48, 0.16);
  s.quadraticCurveTo(dir * 0.34, 0.10, dir * 0.22, 0.08);
  s.quadraticCurveTo(dir * 0.42, 0.04, dir * 0.40, -0.09);
  s.quadraticCurveTo(dir * 0.28, -0.11, dir * 0.18, -0.11);
  s.quadraticCurveTo(dir * 0.32, -0.18, dir * 0.28, -0.28);
  s.quadraticCurveTo(dir * 0.12, -0.28, 0, -0.18);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 12
  });
  geo.center();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function createDevice3D(canvasEl) {
  if (!canvasEl) return { supported: false };
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
  } catch (e) {
    return { supported: false };
  }

  // Mobile devices render two WebGL scenes at once. A 1.5 DPR cap keeps
  // the toy and avatar crisp while avoiding excessive GPU fill-rate cost.
  const mobileRender = window.matchMedia("(max-width: 560px)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileRender ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 25);
  camera.position.set(0.05, 0.02, 10.6);
  camera.lookAt(0, 0.02, 0);

  // Studio Product Photography Lighting
  const hemi = new THREE.HemisphereLight("#f8f4ec", "#c9bfa8", 1.18);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight("#fffaf0", 1.55);
  keyLight.position.set(-2.5, 4.0, 4.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.001;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight("#e8c9d0", 0.68);
  rimLight.position.set(3.4, 1.8, -2.2);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight("#fff8e9", 0.55, 10);
  fillLight.position.set(1.8, -1.4, 3.5);
  scene.add(fillLight);

  // Soft studio contact shadow plane beneath the device
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.ShadowMaterial({ opacity: 0.14 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, -2.06, 0);
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  const deviceGroup = new THREE.Group();
  scene.add(deviceGroup);

  const grainTex = makePearlMicroGrainTexture();

  // 1. Continuous Sculpted Egg-Shaped Butter Yellow & Cream Plastic Shell
  const eggGeo = new THREE.SphereGeometry(1.64, 64, 48);
  const pos = eggGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ny = y / 1.64;
    const eggCurve = 1.0 - 0.13 * ny - 0.06 * ny * ny;
    x *= eggCurve * 1.02;
    y *= 1.22;
    if (z > 0.32 && Math.abs(x) < 1.06 && y > -0.72 && y < 1.24) {
      z = Math.min(z, 0.54 + (z - 0.54) * 0.22);
    }
    z *= 0.44;
    pos.setXYZ(i, x, y, z);
  }
  eggGeo.computeVertexNormals();

  const shellTex = makeBabyPinkShellTexture();
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    map: shellTex,
    roughness: 0.36,
    roughnessMap: grainTex,
    metalness: 0.03,
    clearcoat: 0.48,
    clearcoatRoughness: 0.28,
    sheen: 0.32,
    sheenRoughness: 0.48,
    sheenColor: new THREE.Color("#f8f4ec"),
    reflectivity: 0.6
  });

  const eggMesh = new THREE.Mesh(eggGeo, shellMat);
  eggMesh.castShadow = true;
  eggMesh.receiveShadow = true;
  deviceGroup.add(eggMesh);

  // Subtle double-molded injection seam line (Mint Green / Sage accent)
  const seamGeo = new THREE.TorusGeometry(1.52, 0.018, 12, 72);
  const seamMat = new THREE.MeshStandardMaterial({ color: "#d9aab6", roughness: 0.44, metalness: 0.02 });
  const seam = new THREE.Mesh(seamGeo, seamMat);
  seam.scale.set(1.01, 1.22, 1);
  deviceGroup.add(seam);

  // 2. Top Keychain Loop, Vintage Antenna & Mint Ribbon Bow
  const metalMat = new THREE.MeshStandardMaterial({ color: "#e5c358", roughness: 0.26, metalness: 0.68 });
  const silverMat = new THREE.MeshStandardMaterial({ color: "#dce2e6", roughness: 0.24, metalness: 0.78 });
  const mintMat = new THREE.MeshPhysicalMaterial({
    color: "#e8c9d0",
    roughness: 0.36,
    clearcoat: 0.45,
    metalness: 0.02
  });
  const creamMat = new THREE.MeshPhysicalMaterial({
    color: "#f8f4ec",
    roughness: 0.4,
    clearcoat: 0.4,
    metalness: 0.02
  });

  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.034, 14, 28), metalMat);
  loop.position.set(0, 2.04, 0);
  loop.castShadow = true;
  deviceGroup.add(loop);

  // Top-left Antenna with Mint Cap & Cute Ribbon Bow
  const ant = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.2, 10, 16), mintMat);
  ant.position.set(-0.76, 1.68, -0.04);
  ant.rotation.z = 0.32;
  ant.castShadow = true;
  deviceGroup.add(ant);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(-0.84, 1.48, 0.46);
  bowGroup.rotation.z = 0.25;
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), mintMat);
  const bowLeft = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.15, 14), mintMat);
  bowLeft.rotation.z = -Math.PI / 2;
  bowLeft.position.set(-0.09, 0, 0);
  bowLeft.scale.set(1, 1, 0.55);
  const bowRight = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.15, 14), mintMat);
  bowRight.rotation.z = Math.PI / 2;
  bowRight.position.set(0.09, 0, 0);
  bowRight.scale.set(1, 1, 0.55);
  bowGroup.add(bowCenter, bowLeft, bowRight);
  deviceGroup.add(bowGroup);

  // 3. Symmetrical Layered Cream/Mint Feathered Wings
  const wingLeft = makeWingMesh(-1, creamMat);
  wingLeft.position.set(-1.58, 0.12, -0.06);
  wingLeft.rotation.z = 0.12;
  const wingRight = makeWingMesh(1, creamMat);
  wingRight.position.set(1.58, 0.12, -0.06);
  wingRight.rotation.z = -0.12;
  deviceGroup.add(wingLeft, wingRight);

  // Subtle 3D Pearl Studs on lower shell shoulders
  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: "#f8f4ec",
    roughness: 0.18,
    clearcoat: 0.9,
    iridescence: 0.3
  });
  [
    [-1.08, -0.92, 0.40, 0.052],
    [-1.18, -0.74, 0.35, 0.038],
    [1.08, -0.92, 0.40, 0.052],
    [1.18, -0.74, 0.35, 0.038]
  ].forEach(([px, py, pz, pr]) => {
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(pr, 16, 14), pearlMat);
    pearl.position.set(px, py, pz);
    pearl.scale.set(1, 1, 0.65);
    pearl.castShadow = true;
    deviceGroup.add(pearl);
  });

  // 4. Mini Basketball Keychain (Top-Right Eyelet -> Metal Ring -> Beaded Chain -> Mini Basketball)
  const keychainPivot = new THREE.Group();
  keychainPivot.position.set(0.94, 1.58, 0.16);
  deviceGroup.add(keychainPivot);

  const eyelet = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 10, 20), silverMat);
  eyelet.rotation.y = Math.PI / 2;
  keychainPivot.add(eyelet);

  const claspRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 10, 24), silverMat);
  claspRing.position.set(0.08, -0.09, 0.04);
  keychainPivot.add(claspRing);

  // Beaded chain links
  for (let i = 0; i < 5; i++) {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), silverMat);
    bead.position.set(0.14 + i * 0.02, -0.22 - i * 0.08, 0.05);
    keychainPivot.add(bead);
  }

  // Mini Basketball Charm with real black seam texture
  const miniBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 24, 24),
    new THREE.MeshStandardMaterial({
      map: makeMiniBasketballTextures(),
      roughness: 0.58,
      metalness: 0.04
    })
  );
  miniBall.position.set(0.24, -0.68, 0.06);
  miniBall.rotation.set(0.3, 0.5, 0.2);
  miniBall.castShadow = true;
  keychainPivot.add(miniBall);

  // Small Mint Star Charm beside the chain
  const starCharm = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), mintMat);
  starCharm.position.set(0.25, -0.35, 0.08);
  starCharm.scale.set(1, 1, 0.45);
  keychainPivot.add(starCharm);

  // 5. Flush Recessed Cream Ivory Inner Bezel Frame + Translucent Screen Cover
  const bezelOuter = makeRoundedRectShape(1.96, 2.02, 0.20);
  const bezelHole = makeRoundedRectShape(1.74, 1.76, 0.13);
  bezelOuter.holes.push(bezelHole);

  const bezelFrameGeo = new THREE.ExtrudeGeometry(bezelOuter, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.024,
    bevelSegments: 4,
    curveSegments: 16
  });
  bezelFrameGeo.center();

  const bezelMat = new THREE.MeshStandardMaterial({
    color: "#fff8eb",
    roughness: 0.44,
    metalness: 0.02
  });
  const bezelFrame = new THREE.Mesh(bezelFrameGeo, bezelMat);
  bezelFrame.position.set(0, 0.24, 0.59);
  bezelFrame.castShadow = true;
  bezelFrame.receiveShadow = true;
  deviceGroup.add(bezelFrame);

  // Inner recessed pocket shadow lip around the LCD opening
  const pocketOuter = makeRoundedRectShape(1.76, 1.78, 0.14);
  const pocketHole = makeRoundedRectShape(1.70, 1.72, 0.12);
  pocketOuter.holes.push(pocketHole);
  const pocketLip = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pocketOuter, { depth: 0.04, bevelEnabled: false, curveSegments: 14 }),
    new THREE.MeshStandardMaterial({ color: "#cfc3b0", roughness: 0.72, metalness: 0.0 })
  );
  pocketLip.position.set(0, 0.24, 0.56);
  deviceGroup.add(pocketLip);

  const coverShape = makeRoundedRectShape(1.70, 1.72, 0.12);
  const coverGeo = new THREE.ShapeGeometry(coverShape, 12);
  const coverMat = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    transparent: true,
    opacity: 0.075,
    roughness: 0.05,
    metalness: 0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    depthWrite: false
  });
  const coverMesh = new THREE.Mesh(coverGeo, coverMat);
  coverMesh.position.set(0, 0.24, 0.61);
  deviceGroup.add(coverMesh);

  // 6. Real 3D Physical Plastic Buttons (A = Cream, B = Butter Yellow, C = Fresh Mint)
  const btnConfigs = [
    { key: "a", id: "tamaBtnA", x: -0.58, y: -1.32, z: 0.50, color: "#f8f4ec", rim: "#e2d6c8" },
    { key: "b", id: "tamaBtnB", x: 0.0, y: -1.38, z: 0.53, color: "#ebd58e", rim: "#cbb36a" },
    { key: "c", id: "tamaBtnC", x: 0.58, y: -1.32, z: 0.50, color: "#b9d8c8", rim: "#8bb59e" }
  ];

  const btnNodes = {};
  const socketMat = new THREE.MeshStandardMaterial({
    color: "#e6dbc4",
    roughness: 0.55,
    metalness: 0.02
  });

  btnConfigs.forEach((cfg) => {
    const holder = new THREE.Group();
    holder.position.set(cfg.x, cfg.y, cfg.z);
    // Slight inward tilt matching the curved lower shell surface
    holder.rotation.x = 0.24;
    holder.rotation.y = cfg.x * 0.14;
    deviceGroup.add(holder);

    // Outer recessed socket ring
    const socket = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.026, 14, 32), socketMat);
    socket.castShadow = false;
    socket.receiveShadow = true;
    holder.add(socket);

    // Contact shadow disc under dome
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.185, 24),
      new THREE.MeshBasicMaterial({ color: "#617a68", transparent: true, opacity: 0.22, depthWrite: false })
    );
    shadowDisc.position.z = 0.004;
    holder.add(shadowDisc);

    // Convex 3D PBR plastic dome
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: cfg.color,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.92,
      iridescence: 0.22,
      clearcoatRoughness: 0.16,
      sheen: 0.22,
      sheenColor: new THREE.Color("#f8f4ec"),
      reflectivity: 0.72
    });
    const domeGeo = new THREE.SphereGeometry(0.168, 28, 20);
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.scale.set(1, 1, 0.52);
    dome.position.z = 0.032;
    dome.castShadow = true;
    dome.receiveShadow = true;
    holder.add(dome);

    // Subtle rim bevel around dome base
    const rimMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.162, 0.014, 10, 28),
      new THREE.MeshStandardMaterial({ color: cfg.rim, roughness: 0.42 })
    );
    rimMesh.position.z = 0.012;
    holder.add(rimMesh);

    btnNodes[cfg.key] = { holder, dome, shadowDisc, id: cfg.id, baseZ: 0.032 };
  });

  let pressTimer = { a: 0, b: 0, c: 0 };
  function pressButton(key) {
    if (key in pressTimer) pressTimer[key] = 1;
  }

  const projVec = new THREE.Vector3();
  function syncButtonOverlays() {
    const parent = canvasEl.parentElement;
    if (!parent) return;
    const canvasRect = canvasEl.getBoundingClientRect();
    const parentRect = parent.getBoundingClientRect();
    if (canvasRect.width <= 0 || canvasRect.height <= 0) return;

    btnConfigs.forEach((cfg) => {
      const btnEl = document.getElementById(cfg.id);
      const node = btnNodes[cfg.key];
      if (!btnEl || !node) return;
      node.holder.getWorldPosition(projVec);
      projVec.project(camera);
      const cx = (projVec.x * 0.5 + 0.5) * canvasRect.width + (canvasRect.left - parentRect.left);
      const cy = (-projVec.y * 0.5 + 0.5) * canvasRect.height + (canvasRect.top - parentRect.top);
      btnEl.style.left = `${cx}px`;
      btnEl.style.top = `${cy}px`;
    });
  }

  function resize() {
    const parent = canvasEl.parentElement;
    if (!parent) return;
    const w = Math.max(parent.clientWidth, 200);
    const h = Math.max(parent.clientHeight, 200);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  if (ro && canvasEl.parentElement) ro.observe(canvasEl.parentElement);
  resize();

  function update(dt, elapsed) {
    // Subtle 3/4 product photography angle + gentle breathing sway
    deviceGroup.rotation.y = -0.05 + Math.sin(elapsed * 0.55) * 0.025;
    deviceGroup.rotation.x = 0.02 + Math.cos(elapsed * 0.45) * 0.012;

    // Subtle dangling physics sway for the mini basketball keychain
    keychainPivot.rotation.z = Math.sin(elapsed * 1.8) * 0.06 - 0.05;
    miniBall.rotation.y = 0.5 + Math.sin(elapsed * 1.1) * 0.25;

    // Physical button press-down & spring-back animation
    ["a", "b", "c"].forEach((k) => {
      const node = btnNodes[k];
      if (!node) return;
      if (pressTimer[k] > 0) {
        pressTimer[k] = Math.max(0, pressTimer[k] - dt * 5.2);
      }
      const p = Math.sin(pressTimer[k] * Math.PI);
      node.dome.position.z = node.baseZ - p * 0.028;
      node.shadowDisc.scale.setScalar(1 - p * 0.14);
      node.shadowDisc.material.opacity = 0.22 + p * 0.14;
    });

    deviceGroup.updateMatrixWorld(true);
    syncButtonOverlays();
    renderer.render(scene, camera);
  }

  return {
    supported: true,
    pressButton,
    resize,
    update
  };
}
