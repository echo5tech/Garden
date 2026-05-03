// USDA hardiness zone helpers.
// ZIP→zone lookup uses the free phzmapi.org (no auth, S3-hosted JSON files).
// Frost dates are coarse zone-level averages — accurate to within ~2 weeks.

export interface ZoneInfo {
  zone: string;             // e.g. "7b"
  zoneNumber: number;       // e.g. 7 (the integer part)
  lastFrostDate: string;    // ISO date, "yyyy-mm-dd" — for the current year
  temperatureRange?: string;
}

// Average last spring frost date by zone integer. Day-of-year approximation,
// converted to a date in the current calendar year.
const LAST_FROST_DOY_BY_ZONE: Record<number, number | null> = {
  1: 165,  // ~Jun 14
  2: 150,  // ~May 30
  3: 140,  // ~May 20
  4: 125,  // ~May  5
  5: 110,  // ~Apr 20
  6: 100,  // ~Apr 10
  7:  85,  // ~Mar 26
  8:  70,  // ~Mar 11
  9:  50,  // ~Feb 19
  10: 25,  // ~Jan 25
  11: null, // no frost
  12: null,
  13: null,
};

function doyToIsoDate(doy: number, year = new Date().getUTCFullYear()): string {
  const d = new Date(Date.UTC(year, 0, doy));
  return d.toISOString().slice(0, 10);
}

export function lastFrostDate(zone: string, year?: number): string | null {
  const num = parseInt(zone, 10);
  const doy = LAST_FROST_DOY_BY_ZONE[num];
  if (doy == null) return null;
  return doyToIsoDate(doy, year);
}

export async function lookupZipZone(zip: string): Promise<ZoneInfo | null> {
  const clean = zip.trim().slice(0, 5);
  if (!/^\d{5}$/.test(clean)) return null;

  const res = await fetch(`https://phzmapi.org/${clean}.json`, {
    // ZIP→zone is stable; cache for 30 days.
    next: { revalidate: 60 * 60 * 24 * 30 },
  });
  if (!res.ok) return null;

  const data = (await res.json()) as { zone: string; temperature_range?: string };
  if (!data.zone) return null;

  const zoneNumber = parseInt(data.zone, 10);
  const frost = lastFrostDate(data.zone);
  if (!frost) {
    // tropical zones — pick Jan 1 so calendar math doesn't NaN
    return {
      zone: data.zone,
      zoneNumber,
      lastFrostDate: doyToIsoDate(1),
      temperatureRange: data.temperature_range,
    };
  }
  return {
    zone: data.zone,
    zoneNumber,
    lastFrostDate: frost,
    temperatureRange: data.temperature_range,
  };
}
