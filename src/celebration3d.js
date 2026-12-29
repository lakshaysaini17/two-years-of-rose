import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Interactive 3D Heart-Locket Celebration Scene:
 * - Sculpted 3D Crystal-Line Heart with glowing rose & gold contours
 * - Her 6 portrait photos (9:16 uncropped) floating & revolving INSIDE the 3D Heart
 * - Orbiting "Happy 2 Years, Rose · 30 Dec · Love, MAALIK" ribbon
 * - Launchable 3D line-burst Fireworks + tap-to-inspect 3D photo frames
 */
export function mountCelebrationScene(canvas, photos, onSelectPhoto) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
  camera.position.set(0.25, 0.35, 6.7);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.minDistance = 2.6;
  controls.maxDistance = 10.5;
  controls.target.set(0, 0.08, 0);

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(rect.width, 280);
    const h = Math.max(rect.height, 300);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);

  const root = new THREE.Group();
  scene.add(root);

  // --- Outer 3D Crystal-Line Heart Cage ---
  const heartGroup = new THREE.Group();
  heartGroup.position.y = 0.14;
  root.add(heartGroup);

  const cDeep = new THREE.Color('#a61444');
  const cMid = new THREE.Color('#ff5d8f');
  const cGold = new THREE.Color('#ffe09e');

  const heartMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const layers = 15;
  const steps = 110;
  const baseHeartScale = 0.116;
  const maxZDepth = 1.05;

  for (let l = 0; l < layers; l++) {
    const zNorm = (l / (layers - 1)) * 2 - 1;
    const profileScale = Math.sqrt(Math.max(0.12, 1 - zNorm * zNorm));
    const scale = baseHeartScale * profileScale;
    const zDepth = zNorm * maxZDepth;

    const positions = new Float32Array((steps + 1) * 3);
    const colors = new Float32Array((steps + 1) * 3);
    const tmp = new THREE.Color();

    for (let s = 0; s <= steps; s++) {
      const t = (s / steps) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t);

      positions[s * 3] = hx * scale;
      positions[s * 3 + 1] = hy * scale;
      positions[s * 3 + 2] = zDepth;

      const edgeGlow = 1 - Math.abs(zNorm);
      tmp.copy(cDeep).lerp(cMid, 0.35 + 0.65 * edgeGlow).lerp(cGold, Math.pow(edgeGlow, 2) * 0.6);
      colors[s * 3] = tmp.r;
      colors[s * 3 + 1] = tmp.g;
      colors[s * 3 + 2] = tmp.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    heartGroup.add(new THREE.Line(geo, heartMat));
  }

  // Meridian ribs on the outer heart shell
  const meridianSamples = 20;
  for (let m = 0; m < meridianSamples; m++) {
    const t = (m / meridianSamples) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);

    const pts = [];
    const cols = [];
    const tmp = new THREE.Color();
    for (let l = 0; l < layers; l++) {
      const zNorm = (l / (layers - 1)) * 2 - 1;
      const profileScale = Math.sqrt(Math.max(0.12, 1 - zNorm * zNorm));
      const scale = baseHeartScale * profileScale;
      pts.push(hx * scale, hy * scale, zNorm * maxZDepth);
      tmp.copy(cMid).lerp(cGold, (1 - Math.abs(zNorm)) * 0.55);
      cols.push(tmp.r, tmp.g, tmp.b);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    heartGroup.add(new THREE.Line(geo, heartMat));
  }

  // --- Floating 9:16 Portrait Photo Frames INSIDE the 3D Heart ---
  const photoCarousel = new THREE.Group();
  photoCarousel.position.y = 0.08;
  root.add(photoCarousel);

  const textureLoader = new THREE.TextureLoader();
  const frameWidth = 0.48;
  const frameHeight = 0.85; // 9:16 exact portrait aspect!
  const orbitRadius = 0.72;
  const photoMeshes = [];

  const borderMat = new THREE.LineBasicMaterial({
    color: '#ffe09e',
    transparent: true,
    opacity: 0.9,
  });

  const frameBorderPts = [
    new THREE.Vector3(-frameWidth / 2 - 0.02, -frameHeight / 2 - 0.02, 0.005),
    new THREE.Vector3(frameWidth / 2 + 0.02, -frameHeight / 2 - 0.02, 0.005),
    new THREE.Vector3(frameWidth / 2 + 0.02, frameHeight / 2 + 0.02, 0.005),
    new THREE.Vector3(-frameWidth / 2 - 0.02, frameHeight / 2 + 0.02, 0.005),
    new THREE.Vector3(-frameWidth / 2 - 0.02, -frameHeight / 2 - 0.02, 0.005),
  ];
  const borderGeo = new THREE.BufferGeometry().setFromPoints(frameBorderPts);

  photos.forEach((photo, idx) => {
    const angle = (idx / photos.length) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.position.set(
      Math.sin(angle) * orbitRadius,
      Math.sin(angle * 2) * 0.14,
      Math.cos(angle) * orbitRadius,
    );
    holder.rotation.y = angle;
    photoCarousel.add(holder);

    const tex = textureLoader.load(photo.src);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const cardGeo = new THREE.PlaneGeometry(frameWidth, frameHeight);
    const cardMat = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
    });
    const cardMesh = new THREE.Mesh(cardGeo, cardMat);
    cardMesh.userData = { photoIndex: idx };
    holder.add(cardMesh);
    photoMeshes.push(cardMesh);

    const frontOutline = new THREE.Line(borderGeo, borderMat);
    const backOutline = new THREE.Line(borderGeo, borderMat);
    backOutline.position.z = -0.01;
    holder.add(frontOutline, backOutline);
  });

  // --- Orbiting Anniversary Ribbon ---
  function createRibbon() {
    const canvas2d = document.createElement('canvas');
    canvas2d.width = 2048;
    canvas2d.height = 128;
    const ctx = canvas2d.getContext('2d');
    ctx.clearRect(0, 0, canvas2d.width, canvas2d.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 600 46px "Georgia", system-ui, serif';
    ctx.shadowColor = '#ff7da8';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#fff0f5';
    ctx.fillText(
      'Happy 2 Years, Rose  ·  30 Dec  ·  730+ Days  ·  Love, MAALIK',
      canvas2d.width / 2,
      canvas2d.height / 2,
    );
    const tex = new THREE.CanvasTexture(canvas2d);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    const segs = 96;
    const r = 2.28;
    const span = Math.PI * 1.25;
    const start = -span * 0.5;
    const halfH = 0.23;
    const pos = [];
    const uv = [];
    const idx = [];

    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const th = start + u * span;
      const x = r * Math.sin(th);
      const z = r * Math.cos(th);
      const y = -0.68 + Math.sin(u * Math.PI) * 0.16;
      pos.push(x, y + halfH, z, x, y - halfH, z);
      uv.push(u, 1, u, 0);
      if (i < segs) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.96,
        side: THREE.FrontSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    mesh.rotation.set(0.14, 0, -0.06);
    return mesh;
  }

  const ribbon = createRibbon();
  root.add(ribbon);

  // --- Tap on 3D Photo Card inside Heart ---
  const raycaster = new THREE.Raycaster();
  const downPos = new THREE.Vector2();
  let downTime = 0;

  canvas.addEventListener('pointerdown', (e) => {
    downPos.set(e.clientX, e.clientY);
    downTime = performance.now();
  });

  canvas.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist > 8 || performance.now() - downTime > 380) return;

    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(photoMeshes, false);
    if (hits.length > 0 && typeof onSelectPhoto === 'function') {
      onSelectPhoto(hits[0].object.userData.photoIndex);
    }
  });

  // --- Fireworks Starburst Pool ---
  const bursts = [];
  const paletteColors = ['#ff5d8f', '#ffe09e', '#ffb3c6', '#ffd1f7', '#9bf6ff'];

  function launchFirework(origin = null) {
    const center =
      origin ||
      new THREE.Vector3(
        (Math.random() - 0.5) * 3.8,
        0.55 + Math.random() * 1.45,
        (Math.random() - 0.5) * 1.6,
      );
    const rays = 28;
    const positions = new Float32Array(rays * 6);
    const velocities = [];
    const colHex = paletteColors[Math.floor(Math.random() * paletteColors.length)];

    for (let i = 0; i < rays; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const speed = 1.25 + Math.random() * 1.35;
      velocities.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed,
          Math.sin(phi) * Math.sin(theta) * speed,
        ),
      );
      positions[i * 6] = center.x;
      positions[i * 6 + 1] = center.y;
      positions[i * 6 + 2] = center.z;
      positions[i * 6 + 3] = center.x;
      positions[i * 6 + 4] = center.y;
      positions[i * 6 + 5] = center.z;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: colHex,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lines = new THREE.LineSegments(geo, mat);
    scene.add(lines);

    bursts.push({
      lines,
      geo,
      mat,
      center,
      velocities,
      age: 0,
      maxAge: 1.55,
    });
  }

  let autoPlay = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rafId = 0;
  let prev = performance.now();
  let phase = 0;
  let disposed = false;

  function tick(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(tick);
    const dt = Math.min((now - prev) / 1000, 0.05);
    prev = now;

    if (autoPlay) {
      phase += dt;
      heartGroup.rotation.y += dt * 0.34;
      photoCarousel.rotation.y -= dt * 0.42;
      const pulse = 1 + Math.sin(phase * 3.0) * 0.035;
      heartGroup.scale.setScalar(pulse);
      ribbon.rotation.y -= dt * 0.24;
    }

    for (let b = bursts.length - 1; b >= 0; b--) {
      const burst = bursts[b];
      burst.age += dt;
      const t = burst.age / burst.maxAge;
      if (t >= 1) {
        scene.remove(burst.lines);
        burst.geo.dispose();
        burst.mat.dispose();
        bursts.splice(b, 1);
        continue;
      }

      const posAttr = burst.geo.getAttribute('position');
      const drag = Math.pow(0.28, t);
      const gravity = -0.55 * burst.age * burst.age;
      for (let i = 0; i < burst.velocities.length; i++) {
        const v = burst.velocities[i];
        const headT = burst.age * drag;
        const tailT = Math.max(0, (burst.age - 0.14) * drag);
        const hx = burst.center.x + v.x * headT;
        const hy = burst.center.y + v.y * headT + gravity;
        const hz = burst.center.z + v.z * headT;
        const tx = burst.center.x + v.x * tailT;
        const ty = burst.center.y + v.y * tailT + gravity * 0.7;
        const tz = burst.center.z + v.z * tailT;

        posAttr.setXYZ(i * 2, tx, ty, tz);
        posAttr.setXYZ(i * 2 + 1, hx, hy, hz);
      }
      posAttr.needsUpdate = true;
      burst.mat.opacity = Math.max(0, 1 - Math.pow(t, 1.4));
    }

    controls.update();
    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(tick);

  return {
    launchFirework,
    launchGrandSalute() {
      launchFirework(new THREE.Vector3(-1.3, 1.1, 0.2));
      setTimeout(() => !disposed && launchFirework(new THREE.Vector3(1.3, 1.25, -0.2)), 240);
      setTimeout(() => !disposed && launchFirework(new THREE.Vector3(0, 1.55, 0.4)), 480);
    },
    setAutoPlay(val) {
      autoPlay = val;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
    },
  };
}
