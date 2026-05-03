"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { lookupZipZone } from "@/lib/zones";

const zipSchema = z.string().regex(/^\d{5}$/, "Enter a 5-digit US ZIP code");

export async function setZone(_prev: { error?: string } | null, formData: FormData) {
  const parsed = zipSchema.safeParse(formData.get("zip"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const info = await lookupZipZone(parsed.data);
  if (!info) return { error: "Couldn't find that ZIP. Double-check and try again." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in" };

  const { error } = await supabase
    .from("profiles")
    .update({
      zip: parsed.data,
      hardiness_zone: info.zone,
      last_frost_date: info.lastFrostDate,
    })
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  return { error: undefined };
}
