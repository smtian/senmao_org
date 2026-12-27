import * as THREE from 'three';
import { getCappedDpr, useLightRendering } from '../lib/motion';

export interface DnaHelixController {
  destroy: () => void;
}

function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createSporeTexture(): THREE.CanvasTexture {
  const size = 64;
  const texCanvas = document.createElement('canvas');
  texCanvas.width = size;
  texCanvas.height = size;
  const ctx = texCanvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
    grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.18)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(texCanvas);
  texture.needsUpdate = true;
  return texture;
}

export function mountDnaHelix(container: HTMLElement): DnaHelixController {
  const fallbackSvg = container.querySelector<HTMLElement | SVGElement>('#dna-fallback-svg');

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.opacity = '0';
  canvas.style.transition = 'opacity 400ms var(--ease-editorial, cubic-bezier(0.22, 1, 0.36, 1))';
  canvas.style.pointerEvents = 'none';
  container.appendChild(canvas);

  let width = container.clientWidth || 400;
  let height = container.clientHeight || 360;

  const light = useLightRendering();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: light ? 'low-power' : 'high-performance',
  });
  renderer.setClearColor(0x08090b, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(getCappedDpr());
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
  camera.position.set(0, 0, 8.6);
  camera.lookAt(0, 0, 0);

  // Soft, diffused studio lighting — crisp matte form with zero harsh specular glare
  const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x1e242c, 1.15);
  const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
  keyLight.position.set(3.5, 5.5, 6);
  const rimLight = new THREE.DirectionalLight(0xa6d8dc, 0.45);
  rimLight.position.set(-4.5, 1.5, -4);
  scene.add(hemiLight, keyLight, rimLight);

  const tiltGroup = new THREE.Group();
  const helixRoot = new THREE.Group();
  helixRoot.rotation.z = -0.36;
  helixRoot.rotation.x = 0.12;
  tiltGroup.add(helixRoot);
  scene.add(tiltGroup);

  // Right-handed B-DNA: 10.5 bp/turn, ~140 deg antiparallel offset -> major & minor grooves
  const bpCount = 28;
  const rise = 0.24;
  const radius = 1.02;
  const twistPerBp = (Math.PI * 2) / 10.5;
  const grooveOffset = (140 * Math.PI) / 180;
  const halfSpan = ((bpCount - 1) * rise) / 2;

  const leadPoints: THREE.Vector3[] = [];
  const lagPoints: THREE.Vector3[] = [];
  for (let i = 0; i < bpCount; i++) {
    const y = i * rise - halfSpan;
    const angle = i * twistPerBp;
    leadPoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    lagPoints.push(
      new THREE.Vector3(
        Math.cos(angle + grooveOffset) * radius,
        y,
        Math.sin(angle + grooveOffset) * radius
      )
    );
  }

  const leadCurve = new THREE.CatmullRomCurve3(leadPoints);
  const lagCurve = new THREE.CatmullRomCurve3(lagPoints);

  const leadMat = new THREE.MeshStandardMaterial({
    color: 0xd6e6ea,
    roughness: 0.78,
    metalness: 0.04,
    transparent: true,
    opacity: 0.94,
  });

  const lagMat = new THREE.MeshStandardMaterial({
    color: 0x7b919c,
    roughness: 0.82,
    metalness: 0.04,
    transparent: true,
    opacity: 0.86,
  });

  const leadTube = new THREE.Mesh(new THREE.TubeGeometry(leadCurve, light ? 112 : 168, 0.064, light ? 10 : 14, false), leadMat);
  const lagTube = new THREE.Mesh(new THREE.TubeGeometry(lagCurve, light ? 112 : 168, 0.064, light ? 10 : 14, false), lagMat);
  helixRoot.add(leadTube, lagTube);

  // Matte ceramic phosphate nodes (InstancedMesh)
  const nodeGeo = new THREE.SphereGeometry(0.088, 14, 12);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.75,
    metalness: 0.03,
    transparent: true,
    opacity: 0.94,
  });
  const nodeMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, bpCount * 2);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < bpCount; i++) {
    const lp = leadPoints[i]!;
    const gp = lagPoints[i]!;
    dummy.position.copy(lp);
    dummy.scale.setScalar(1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    nodeMesh.setMatrixAt(i * 2, dummy.matrix);

    dummy.position.copy(gp);
    dummy.updateMatrix();
    nodeMesh.setMatrixAt(i * 2 + 1, dummy.matrix);
  }
  nodeMesh.instanceMatrix.needsUpdate = true;
  helixRoot.add(nodeMesh);

  // Split base-pair rungs with central H-bond gap
  const rungGeo = new THREE.CylinderGeometry(0.028, 0.028, 1, 10);
  const rungMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.02,
    transparent: true,
    opacity: 0.86,
  });
  const rungMesh = new THREE.InstancedMesh(rungGeo, rungMat, bpCount * 2);

  const upVec = new THREE.Vector3(0, 1, 0);
  const mid = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const segStart = new THREE.Vector3();
  const segEnd = new THREE.Vector3();
  const segMid = new THREE.Vector3();
  const segVec = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const gapHalf = 0.09;

  for (let i = 0; i < bpCount; i++) {
    const lp = leadPoints[i]!;
    const gp = lagPoints[i]!;
    mid.addVectors(lp, gp).multiplyScalar(0.5);
    dir.subVectors(gp, lp).normalize();

    // First half-rung: lead strand -> mid - gap
    segStart.copy(lp);
    segEnd.copy(mid).addScaledVector(dir, -gapHalf);
    segVec.subVectors(segEnd, segStart);
    const lenA = Math.max(0.05, segVec.length());
    segMid.addVectors(segStart, segEnd).multiplyScalar(0.5);
    quat.setFromUnitVectors(upVec, segVec.clone().normalize());
    dummy.position.copy(segMid);
    dummy.quaternion.copy(quat);
    dummy.scale.set(1, lenA, 1);
    dummy.updateMatrix();
    rungMesh.setMatrixAt(i * 2, dummy.matrix);

    // Second half-rung: mid + gap -> lag strand
    segStart.copy(mid).addScaledVector(dir, gapHalf);
    segEnd.copy(gp);
    segVec.subVectors(segEnd, segStart);
    const lenB = Math.max(0.05, segVec.length());
    segMid.addVectors(segStart, segEnd).multiplyScalar(0.5);
    quat.setFromUnitVectors(upVec, segVec.clone().normalize());
    dummy.position.copy(segMid);
    dummy.quaternion.copy(quat);
    dummy.scale.set(1, lenB, 1);
    dummy.updateMatrix();
    rungMesh.setMatrixAt(i * 2 + 1, dummy.matrix);
  }
  rungMesh.instanceMatrix.needsUpdate = true;
  helixRoot.add(rungMesh);

  // Delicate architectural filaments
  const hyphaeSpecs: Array<{
    pts: Array<[number, number, number]>;
    radius: number;
    accent: 'cyan' | 'amber' | 'slate';
  }> = [
    {
      pts: [[0.92, 0.45, 0.4], [1.42, 0.86, 0.18], [1.78, 1.38, -0.22], [2.04, 1.72, -0.45]],
      radius: 0.013,
      accent: 'cyan',
    },
    {
      pts: [[1.42, 0.86, 0.18], [1.86, 0.72, 0.42], [2.22, 0.9, 0.36]],
      radius: 0.01,
      accent: 'amber',
    },
    {
      pts: [[-0.95, -0.35, -0.3], [-1.52, -0.78, -0.14], [-1.92, -1.28, 0.24], [-2.12, -1.78, 0.48]],
      radius: 0.014,
      accent: 'slate',
    },
    {
      pts: [[-1.52, -0.78, -0.14], [-1.98, -0.48, -0.42], [-2.26, -0.32, -0.32]],
      radius: 0.01,
      accent: 'amber',
    },
    {
      pts: [[0.78, -1.18, 0.56], [1.34, -1.52, 0.32], [1.82, -1.68, -0.12]],
      radius: 0.011,
      accent: 'cyan',
    },
  ];

  const tipGeo = new THREE.SphereGeometry(0.036, 10, 8);
  const hyphaeMats: THREE.MeshStandardMaterial[] = [];
  const tipEntries: Array<{ mat: THREE.MeshBasicMaterial; accent: 'cyan' | 'amber' | 'slate' }> = [];
  for (const spec of hyphaeSpecs) {
    const curve = new THREE.CatmullRomCurve3(spec.pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const mat = new THREE.MeshStandardMaterial({
      color: 0x94a6b0,
      roughness: 0.85,
      transparent: true,
      opacity: 0.32,
    });
    hyphaeMats.push(mat);
    helixRoot.add(new THREE.Mesh(new THREE.TubeGeometry(curve, light ? 20 : 32, spec.radius, light ? 6 : 8, false), mat));

    const endPt = spec.pts[spec.pts.length - 1]!;
    const tipMat = new THREE.MeshBasicMaterial({
      color: 0xa6d8dc,
      transparent: true,
      opacity: 0.78,
    });
    tipEntries.push({ mat: tipMat, accent: spec.accent });
    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.position.set(endPt[0], endPt[1], endPt[2]);
    helixRoot.add(tip);
  }

  // Sparse floating particles (procedural CanvasTexture — zero external fetches)
  const sporeCount = 42;
  const rand = createSeededRandom(20261224);
  const sporePositions = new Float32Array(sporeCount * 3);
  const sporeColors = new Float32Array(sporeCount * 3);
  const sporeKind = new Uint8Array(sporeCount);
  const sporeBaseX = new Float32Array(sporeCount);
  const sporeSpeed = new Float32Array(sporeCount);
  const sporePhase = new Float32Array(sporeCount);

  for (let i = 0; i < sporeCount; i++) {
    const theta = rand() * Math.PI * 2;
    const rad = 1.45 + rand() * 1.95;
    const x = Math.cos(theta) * rad;
    const y = (rand() - 0.5) * 6.4;
    const z = Math.sin(theta) * rad * 0.8;
    sporePositions[i * 3] = x;
    sporePositions[i * 3 + 1] = y;
    sporePositions[i * 3 + 2] = z;
    sporeBaseX[i] = x;
    sporeSpeed[i] = 0.08 + rand() * 0.14;
    sporePhase[i] = rand() * Math.PI * 2;

    const choice = rand();
    sporeKind[i] = choice < 0.38 ? 0 : choice < 0.74 ? 1 : 2;
  }

  const sporeGeo = new THREE.BufferGeometry();
  sporeGeo.setAttribute('position', new THREE.BufferAttribute(sporePositions, 3));
  sporeGeo.setAttribute('color', new THREE.BufferAttribute(sporeColors, 3));

  const sporeTex = createSporeTexture();
  const sporeMat = new THREE.PointsMaterial({
    size: 0.13,
    map: sporeTex,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.72,
  });
  const spores = new THREE.Points(sporeGeo, sporeMat);
  tiltGroup.add(spores);

  // Crisp, matte dark & light palettes synchronized with site tokens
  function syncTheme(): void {
    const isLight = document.documentElement.dataset.theme === 'light';
    scene.fog = new THREE.FogExp2(isLight ? 0xf8f9fa : 0x08090b, isLight ? 0.045 : 0.08);
    hemiLight.color.setHex(isLight ? 0xffffff : 0xf4f7fa);
    hemiLight.groundColor.setHex(isLight ? 0xdbe3ea : 0x1a1f27);
    hemiLight.intensity = isLight ? 1.35 : 1.1;
    keyLight.intensity = isLight ? 0.68 : 0.82;
    rimLight.color.setHex(isLight ? 0x5aa3ac : 0xa6d8dc);
    rimLight.intensity = isLight ? 0.35 : 0.45;

    leadMat.color.setHex(isLight ? 0x4b8790 : 0xd6e6ea);
    lagMat.color.setHex(isLight ? 0x9aa7b4 : 0x7a8d98);

    const leadNodeA = new THREE.Color(isLight ? '#34747D' : '#EAF2F5');
    const leadNodeB = new THREE.Color(isLight ? '#6BA0A8' : '#A6D8DC');
    const lagNodeA = new THREE.Color(isLight ? '#8E9CA9' : '#B9C7D0');
    const lagNodeB = new THREE.Color(isLight ? '#B2BEC9' : '#7A8D98');
    for (let i = 0; i < bpCount; i++) {
      nodeMesh.setColorAt(i * 2, i % 2 === 0 ? leadNodeA : leadNodeB);
      nodeMesh.setColorAt(i * 2 + 1, i % 2 === 0 ? lagNodeA : lagNodeB);
    }
    if (nodeMesh.instanceColor) nodeMesh.instanceColor.needsUpdate = true;

    const amberA = new THREE.Color(isLight ? '#C69242' : '#DEC088');
    const amberB = new THREE.Color(isLight ? '#D7B06E' : '#B89D6D');
    const cyanA = new THREE.Color(isLight ? '#5E9DA6' : '#A6D8DC');
    const cyanB = new THREE.Color(isLight ? '#8BBAC1' : '#CFE6EA');
    const slateA = new THREE.Color(isLight ? '#9BA8B5' : '#8EA1AC');
    const slateB = new THREE.Color(isLight ? '#BDC7D1' : '#6A7A85');
    for (let i = 0; i < bpCount; i++) {
      const cA = i % 4 === 0 ? amberA : i % 3 === 0 ? cyanA : slateA;
      const cB = i % 4 === 0 ? amberB : i % 3 === 0 ? cyanB : slateB;
      rungMesh.setColorAt(i * 2, cA);
      rungMesh.setColorAt(i * 2 + 1, cB);
    }
    if (rungMesh.instanceColor) rungMesh.instanceColor.needsUpdate = true;

    for (const mat of hyphaeMats) {
      mat.color.setHex(isLight ? 0x9aa8b4 : 0x8ea0aa);
      mat.opacity = isLight ? 0.34 : 0.28;
    }
    for (const entry of tipEntries) {
      const hex =
        entry.accent === 'amber'
          ? isLight ? 0xc69242 : 0xdec088
          : entry.accent === 'cyan'
            ? isLight ? 0x3f8892 : 0xa6d8dc
            : isLight ? 0x8d9ca8 : 0xc6d3db;
      entry.mat.color.setHex(hex);
      entry.mat.opacity = isLight ? 0.72 : 0.8;
    }

    const pAmber = new THREE.Color(isLight ? '#C89648' : '#DEC088');
    const pCyan = new THREE.Color(isLight ? '#4F949D' : '#A6D8DC');
    const pSilver = new THREE.Color(isLight ? '#98A6B3' : '#DCE4EA');
    const colAttr = sporeGeo.getAttribute('color') as THREE.BufferAttribute;
    const colArr = colAttr.array as Float32Array;
    for (let i = 0; i < sporeCount; i++) {
      const c = sporeKind[i] === 0 ? pAmber : sporeKind[i] === 1 ? pCyan : pSilver;
      colArr[i * 3] = c.r;
      colArr[i * 3 + 1] = c.g;
      colArr[i * 3 + 2] = c.b;
    }
    colAttr.needsUpdate = true;
    sporeMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
    sporeMat.opacity = isLight ? 0.5 : 0.72;
    sporeMat.needsUpdate = true;
  }

  syncTheme();

  // State & lifecycle
  let destroyed = false;
  let inView = true;
  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;

  // Render first frame before crossfading SVG -> Canvas
  renderer.render(scene, camera);
  container.dataset.renderer = 'webgl';
  canvas.style.opacity = '1';
  if (fallbackSvg) {
    fallbackSvg.style.opacity = '0';
  }

  const finePointer = window.matchMedia('(pointer: fine)').matches;

  function onPointerMove(e: PointerEvent): void {
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    // Smooth gentle micro-tilt capped at ±6 deg (±0.105 rad)
    targetTiltY = nx * 0.105;
    targetTiltX = ny * 0.105;
  }

  function onPointerLeave(): void {
    targetTiltX = 0;
    targetTiltY = 0;
  }

  function startLoop(): void {
    if (destroyed || rafId !== 0 || !inView || document.hidden) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop(): void {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function tick(now: number): void {
    rafId = 0;
    if (destroyed || !inView || document.hidden) return;

    if (light && now - lastTime < 32) {
      rafId = window.requestAnimationFrame(tick);
      return;
    }
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    helixRoot.rotation.y += 0.08 * dt;
    tiltGroup.rotation.x += (targetTiltX - tiltGroup.rotation.x) * Math.min(1, dt * 3.5);
    tiltGroup.rotation.y += (targetTiltY - tiltGroup.rotation.y) * Math.min(1, dt * 3.5);

    const posAttr = sporeGeo.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < sporeCount; i++) {
      let y = (arr[i * 3 + 1] ?? 0) + (sporeSpeed[i] ?? 0.1) * dt;
      if (y > 3.2) y = -3.2;
      arr[i * 3 + 1] = y;
      arr[i * 3] = (sporeBaseX[i] ?? 0) + Math.sin(elapsed * 0.55 + (sporePhase[i] ?? 0)) * 0.12;
    }
    posAttr.needsUpdate = true;

    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(tick);
  }

  const resizeObserver = new ResizeObserver(() => {
    if (destroyed) return;
    if (width === container.clientWidth && height === container.clientHeight &&
        renderer.getPixelRatio() === getCappedDpr()) return;
    width = container.clientWidth || width;
    height = container.clientHeight || height;
    if (width <= 0 || height <= 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getCappedDpr());
    renderer.setSize(width, height, false);
  });
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
      if (inView) {
        startLoop();
      } else {
        stopLoop();
      }
    },
    { rootMargin: '0px' }
  );
  intersectionObserver.observe(container);

  function onVisibilityChange(): void {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  }

  function destroy(): void {
    if (destroyed) return;
    destroyed = true;
    stopLoop();
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('senmao:theme-change', syncTheme);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    if (finePointer) {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    }

    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
        mesh.geometry.dispose();
        disposedGeos.add(mesh.geometry);
      }
      if (mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          if (!disposedMats.has(mat)) {
            mat.dispose();
            disposedMats.add(mat);
          }
        }
      }
    });
    sporeTex.dispose();
    renderer.dispose();
    canvas.remove();
    if (fallbackSvg) {
      fallbackSvg.style.opacity = '1';
    }
    container.dataset.renderer = 'svg';
  }

  function onContextLost(e: Event): void {
    e.preventDefault();
    destroy();
  }

  canvas.addEventListener('webglcontextlost', onContextLost);
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('senmao:theme-change', syncTheme);
  if (finePointer) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
  }

  startLoop();

  return { destroy };
}
