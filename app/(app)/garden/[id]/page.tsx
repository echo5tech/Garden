import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CreateBedForm } from "@/components/CreateBedForm";

export default async function GardenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: garden } = await supabase
    .from("gardens")
    .select("id, name, created_at")
    .eq("id", id)
    .single();
  if (!garden) notFound();

  const { data: beds } = await supabase
    .from("beds")
    .select("id, name, width_inches, height_inches, position")
    .eq("garden_id", id)
    .order("position");

  return (
    <div className="space-y-8">
      <header>
        <Link href="/dashboard" className="text-sm text-zinc-500 hover:text-emerald-700">
          ← All gardens
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {garden.name}
        </h1>
      </header>

      <section>
        <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">Beds</h2>
        {beds && beds.length > 0 ? (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {beds.map((b) => (
              <li key={b.id}>
                <Link
                  href={`/garden/${id}/bed/${b.id}`}
                  className="block rounded-lg border border-zinc-200 bg-white p-4 shadow-sm hover:border-emerald-400 hover:shadow dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <h3 className="font-medium text-zinc-900 dark:text-zinc-100">{b.name}</h3>
                  <p className="mt-1 text-xs text-zinc-500">
                    {b.width_inches}&quot; × {b.height_inches}&quot;
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-zinc-500">
            No beds yet. Add your first one below.
          </p>
        )}
      </section>

      <section className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Add a bed</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Dimensions in inches. A 4×8 ft raised bed is 48 × 96.
        </p>
        <div className="mt-4">
          <CreateBedForm gardenId={id} />
        </div>
      </section>
    </div>
  );
}
