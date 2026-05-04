import { Sun, Droplets, Ruler } from "lucide-react";
import type { Plant } from "@/lib/types";

const sunLabel: Record<Plant["sun"], string> = {
  full: "Full sun",
  partial: "Partial sun",
  shade: "Shade",
};

const waterLabel: Record<Plant["water"], string> = {
  low: "Low water",
  medium: "Medium water",
  high: "High water",
};

const categoryColors: Record<Plant["category"], string> = {
  vegetable: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  herb: "bg-lime-100 text-lime-800 dark:bg-lime-900/40 dark:text-lime-200",
  flower: "bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-200",
  fruit: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200",
};

export function PlantCard({ plant }: { plant: Plant }) {
  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm hover:shadow dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-medium text-zinc-900 dark:text-zinc-100">{plant.common_name}</h3>
          {plant.scientific_name && (
            <p className="text-xs italic text-zinc-500">{plant.scientific_name}</p>
          )}
        </div>
        <span className={`rounded px-2 py-0.5 text-xs font-medium ${categoryColors[plant.category]}`}>
          {plant.category}
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-xs text-zinc-600 dark:text-zinc-400">
        <div className="flex items-center gap-1.5">
          <Sun className="h-3.5 w-3.5" aria-hidden />
          <span>{sunLabel[plant.sun]}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Droplets className="h-3.5 w-3.5" aria-hidden />
          <span>{waterLabel[plant.water]}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Ruler className="h-3.5 w-3.5" aria-hidden />
          <span>{plant.spacing_inches}&quot; apart</span>
        </div>
      </dl>
      {plant.zones.length > 0 && (
        <p className="mt-3 text-xs text-zinc-500">
          Zones {plant.zones[0]}–{plant.zones[plant.zones.length - 1]}
          {plant.days_to_harvest != null && ` · ${plant.days_to_harvest} days to harvest`}
        </p>
      )}
    </article>
  );
}
