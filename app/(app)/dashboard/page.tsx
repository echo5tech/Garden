import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ZipForm } from "@/components/ZipForm";
import { CreateGardenForm } from "@/components/CreateGardenForm";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data: gardens }] = await Promise.all([
    supabase
      .from("profiles")
      .select("zip, hardiness_zone, last_frost_date")
      .eq("user_id", user!.id)
      .single(),
    supabase.from("gardens").select("id, name, created_at").order("created_at", { ascending: false }),
  ]);

  const needsZone = !profile?.hardiness_zone;

  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wide">
          Your zone
        </h2>
        {needsZone ? (
          <>
            <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
              Tell us your ZIP so we can show plants suited to your hardiness
              zone and a planting calendar tied to your last frost date.
            </p>
            <div className="mt-4">
              <ZipForm />
            </div>
          </>
        ) : (
          <div className="mt-2 flex items-baseline gap-6">
            <p className="text-3xl font-semibold tracking-tight text-emerald-700 dark:text-emerald-300">
              Zone {profile.hardiness_zone}
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              ZIP {profile.zip} · last frost ≈{" "}
              {profile.last_frost_date
                ? new Date(profile.last_frost_date).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })
                : "—"}
            </p>
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Your gardens
          </h1>
          <CreateGardenForm />
        </div>

        {gardens && gardens.length > 0 ? (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gardens.map((g) => (
              <li key={g.id}>
                <Link
                  href={`/garden/${g.id}`}
                  className="block rounded-lg border border-zinc-200 bg-white p-4 shadow-sm hover:border-emerald-400 hover:shadow dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <h2 className="font-medium text-zinc-900 dark:text-zinc-100">{g.name}</h2>
                  <p className="mt-1 text-xs text-zinc-500">
                    Created {new Date(g.created_at).toLocaleDateString()}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-lg border-2 border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
            <p className="text-zinc-600 dark:text-zinc-400">
              You don&apos;t have any gardens yet.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
