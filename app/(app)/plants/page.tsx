import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PlantCard } from "@/components/plants/PlantCard";
import type { Plant, PlantCategory } from "@/lib/types";

const CATEGORIES: PlantCategory[] = ["vegetable", "herb", "flower", "fruit"];

interface SearchParams {
  q?: string;
  category?: PlantCategory;
  zone?: "mine";
}

function categoryHref(current: SearchParams, cat?: PlantCategory) {
  const p = new URLSearchParams();
  if (current.q) p.set("q", current.q);
  if (current.zone) p.set("zone", current.zone);
  if (cat) p.set("category", cat);
  const qs = p.toString();
  return `/plants${qs ? `?${qs}` : ""}`;
}

function zoneToggleHref(current: SearchParams) {
  const p = new URLSearchParams();
  if (current.q) p.set("q", current.q);
  if (current.category) p.set("category", current.category);
  if (!current.zone) p.set("zone", "mine");
  const qs = p.toString();
  return `/plants${qs ? `?${qs}` : ""}`;
}

export default async function PlantsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("hardiness_zone")
    .eq("user_id", user!.id)
    .single();

  let query = supabase.from("plants").select("*").order("common_name");
  if (params.q) {
    query = query.ilike("common_name", `%${params.q}%`);
  }
  if (params.category) {
    query = query.eq("category", params.category);
  }
  if (params.zone === "mine" && profile?.hardiness_zone) {
    const zoneNum = String(parseInt(profile.hardiness_zone, 10));
    query = query.contains("zones", [zoneNum]);
  }
  const { data: plants } = await query;

  const showZoneFilter = !!profile?.hardiness_zone;
  const zoneActive = params.zone === "mine" && showZoneFilter;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        Plant catalog
      </h1>

      <div className="mt-6 space-y-4">
        <form className="flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search plants…"
            className="block w-full max-w-sm rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-800"
          />
          {params.category && <input type="hidden" name="category" value={params.category} />}
          {params.zone && <input type="hidden" name="zone" value={params.zone} />}
          <button
            type="submit"
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-500"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-2 text-sm">
          <Link
            href={categoryHref(params, undefined)}
            className={`rounded-full px-3 py-1 ${
              !params.category
                ? "bg-emerald-600 text-white"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
            }`}
          >
            All
          </Link>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={categoryHref(params, cat)}
              className={`rounded-full px-3 py-1 capitalize ${
                params.category === cat
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
              }`}
            >
              {cat}
            </Link>
          ))}
          {showZoneFilter && (
            <Link
              href={zoneToggleHref(params)}
              className={`ml-auto rounded-full px-3 py-1 ${
                zoneActive
                  ? "bg-amber-500 text-white"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
              }`}
            >
              {zoneActive
                ? `✓ Zone ${profile.hardiness_zone}`
                : `Grows in zone ${profile.hardiness_zone}`}
            </Link>
          )}
        </div>
      </div>

      {plants && plants.length > 0 ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {(plants as Plant[]).map((p) => (
            <li key={p.id}>
              <PlantCard plant={p} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-12 rounded-lg border-2 border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
          <p className="text-zinc-600 dark:text-zinc-400">No plants match those filters.</p>
        </div>
      )}
    </div>
  );
}
