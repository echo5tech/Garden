import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  EVENT_COLOR,
  EVENT_LABEL,
  MONTH_NAMES,
  buildCalendar,
} from "@/lib/calendar";

export default async function CalendarPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("hardiness_zone, last_frost_date")
    .eq("user_id", user!.id)
    .single();

  if (!profile?.last_frost_date) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Planting calendar
        </h1>
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          Set your ZIP on the{" "}
          <Link href="/dashboard" className="font-medium text-emerald-700 hover:text-emerald-600">
            dashboard
          </Link>{" "}
          first so we can compute sow windows from your last frost date.
        </p>
      </div>
    );
  }

  // Pull every plant placed in any of the user's beds.
  // Distinct on plant_id since two of the same plant share a calendar row.
  const { data: rows } = await supabase
    .from("bed_plants")
    .select(
      "plant_id, plants(id, common_name, days_to_harvest, sow_indoor_weeks_before_frost, sow_outdoor_weeks_after_frost)"
    );

  const seen = new Set<string>();
  const plants = (rows ?? [])
    .flatMap((r) => (Array.isArray(r.plants) ? r.plants : [r.plants]))
    .filter((p): p is NonNullable<typeof p> => !!p)
    .filter((p) => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });

  if (plants.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Planting calendar
        </h1>
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          Once you place plants in your beds, your sow / transplant / harvest
          windows will show up here.
        </p>
      </div>
    );
  }

  const byMonth = buildCalendar(plants, new Date(profile.last_frost_date));
  const currentMonth = new Date().getMonth();

  return (
    <div>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Planting calendar
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Zone {profile.hardiness_zone} · last frost ≈{" "}
          {new Date(profile.last_frost_date).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          })}
        </p>
      </header>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MONTH_NAMES.map((name, m) => {
          const events = byMonth[m] ?? [];
          return (
            <li
              key={name}
              className={`rounded-lg border bg-white p-4 dark:bg-zinc-900 ${
                m === currentMonth
                  ? "border-emerald-500 ring-1 ring-emerald-500"
                  : "border-zinc-200 dark:border-zinc-800"
              }`}
            >
              <h2 className="font-medium text-zinc-900 dark:text-zinc-100">
                {name}
                {m === currentMonth && (
                  <span className="ml-2 text-xs font-normal text-emerald-600">this month</span>
                )}
              </h2>
              {events.length === 0 ? (
                <p className="mt-2 text-xs text-zinc-400">Nothing scheduled.</p>
              ) : (
                <ul className="mt-2 space-y-1">
                  {events.map((ev, i) => (
                    <li
                      key={`${ev.plant_id}-${ev.kind}-${i}`}
                      className={`flex items-center gap-2 rounded border px-2 py-1 text-xs ${EVENT_COLOR[ev.kind]}`}
                    >
                      <span className="font-medium">{ev.common_name}</span>
                      <span className="ml-auto text-[10px] uppercase tracking-wide">
                        {EVENT_LABEL[ev.kind]}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
