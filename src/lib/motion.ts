export type MotionPreference = 'auto' | 'paused';

const STORAGE_KEY = 'senmao_motion_pref';

export function getMotionPreference(): MotionPreference {
  if (typeof window === 'undefined') return 'auto';
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'paused' ? 'paused' : 'auto';
  } catch {
    return 'auto';
  }
}

export function setMotionPreference(pref: MotionPreference): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    // Ignore privacy/quota storage errors
  }
  window.dispatchEvent(new CustomEvent('senmao:motion-change', { detail: { pref } }));
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isSaveDataEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return Boolean(nav.connection?.saveData);
}

export function canAnimateAmbient(): boolean {
  if (prefersReducedMotion()) return false;
  if (isSaveDataEnabled()) return false;
  if (getMotionPreference() === 'paused') return false;
  return true;
}

export function supportsWebGL2(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { antialias: false, failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function getCappedDpr(): number {
  if (typeof window === 'undefined') return 1;
  const dpr = window.devicePixelRatio || 1;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency || 8;
  const cap = (mem !== undefined && mem <= 4) || cores <= 4 ? 1.5 : 2;
  return Math.min(dpr, cap);
}
