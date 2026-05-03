// Planting-calendar math: convert a plant's sow-window offsets into actual
// calendar months relative to the user's last frost date.

export type EventKind = "sow_indoor" | "direct_sow_or_transplant" | "harvest";

export interface CalendarEvent {
  plant_id: string;
  common_name: string;
  kind: EventKind;
  month: number; // 0–11
}

interface PlantSowInfo {
  id: string;
  common_name: string;
  days_to_harvest: number | null;
  sow_indoor_weeks_before_frost: number | null;
  sow_outdoor_weeks_after_frost: number | null;
}

function addWeeks(date: Date, weeks: number): Date {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + weeks * 7);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

export function eventsForPlant(plant: PlantSowInfo, lastFrost: Date): CalendarEvent[] {
  const events: CalendarEvent[] = [];

  if (plant.sow_indoor_weeks_before_frost != null) {
    const d = addWeeks(lastFrost, -plant.sow_indoor_weeks_before_frost);
    events.push({
      plant_id: plant.id,
      common_name: plant.common_name,
      kind: "sow_indoor",
      month: d.getUTCMonth(),
    });
  }
  if (plant.sow_outdoor_weeks_after_frost != null) {
    const d = addWeeks(lastFrost, plant.sow_outdoor_weeks_after_frost);
    events.push({
      plant_id: plant.id,
      common_name: plant.common_name,
      kind: "direct_sow_or_transplant",
      month: d.getUTCMonth(),
    });
    if (plant.days_to_harvest != null) {
      const h = addDays(d, plant.days_to_harvest);
      events.push({
        plant_id: plant.id,
        common_name: plant.common_name,
        kind: "harvest",
        month: h.getUTCMonth(),
      });
    }
  }
  return events;
}

export function buildCalendar(
  plants: PlantSowInfo[],
  lastFrost: Date
): Record<number, CalendarEvent[]> {
  const byMonth: Record<number, CalendarEvent[]> = {};
  for (let m = 0; m < 12; m++) byMonth[m] = [];
  for (const plant of plants) {
    for (const ev of eventsForPlant(plant, lastFrost)) {
      byMonth[ev.month].push(ev);
    }
  }
  return byMonth;
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const EVENT_LABEL: Record<EventKind, string> = {
  sow_indoor: "Sow indoors",
  direct_sow_or_transplant: "Sow / transplant",
  harvest: "Harvest",
};

export const EVENT_COLOR: Record<EventKind, string> = {
  sow_indoor: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700",
  direct_sow_or_transplant: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700",
  harvest: "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900/40 dark:text-orange-200 dark:border-orange-700",
};
