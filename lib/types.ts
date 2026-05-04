export type PlantCategory = "vegetable" | "herb" | "flower" | "fruit";
export type Sun = "full" | "partial" | "shade";
export type Water = "low" | "medium" | "high";

export interface Plant {
  id: string;
  permapeople_id: string | null;
  common_name: string;
  scientific_name: string | null;
  category: PlantCategory;
  sun: Sun;
  water: Water;
  spacing_inches: number;
  days_to_harvest: number | null;
  zones: string[];
  sow_indoor_weeks_before_frost: number | null;
  sow_outdoor_weeks_after_frost: number | null;
  image_url: string | null;
  companion_plant_ids: string[];
  antagonist_plant_ids: string[];
}

export interface Profile {
  user_id: string;
  zip: string | null;
  hardiness_zone: string | null;
  last_frost_date: string | null;
  display_name: string | null;
  created_at: string;
}

export interface Garden {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface Bed {
  id: string;
  garden_id: string;
  name: string;
  width_inches: number;
  height_inches: number;
  position: number;
}

export interface BedPlant {
  id: string;
  bed_id: string;
  plant_id: string;
  x_inches: number;
  y_inches: number;
  planted_date: string | null;
  notes: string | null;
}
