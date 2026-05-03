"use client";

import { useActionState } from "react";
import { createGarden } from "@/app/(app)/garden/actions";

export function CreateGardenForm() {
  const [state, formAction, pending] = useActionState(createGarden, null);

  return (
    <form action={formAction} className="flex items-end gap-2">
      <div>
        <label htmlFor="garden-name" className="sr-only">
          Garden name
        </label>
        <input
          id="garden-name"
          name="name"
          type="text"
          required
          maxLength={80}
          placeholder="e.g. Backyard"
          className="block w-56 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-800"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-500 disabled:opacity-50"
      >
        {pending ? "Creating…" : "Create garden"}
      </button>
      {state?.error && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}
    </form>
  );
}
