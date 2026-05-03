"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const createGardenSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
});

export async function createGarden(_prev: { error?: string } | null, formData: FormData) {
  const parsed = createGardenSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in" };

  const { data, error } = await supabase
    .from("gardens")
    .insert({ name: parsed.data.name, user_id: user.id })
    .select("id")
    .single();
  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  redirect(`/garden/${data.id}`);
}

const createBedSchema = z.object({
  garden_id: z.string().uuid(),
  name: z.string().trim().min(1).max(80),
  width_inches: z.coerce.number().int().min(12).max(600),
  height_inches: z.coerce.number().int().min(12).max(600),
});

export async function createBed(_prev: { error?: string } | null, formData: FormData) {
  const parsed = createBedSchema.safeParse({
    garden_id: formData.get("garden_id"),
    name: formData.get("name"),
    width_inches: formData.get("width_inches"),
    height_inches: formData.get("height_inches"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();

  // RLS will reject if the garden isn't ours.
  const { error } = await supabase.from("beds").insert(parsed.data);
  if (error) return { error: error.message };

  revalidatePath(`/garden/${parsed.data.garden_id}`);
  return { error: undefined };
}

const placePlantSchema = z.object({
  bed_id: z.string().uuid(),
  plant_id: z.string().uuid(),
  x_inches: z.coerce.number().int().min(0),
  y_inches: z.coerce.number().int().min(0),
});

export async function placePlant(input: z.infer<typeof placePlantSchema>) {
  const parsed = placePlantSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bed_plants")
    .insert({ ...parsed.data, planted_date: new Date().toISOString().slice(0, 10) })
    .select("id")
    .single();
  if (error) return { error: error.message };

  return { id: data.id };
}

export async function movePlant(input: {
  id: string;
  x_inches: number;
  y_inches: number;
}) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("bed_plants")
    .update({ x_inches: input.x_inches, y_inches: input.y_inches })
    .eq("id", input.id);
  if (error) return { error: error.message };
  return { error: undefined };
}

export async function removePlant(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("bed_plants").delete().eq("id", id);
  if (error) return { error: error.message };
  return { error: undefined };
}
