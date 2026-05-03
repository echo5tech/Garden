"use client";

import { useActionState } from "react";
import { setZone } from "@/app/(app)/profile/actions";

export function ZipForm({ initialZip }: { initialZip?: string | null }) {
  const [state, formAction, pending] = useActionState(setZone, null);

  return (
    <form action={formAction} className="flex items-end gap-3">
      <div className="flex-1">
        <label htmlFor="zip" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Your ZIP code
        </label>
        <input
          id="zip"
          name="zip"
          type="text"
          inputMode="numeric"
          maxLength={5}
          pattern="\d{5}"
          required
          defaultValue={initialZip ?? ""}
          placeholder="94110"
          className="mt-1 block w-32 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-800"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-500 disabled:opacity-50"
      >
        {pending ? "Looking up…" : "Save"}
      </button>
      {state?.error && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}
    </form>
  );
}
