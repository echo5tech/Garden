"use client";

import { useActionState, useEffect, useRef } from "react";
import { createBed } from "@/app/(app)/garden/actions";

export function CreateBedForm({ gardenId }: { gardenId: string }) {
  const [state, formAction, pending] = useActionState(createBed, null);
  const formRef = useRef<HTMLFormElement>(null);

  // Reset on success.
  useEffect(() => {
    if (state && !state.error) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
      <input type="hidden" name="garden_id" value={gardenId} />
      <div>
        <label htmlFor="bed-name" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Bed name
        </label>
        <input
          id="bed-name"
          name="name"
          type="text"
          required
          maxLength={80}
          placeholder="Raised bed 1"
          className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-800"
        />
      </div>
      <div>
        <label htmlFor="bed-w" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Width (in)
        </label>
        <input
          id="bed-w"
          name="width_inches"
          type="number"
          min={12}
          max={600}
          step={1}
          defaultValue={48}
          required
          className="mt-1 block w-24 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-800"
        />
      </div>
      <div>
        <label htmlFor="bed-h" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Height (in)
        </label>
        <input
          id="bed-h"
          name="height_inches"
          type="number"
          min={12}
          max={600}
          step={1}
          defaultValue={96}
          required
          className="mt-1 block w-24 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-800"
        />
      </div>
      <div className="self-end">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-500 disabled:opacity-50"
        >
          {pending ? "Adding…" : "Add bed"}
        </button>
      </div>
      {state?.error && (
        <p className="sm:col-span-4 text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}
    </form>
  );
}
