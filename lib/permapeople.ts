// Permapeople API client — https://permapeople.org/knowledgebase/api-docs/
// The catalog is a key-value array (`data: [{key, value}]`), so most of the
// work here is normalizing into our local `plants` table shape.

import type { Plant, PlantCategory, Sun, Water } from "./types";

const BASE_URL = "https://permapeople.org/api";

interface PermapeopleKV {
  key: string;
  value: string;
}

interface PermapeoplePlant {
  id: number;
  type: string;
  name: string;
  scientific_name: string | null;
  slug: string;
  description: string | null;
  link: string | null;
  parent_id: number | null;
  version: number;
  updated_at: string;
  created_at: string;
  data: PermapeopleKV[];
}

interface ListResponse {
  plants: PermapeoplePlant[];
}

function authHeaders(): HeadersInit {
  const id = process.env.PERMAPEOPLE_KEY_ID;
  const secret = process.env.PERMAPEOPLE_KEY_SECRET;
  if (!id || !secret) {
    throw new Error("PERMAPEOPLE_KEY_ID and PERMAPEOPLE_KEY_SECRET must be set");
  }
  return {
    "x-permapeople-key-id": id,
    "x-permapeople-key-secret": secret,
    "content-type": "application/json",
  };
}

export async function listPlants(opts: { lastId?: number; updatedSince?: string } = {}) {
  const url = new URL(`${BASE_URL}/plants`);
  if (opts.lastId) url.searchParams.set("last_id", String(opts.lastId));
  if (opts.updatedSince) url.searchParams.set("updated_since", opts.updatedSince);

  const res = await fetch(url, { headers: authHeaders() });
  if (!res.ok) throw new Error(`Permapeople list failed: ${res.status} ${res.statusText}`);
  return (await res.json()) as ListResponse;
}

export async function searchPlants(q: string) {
  const res = await fetch(`${BASE_URL}/search`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ q }),
  });
  if (!res.ok) throw new Error(`Permapeople search failed: ${res.status}`);
  return (await res.json()) as ListResponse;
}

// ─── normalization ─────────────────────────────────────────────────────────

function kv(plant: PermapeoplePlant, key: string): string | undefined {
  return plant.data.find((d) => d.key.toLowerCase() === key.toLowerCase())?.value;
}

function parseZones(raw: string | undefined): string[] {
  // Permapeople zone strings vary: "5-9", "5,6,7,8,9", "5 to 9", "Zone 5-9".
  if (!raw) return [];
  const nums = Array.from(raw.matchAll(/\d+/g), (m) => parseInt(m[0], 10)).filter(
    (n) => n >= 1 && n <= 13
  );
  if (nums.length === 0) return [];
  if (nums.length === 1) return [String(nums[0])];
  const [lo, hi] = [Math.min(...nums), Math.max(...nums)];
  return Array.from({ length: hi - lo + 1 }, (_, i) => String(lo + i));
}

function parseSun(raw: string | undefined): Sun {
  const v = (raw ?? "").toLowerCase();
  if (v.includes("shade") && !v.includes("partial")) return "shade";
  if (v.includes("partial") || v.includes("part")) return "partial";
  return "full";
}

function parseWater(raw: string | undefined): Water {
  const v = (raw ?? "").toLowerCase();
  if (v.includes("low") || v.includes("dry") || v.includes("xeric")) return "low";
  if (v.includes("high") || v.includes("wet")) return "high";
  return "medium";
}

function parseCategory(plant: PermapeoplePlant): PlantCategory {
  const edibleParts = (kv(plant, "Edible parts") ?? "").toLowerCase();
  const family = (kv(plant, "Family") ?? "").toLowerCase();
  const layer = (kv(plant, "Layer") ?? "").toLowerCase();
  const name = plant.name.toLowerCase();

  if (edibleParts.includes("fruit") || layer.includes("tree") || family.includes("rosaceae")) {
    return "fruit";
  }
  if (
    family.includes("lamiaceae") ||
    /\b(basil|thyme|mint|sage|oregano|parsley|cilantro|dill|chive|rosemary|tarragon)\b/.test(name)
  ) {
    return "herb";
  }
  if (
    layer.includes("ground") &&
    !edibleParts &&
    /\b(flower|aster|daisy|bloom|marigold|zinnia|cosmos|sunflower|nasturtium|lavender)\b/.test(name)
  ) {
    return "flower";
  }
  return "vegetable";
}

export function normalize(plant: PermapeoplePlant): Omit<Plant, "id" | "companion_plant_ids" | "antagonist_plant_ids"> {
  return {
    permapeople_id: String(plant.id),
    common_name: plant.name,
    scientific_name: plant.scientific_name,
    category: parseCategory(plant),
    sun: parseSun(kv(plant, "Light requirement")),
    water: parseWater(kv(plant, "Water requirement")),
    spacing_inches: 12, // Permapeople doesn't expose spacing; default
    days_to_harvest: null,
    zones: parseZones(kv(plant, "USDA Hardiness zone")),
    sow_indoor_weeks_before_frost: null,
    sow_outdoor_weeks_after_frost: null,
    image_url: null, // image lookup is a separate endpoint; deferred
  };
}
