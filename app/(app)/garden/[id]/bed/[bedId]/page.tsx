import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BedDesigner } from "@/components/bed-designer/BedDesigner";
import type { Plant } from "@/lib/types";

export default async function BedPage({
  params,
}: {
  params: Promise<{ id: string; bedId: string }>;
}) {
  const { id: gardenId, bedId } = await params;
  const supabase = await createClient();

  const [gardenRes, bedRes, profileRes, placementsRes] = await Promise.all([
    supabase.from("gardens").select("id, name").eq("id", gardenId).single(),
    supabase
      .from("beds")
      .select("id, name, width_inches, height_inches")
      .eq("id", bedId)
      .single(),
    supabase
      .from("profiles")
      .select("hardiness_zone")
      .single(),
    supabase
      .from("bed_plants")
      .select("id, plant_id, x_inches, y_inches")
      .eq("bed_id", bedId),
  ]);

  if (!gardenRes.data || !bedRes.data) notFound();

  const zone = profileRes.data?.hardiness_zone;
  let catalogQuery = supabase.from("plants").select("*").order("common_name");
  if (zone) {
    const zoneNum = String(parseInt(zone, 10));
    catalogQuery = catalogQuery.contains("zones", [zoneNum]);
  }
  const { data: catalog } = await catalogQuery;

  return (
    <div className="space-y-6">
      <header>
        <Link
          href={`/garden/${gardenId}`}
          className="text-sm text-zinc-500 hover:text-emerald-700"
        >
          ← {gardenRes.data.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {bedRes.data.name}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          {bedRes.data.width_inches}&quot; × {bedRes.data.height_inches}&quot;
          {zone && ` · catalog filtered to zone ${zone}`}
        </p>
      </header>

      <BedDesigner
        bed={bedRes.data}
        catalog={(catalog ?? []) as Plant[]}
        initialPlacements={placementsRes.data ?? []}
      />
    </div>
  );
}
