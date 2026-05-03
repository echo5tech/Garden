// POST /api/plants/sync?last_id=<n>
// Pulls a page from Permapeople, normalizes, upserts. Returns next cursor.
//
// Auth: requires `Authorization: Bearer <SYNC_SECRET>` header.
// Run repeatedly with the returned `nextLastId` until it's null.

import { NextResponse, type NextRequest } from "next/server";
import { listPlants, normalize } from "@/lib/permapeople";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(request: NextRequest) {
  const expected = process.env.SYNC_SECRET;
  if (!expected) {
    return NextResponse.json({ error: "SYNC_SECRET not configured" }, { status: 500 });
  }
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const lastIdParam = request.nextUrl.searchParams.get("last_id");
  const lastId = lastIdParam ? parseInt(lastIdParam, 10) : undefined;

  const { plants } = await listPlants({ lastId });
  if (plants.length === 0) {
    return NextResponse.json({ count: 0, nextLastId: null });
  }

  const rows = plants
    .map(normalize)
    .filter((p) => p.zones.length > 0); // skip plants with no zone data — useless for our planner

  const supabase = createServiceClient();
  const { error, count } = await supabase
    .from("plants")
    .upsert(rows, { onConflict: "permapeople_id", count: "exact" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const maxId = plants.reduce((m, p) => Math.max(m, p.id), 0);
  return NextResponse.json({ count: count ?? rows.length, nextLastId: maxId });
}
