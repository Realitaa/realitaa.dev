import type { Vec3 } from './geometry';
import type { PlaneColors } from './gl';

/** Reads the theme colors from PlaneColorProbes.astro, already resolved by the browser. */
export function readColors(root: ParentNode): PlaneColors {
  const read = (name: string): Vec3 => {
    const element = root.querySelector(`[data-color="${name}"]`)!;
    const [r, g, b] = getComputedStyle(element)
      .color.match(/[\d.]+/g)!
      .map(Number);
    return [r / 255, g / 255, b / 255];
  };
  return { lit: read('lit'), shade: read('shade'), ink: read('ink') };
}

export function onThemeChange(callback: () => void, signal: AbortSignal): void {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const observer = new MutationObserver(callback);
  if (meta) observer.observe(meta, { attributes: true });
  signal.addEventListener('abort', () => observer.disconnect());
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', callback, { signal });
}
