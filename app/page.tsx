import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-emerald-50 px-6 py-24 dark:bg-zinc-950">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-5xl font-semibold tracking-tight text-emerald-900 dark:text-emerald-100">
          Plan a garden that fits your zone.
        </h1>
        <p className="mt-6 text-lg leading-8 text-zinc-700 dark:text-zinc-300">
          Browse plants suited to your USDA hardiness zone, drag them onto a
          bed, and get a planting calendar tailored to your last frost date.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link
            href="/signup"
            className="rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-emerald-500"
          >
            Get started
          </Link>
          <Link
            href="/login"
            className="text-sm font-medium text-emerald-800 hover:text-emerald-600 dark:text-emerald-200"
          >
            Sign in →
          </Link>
        </div>
      </div>
    </main>
  );
}
