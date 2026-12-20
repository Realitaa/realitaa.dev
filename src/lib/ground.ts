/**
 * The rolling ground that opens the footer, described once. SiteFooter draws it; the airfield on the
 * homepage stands and drives on it. Positions run from 0 to 1 across the ground, heights are pixels.
 */
export const GROUND_HEIGHT = 72;

/** The top of the hill, where the control tower stands on level ground. */
export const HILLTOP = 0.74;

export function groundAt(position: number): number {
  const angle = (position - HILLTOP) * Math.PI * 2;
  return 34 + 20 * Math.cos(angle * 1.25) + 6 * Math.cos(angle * 2.1);
}

/** The ground as an SVG path in a box 1000 wide and GROUND_HEIGHT tall. */
export function groundLine(): string {
  const steps = 80;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const at = i / steps;
    return `${(at * 1000).toFixed(1)} ${(GROUND_HEIGHT - groundAt(at)).toFixed(2)}`;
  });
  return `M${points.join('L')}`;
}

/**
 * CSS transform that puts an element from the bottom left corner of the ground onto it, leaning with
 * the slope. The ground has to be a size container, because its slope depends on its width.
 */
export function standOn(position: number, facing = 1): string {
  const reach = 0.02;
  const rise = groundAt(position - reach) - groundAt(position + reach);
  return [
    `translate(calc(${(position * 100).toFixed(2)}cqw - 50%), ${(-groundAt(position)).toFixed(2)}px)`,
    `rotate(atan2(${rise.toFixed(3)}px, ${reach * 200}cqw))`,
    `scaleX(${facing})`,
  ].join(' ');
}
