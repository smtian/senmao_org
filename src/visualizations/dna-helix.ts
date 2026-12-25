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
  // Pure neutral Space Black fog — zero green background wash
  scene.fog = new THREE.FogExp2(0x08090b, 0.085);

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
  camera.position.set(0, 0, 8.6);
  camera.lookAt(0, 0, 0);

  // Neutral studio lighting with faint warm spore fill
  const ambientLight = new THREE.AmbientLight(0xdce2e6, 0.35);
  const keyLight = new THREE.DirectionalLight(0xf2f6f8, 1.45);
  keyLight.position.set(4, 6, 6);
  const rimLight = new THREE.DirectionalLight(0xdcece5, 0.95);
  rimLight.position.set(-5, 2, -4);
  const warmFill = new THREE.PointLight(0xe2b970, 0.45, 9);
  warmFill.position.set(2.4, -2.2, 3.2);
  scene.add(ambientLight, keyLight, rimLight, warmFill);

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

  const leadMat = new THREE.MeshPhysicalMaterial({
    color: 0xd0e6dd,
    emissive: 0x354d45,
    emissiveIntensity: 0.24,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.9,
    clearcoatRoughness: 0.18,
    sheen: 0.65,
    sheenColor: new THREE.Color('#DCECE5'),
    transparent: true,
    opacity: 0.9,
  });

  const lagMat = new THREE.MeshPhysicalMaterial({
    color: 0x6f7f74,
    emissive: 0x222c26,
    emissiveIntensity: 0.2,
    roughness: 0.28,
    metalness: 0.05,
    clearcoat: 0.78,
    clearcoatRoughness: 0.22,
    sheen: 0.5,
    sheenColor: new THREE.Color('#9CB5AB'),
    transparent: true,
    opacity: 0.84,
  });

  const leadTube = new THREE.Mesh(new THREE.TubeGeometry(leadCurve, light ? 112 : 168, 0.068, light ? 10 : 14, false), leadMat);
  const lagTube = new THREE.Mesh(new THREE.TubeGeometry(lagCurve, light ? 112 : 168, 0.068, light ? 10 : 14, false), lagMat);
  helixRoot.add(leadTube, lagTube);

  // Phosphate pearl nodes (InstancedMesh)
  const nodeGeo = new THREE.SphereGeometry(0.095, 14, 12);
  const nodeMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.92,
  });
  const nodeMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, bpCount * 2);
  const dummy = new THREE.Object3D();
  const leadNodeA = new THREE.Color('#EDF7F3');
  const leadNodeB = new THREE.Color('#9CB5AB');
  const lagNodeA = new THREE.Color('#C9DAD2');
  const lagNodeB = new THREE.Color('#6F7F74');

  for (let i = 0; i < bpCount; i++) {
    const lp = leadPoints[i]!;
    const gp = lagPoints[i]!;
    dummy.position.copy(lp);
    dummy.scale.setScalar(1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    nodeMesh.setMatrixAt(i * 2, dummy.matrix);
    nodeMesh.setColorAt(i * 2, i % 2 === 0 ? leadNodeA : leadNodeB);

    dummy.position.copy(gp);
    dummy.updateMatrix();
    nodeMesh.setMatrixAt(i * 2 + 1, dummy.matrix);
    nodeMesh.setColorAt(i * 2 + 1, i % 2 === 0 ? lagNodeA : lagNodeB);
  }
  nodeMesh.instanceMatrix.needsUpdate = true;
  if (nodeMesh.instanceColor) nodeMesh.instanceColor.needsUpdate = true;
  helixRoot.add(nodeMesh);

  // Split base-pair rungs with central H-bond gap
  const rungGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 10);
  const rungMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.34,
    metalness: 0.08,
    transparent: true,
    opacity: 0.82,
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

  const amberA = new THREE.Color('#E2B970');
  const amberB = new THREE.Color('#B0966D');
  const opalA = new THREE.Color('#9CB5AB');
  const opalB = new THREE.Color('#DCECE5');
  const sageA = new THREE.Color('#8DA89C');
  const sageB = new THREE.Color('#6F7F74');

  for (let i = 0; i < bpCount; i++) {
    const lp = leadPoints[i]!;
    const gp = lagPoints[i]!;
    mid.addVectors(lp, gp).multiplyScalar(0.5);
    dir.subVectors(gp, lp).normalize();

    const cA = i % 4 === 0 ? amberA : i % 3 === 0 ? opalA : sageA;
    const cB = i % 4 === 0 ? amberB : i % 3 === 0 ? opalB : sageB;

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
    rungMesh.setColorAt(i * 2, cA);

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
    rungMesh.setColorAt(i * 2 + 1, cB);
  }
  rungMesh.instanceMatrix.needsUpdate = true;
  if (rungMesh.instanceColor) rungMesh.instanceColor.needsUpdate = true;
  helixRoot.add(rungMesh);

  // Entwined branching translucent hyphae matching avatar structure
  const hyphaeSpecs: Array<{
    pts: Array<[number, number, number]>;
    radius: number;
    color: number;
    tipColor: number;
  }> = [
    {
      pts: [[0.92, 0.45, 0.4], [1.42, 0.86, 0.18], [1.78, 1.38, -0.22], [2.04, 1.72, -0.45]],
      radius: 0.015,
      color: 0x9cb5ab,
      tipColor: 0xdcece5,
    },
    {
      pts: [[1.42, 0.86, 0.18], [1.86, 0.72, 0.42], [2.22, 0.9, 0.36]],
      radius: 0.011,
      color: 0x9cb5ab,
      tipColor: 0xe2b970,
    },
    {
      pts: [[-0.95, -0.35, -0.3], [-1.52, -0.78, -0.14], [-1.92, -1.28, 0.24], [-2.12, -1.78, 0.48]],
      radius: 0.016,
      color: 0x6f7f74,
      tipColor: 0x9cb5ab,
    },
    {
      pts: [[-1.52, -0.78, -0.14], [-1.98, -0.48, -0.42], [-2.26, -0.32, -0.32]],
      radius: 0.011,
      color: 0x6f7f74,
      tipColor: 0xe2b970,
    },
    {
      pts: [[0.78, -1.18, 0.56], [1.34, -1.52, 0.32], [1.82, -1.68, -0.12]],
      radius: 0.012,
      color: 0x9cb5ab,
      tipColor: 0x9adcd5,
    },
  ];

  const tipGeo = new THREE.SphereGeometry(0.042, 10, 8);
  for (const spec of hyphaeSpecs) {
    const curve = new THREE.CatmullRomCurve3(spec.pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const mat = new THREE.MeshStandardMaterial({
      color: spec.color,
      emissive: spec.color,
      emissiveIntensity: 0.22,
      roughness: 0.4,
      transparent: true,
      opacity: 0.36,
    });
    helixRoot.add(new THREE.Mesh(new THREE.TubeGeometry(curve, light ? 20 : 32, spec.radius, light ? 6 : 8, false), mat));

    const endPt = spec.pts[spec.pts.length - 1]!;
    const tipMat = new THREE.MeshBasicMaterial({
      color: spec.tipColor,
      transparent: true,
      opacity: 0.88,
    });
    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.position.set(endPt[0], endPt[1], endPt[2]);
    helixRoot.add(tip);
  }

  // Sparse floating bioluminescent spores (procedural CanvasTexture — zero external fetches)
  const sporeCount = 48;
  const rand = createSeededRandom(20261224);
  const sporePositions = new Float32Array(sporeCount * 3);
  const sporeColors = new Float32Array(sporeCount * 3);
  const sporeBaseX = new Float32Array(sporeCount);
  const sporeSpeed = new Float32Array(sporeCount);
  const sporePhase = new Float32Array(sporeCount);

  const cAmber = new THREE.Color('#E2B970');
  const cMint = new THREE.Color('#9ADCD5');
  const cPearl = new THREE.Color('#DCECE5');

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
    const color = choice < 0.44 ? cAmber : choice < 0.7 ? cMint : cPearl;
    sporeColors[i * 3] = color.r;
    sporeColors[i * 3 + 1] = color.g;
    sporeColors[i * 3 + 2] = color.b;
  }

  const sporeGeo = new THREE.BufferGeometry();
  sporeGeo.setAttribute('position', new THREE.BufferAttribute(sporePositions, 3));
  sporeGeo.setAttribute('color', new THREE.BufferAttribute(sporeColors, 3));

  const sporeTex = createSporeTexture();
  const sporeMat = new THREE.PointsMaterial({
    size: 0.16,
    map: sporeTex,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.85,
  });
  const spores = new THREE.Points(sporeGeo, sporeMat);
  tiltGroup.add(spores);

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
  if (finePointer) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
  }

  startLoop();

  return { destroy };
}
