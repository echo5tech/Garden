// Geometry helpers for the bed designer.
// All coordinates are in inches; the designer scales to pixels at render time.

export interface Placement {
  id: string;
  plant_id: string;
  x_inches: number;
  y_inches: number;
  spacing_inches: number;
}

export const PIXELS_PER_INCH = 6;

/** Round inches to the nearest grid cell (1" cells). */
export function snap(inches: number): number {
  return Math.max(0, Math.round(inches));
}

/** Clamp a placement so its footprint stays inside the bed. */
export function clampToBed(
  x: number,
  y: number,
  spacing: number,
  bedW: number,
  bedH: number
): { x: number; y: number } {
  const half = spacing / 2;
  return {
    x: Math.max(0, Math.min(bedW - spacing, x - half)),
    y: Math.max(0, Math.min(bedH - spacing, y - half)),
  };
}

/** True if two square footprints overlap. */
function overlaps(a: Placement, b: Placement): boolean {
  return (
    a.x_inches < b.x_inches + b.spacing_inches &&
    a.x_inches + a.spacing_inches > b.x_inches &&
    a.y_inches < b.y_inches + b.spacing_inches &&
    a.y_inches + a.spacing_inches > b.y_inches
  );
}

/** Set of placement IDs that overlap at least one other placement. */
export function findConflicts(placements: Placement[]): Set<string> {
  const conflicting = new Set<string>();
  for (let i = 0; i < placements.length; i++) {
    for (let j = i + 1; j < placements.length; j++) {
      if (overlaps(placements[i], placements[j])) {
        conflicting.add(placements[i].id);
        conflicting.add(placements[j].id);
      }
    }
  }
  return conflicting;
}
