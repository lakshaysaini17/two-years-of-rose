import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Interactive 3D Celebration Scene:
 * - Sculpted 3D Heart formed out of nested luminous parametric line curves
 * - Orbiting "Happy 2 Years Rose · 30 Dec" calligraphic ribbon
 * - Launchable 3D line-burst Fireworks + soft ambient starlight
 */
export function mountCelebrationScene(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
  camera.position.set(0.3, 0.4, 6.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.minDistance = 2.8;
  controls.maxDistance = 10.5;
  controls.target.set(0, 0.1, 0);

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(rect.width, 280);
    const h = Math.max(rect.height, 260);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);

  const root = new THREE.Group();
  scene.add(root);

  // --- 3D Layered Line Heart ---
  const heartGroup = new THREE.Group();
  heartGroup.position.y = 0.15;
  root.add(heartGroup);

  const cDeep = new THREE.Color('#b8184a');
  const cMid = new THREE.Color('#ff5d8f');
  const cGold = new THREE.Color('#ffe09e');

  const heartMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Classic 2D heart curve layered across Z depth slices to sculpt a luminous 3D wireframe heart
  const layers = 15;
  const steps = 110;
  for (let l = 0; l < layers; l++) {
    const zNorm = (l / (layers - 1)) * 2 - 1; // -1 .. +1
    const profileScale = Math.sqrt(Math.max(0.08, 1 - zNorm * zNorm));
    const scale = 0.078 * profileScale;
    const zDepth = zNorm * 0.56;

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
      tmp.copy(cDeep).lerp(cMid, 0.4 + 0.6 * edgeGlow).lerp(cGold, Math.pow(edgeGlow, 2) * 0.55);
      colors[s * 3] = tmp.r;
      colors[s * 3 + 1] = tmp.g;
      colors[s * 3 + 2] = tmp.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    heartGroup.add(new THREE.Line(geo, heartMat));
  }

  // Longitudinal heart meridian ribs connecting front-to-back layers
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
      const profileScale = Math.sqrt(Math.max(0.08, 1 - zNorm * zNorm));
      const scale = 0.078 * profileScale;
      pts.push(hx * scale, hy * scale, zNorm * 0.56);
      tmp.copy(cMid).lerp(cGold, (1 - Math.abs(zNorm)) * 0.5);
      cols.push(tmp.r, tmp.g, tmp.b);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    heartGroup.add(new THREE.Line(geo, heartMat));
  }

  // --- Orbiting Anniversary Text Ribbon ---
  function createRibbon() {
    const canvas2d = document.createElement('canvas');
    canvas2d.width = 2048;
    canvas2d.height = 128;
    const ctx = canvas2d.getContext('2d');
    ctx.clearRect(0, 0, canvas2d.width, canvas2d.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 600 48px "Georgia", system-ui, serif';
    ctx.shadowColor = '#ff7da8';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#fff0f5';
    ctx.fillText(
      'Happy 2 Years, Rose  ·  30 Dec  ·  730+ Days of Us  ·  Forever & Counting',
      canvas2d.width / 2,
      canvas2d.height / 2,
    );
    const tex = new THREE.CanvasTexture(canvas2d);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    const segs = 96;
    const r = 1.92;
    const span = Math.PI * 1.25;
    const start = -span * 0.5;
    const halfH = 0.22;
    const pos = [];
    const uv = [];
    const idx = [];

    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const th = start + u * span;
      const x = r * Math.sin(th);
      const z = r * Math.cos(th);
      const y = -0.15 + Math.sin(u * Math.PI) * 0.14;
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
    mesh.rotation.set(0.16, 0, -0.08);
    return mesh;
  }

  const ribbon = createRibbon();
  root.add(ribbon);

  // --- Fireworks Starburst Pool ---
  const bursts = [];
  const paletteColors = ['#ff5d8f', '#ffe09e', '#ffb3c6', '#ffd1f7', '#9bf6ff'];

  function launchFirework(origin = null) {
    const center =
      origin ||
      new THREE.Vector3(
        (Math.random() - 0.5) * 3.4,
        0.5 + Math.random() * 1.4,
        (Math.random() - 0.5) * 1.6,
      );
    const rays = 26;
    const positions = new Float32Array(rays * 6);
    const velocities = [];
    const colHex = paletteColors[Math.floor(Math.random() * paletteColors.length)];

    for (let i = 0; i < rays; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 1.3;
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
      heartGroup.rotation.y += dt * 0.45;
      const pulse = 1 + Math.sin(phase * 3.1) * 0.045;
      heartGroup.scale.setScalar(pulse);
      ribbon.rotation.y -= dt * 0.28;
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
      launchFirework(new THREE.Vector3(-1.2, 1.1, 0.2));
      setTimeout(() => !disposed && launchFirework(new THREE.Vector3(1.2, 1.25, -0.2)), 240);
      setTimeout(() => !disposed && launchFirework(new THREE.Vector3(0, 1.5, 0.4)), 480);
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
