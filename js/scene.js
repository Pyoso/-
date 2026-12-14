import * as THREE from "three";

function makeWoodFloorTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e3c39b";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? "rgba(255,255,255,0.08)" : "rgba(155,112,68,0.08)";
    ctx.fillRect(0, y, 256, 31);
    ctx.fillStyle = "rgba(135,96,56,0.16)";
    ctx.fillRect(0, y + 31, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBasketballTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e6854d";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#6e381b";
  ctx.lineWidth = 4;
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

function makePosterTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 160;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff9ed";
  ctx.fillRect(0, 0, 128, 160);
  ctx.fillStyle = "#6ad1ad";
  ctx.fillRect(14, 18, 100, 94);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 26, 84, 78);
  ctx.beginPath();
  ctx.arc(64, 65, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#5c4537";
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("COURTSIDE", 64, 136);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCourtsideScene(initialContainer) {
  let container = initialContainer;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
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
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = "courtside-3d-canvas";

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#fff8e9");
  scene.fog = new THREE.Fog("#fff8e9", 8, 16);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
  camera.position.set(0, 1.38, 4.48);
  camera.lookAt(0, 1.06, 0);

  // Warm Pastel Lighting
  const hemi = new THREE.HemisphereLight("#fffaf0", "#d9bc9b", 1.15);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight("#fff6df", 1.25);
  sunLight.position.set(-2.6, 4.2, 3.6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 14;
  sunLight.shadow.camera.left = -2.4;
  sunLight.shadow.camera.right = 2.4;
  sunLight.shadow.camera.top = 2.8;
  sunLight.shadow.camera.bottom = -0.5;
  sunLight.shadow.bias = -0.001;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight("#ffd9e4", 0.45);
  rimLight.position.set(2.5, 2.2, -2.0);
  scene.add(rimLight);

  // 3D Cozy Player's Room
  const room = new THREE.Group();
  scene.add(room);

  // Floor & Back Wall
  const floorMat = new THREE.MeshStandardMaterial({
    map: makeWoodFloorTexture(),
    roughness: 0.78,
    metalness: 0.02
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  room.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({
    color: "#fff8e9",
    roughness: 0.92
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), wallMat);
  backWall.position.set(0, 3, -1.7);
  backWall.receiveShadow = true;
  room.add(backWall);

  // Baseboard
  const trimMat = new THREE.MeshStandardMaterial({ color: "#e5d5bc", roughness: 0.85 });
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(10, 0.14, 0.06), trimMat);
  baseboard.position.set(0, 0.07, -1.68);
  room.add(baseboard);

  // Pastel Mint Rug
  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.2, 0.02, 48),
    new THREE.MeshStandardMaterial({ color: "#d9efe0", roughness: 0.95 })
  );
  rug.position.set(0, 0.01, 0.08);
  rug.receiveShadow = true;
  room.add(rug);

  // Sunlit Window + Curtains (Left)
  const winGroup = new THREE.Group();
  winGroup.position.set(-1.18, 1.82, -1.66);
  const winGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 1.05),
    new THREE.MeshBasicMaterial({ color: "#d5effc" })
  );
  winGroup.add(winGlass);
  const frameMat = new THREE.MeshStandardMaterial({ color: "#fffaf0", roughness: 0.65 });
  const frameBars = [
    [0.98, 0.07, 0.05, 0, 0.54, 0.02],
    [0.98, 0.07, 0.05, 0, -0.54, 0.02],
    [0.07, 1.12, 0.05, -0.47, 0, 0.02],
    [0.07, 1.12, 0.05, 0.47, 0, 0.02],
    [0.04, 1.05, 0.04, 0, 0, 0.02],
    [0.92, 0.04, 0.04, 0, 0, 0.02]
  ];
  frameBars.forEach(([w, h, d, x, y, z]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
    bar.position.set(x, y, z);
    winGroup.add(bar);
  });
  const curtainMat = new THREE.MeshStandardMaterial({ color: "#a8dcc0", roughness: 0.88 });
  [-0.44, 0.44].forEach((cx) => {
    const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.14, 16), curtainMat);
    curtain.position.set(cx, -0.02, 0.06);
    curtain.scale.set(1, 1, 0.55);
    winGroup.add(curtain);
  });
  room.add(winGroup);

  // Framed Court Poster (Center-Right)
  const poster = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.68, 0.03),
    new THREE.MeshStandardMaterial({ map: makePosterTexture(), roughness: 0.7 })
  );
  poster.position.set(0.95, 2.02, -1.67);
  room.add(poster);

  // Wall Shelf & Trophy (Right)
  const shelf = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.06, 0.24),
    new THREE.MeshStandardMaterial({ color: "#d5b084", roughness: 0.72 })
  );
  shelf.position.set(1.06, 1.48, -1.56);
  shelf.castShadow = true;
  room.add(shelf);

  const trophyMat = new THREE.MeshStandardMaterial({ color: "#f5cb4c", roughness: 0.32, metalness: 0.45 });
  const trophyCup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.04, 0.14, 16), trophyMat);
  trophyCup.position.set(0.92, 1.62, -1.54);
  const trophyBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.05, 16), new THREE.MeshStandardMaterial({ color: "#8c6239", roughness: 0.7 }));
  trophyBase.position.set(0.92, 1.535, -1.54);
  room.add(trophyCup, trophyBase);

  // Floor Cushion & 3D Basketball (Left)
  const cushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.35, 0.12, 24),
    new THREE.MeshStandardMaterial({ color: "#f6d96b", roughness: 0.88 })
  );
  cushion.position.set(-1.05, 0.06, -0.68);
  cushion.castShadow = true;
  cushion.receiveShadow = true;
  room.add(cushion);

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 24, 24),
    new THREE.MeshStandardMaterial({ map: makeBasketballTexture(), roughness: 0.62 })
  );
  ball.position.set(-0.68, 0.16, -0.58);
  ball.castShadow = true;
  room.add(ball);

  // Potted Plant (Right Floor)
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.12, 0.26, 20),
    new THREE.MeshStandardMaterial({ color: "#e59978", roughness: 0.75 })
  );
  pot.position.set(1.08, 0.13, -0.78);
  pot.castShadow = true;
  room.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: "#74c79d", roughness: 0.68 });
  [
    [0, 0.36, 0, 0, 0],
    [-0.08, 0.32, 0.03, 0.4, 0.2],
    [0.08, 0.32, -0.02, -0.4, -0.2]
  ].forEach(([lx, ly, lz, rz, rx]) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), leafMat);
    leaf.scale.set(0.75, 1.55, 0.45);
    leaf.position.set(1.08 + lx, ly, -0.78 + lz);
    leaf.rotation.set(rx, 0, rz);
    leaf.castShadow = true;
    room.add(leaf);
  });

  function mount(targetEl) {
    if (!targetEl) return;
    container = targetEl;
    if (renderer.domElement.parentNode !== container) {
      container.prepend(renderer.domElement);
    }
    resize();
  }

  function resize() {
    if (!container) return;
    const w = Math.max(container.clientWidth, 140);
    const h = Math.max(container.clientHeight, 120);
    camera.aspect = w / h;
    // Fit full character (head-to-toe) cleanly in any container aspect ratio
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const zForHeight = 1.34 / Math.tan(halfFov);
    const zForWidth = 0.92 / (Math.tan(halfFov) * Math.max(0.5, camera.aspect));
    camera.position.z = Math.max(4.45, zForHeight, zForWidth);
    camera.position.y = 1.32;
    camera.lookAt(0, 1.04, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;

  function observe(el) {
    if (ro && el) ro.observe(el);
  }

  function render() {
    renderer.render(scene, camera);
  }

  function dispose() {
    if (ro) ro.disconnect();
    renderer.dispose();
  }

  mount(container);

  return {
    supported: true,
    scene,
    camera,
    renderer,
    mount,
    observe,
    resize,
    render,
    dispose
  };
}
