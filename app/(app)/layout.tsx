import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../(auth)/actions";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link
            href="/dashboard"
            className="text-lg font-semibold tracking-tight text-emerald-900 dark:text-emerald-100"
          >
            Garden
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/dashboard" className="text-zinc-700 hover:text-emerald-700 dark:text-zinc-300">
              Gardens
            </Link>
            <Link href="/plants" className="text-zinc-700 hover:text-emerald-700 dark:text-zinc-300">
              Plants
            </Link>
            <Link href="/calendar" className="text-zinc-700 hover:text-emerald-700 dark:text-zinc-300">
              Calendar
            </Link>
            <span className="hidden text-xs text-zinc-500 sm:inline">{user.email}</span>
            <form action={signOut}>
              <button
                type="submit"
                className="text-zinc-600 hover:text-red-600 dark:text-zinc-400"
              >
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</div>
    </div>
  );
}
