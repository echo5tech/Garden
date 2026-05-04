"use client";

import { useMemo, useState, useTransition } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { X } from "lucide-react";
import type { Plant } from "@/lib/types";
import {
  PIXELS_PER_INCH,
  clampToBed,
  findConflicts,
  snap,
  type Placement,
} from "@/lib/spacing";
import {
  movePlant,
  placePlant,
  removePlant,
} from "@/app/(app)/garden/actions";

interface BedSummary {
  id: string;
  name: string;
  width_inches: number;
  height_inches: number;
}

interface InitialPlacement {
  id: string;
  plant_id: string;
  x_inches: number;
  y_inches: number;
}

interface Props {
  bed: BedSummary;
  catalog: Plant[];
  initialPlacements: InitialPlacement[];
}

const PALETTE_COLORS: Record<Plant["category"], string> = {
  vegetable: "bg-emerald-500",
  herb: "bg-lime-500",
  flower: "bg-pink-500",
  fruit: "bg-orange-500",
};

export function BedDesigner({ bed, catalog, initialPlacements }: Props) {
  const plantsById = useMemo(
    () => new Map(catalog.map((p) => [p.id, p])),
    [catalog]
  );

  const [placements, setPlacements] = useState<Placement[]>(() =>
    initialPlacements
      .map((p) => {
        const plant = plantsById.get(p.plant_id);
        if (!plant) return null;
        return { ...p, spacing_inches: plant.spacing_inches };
      })
      .filter((p): p is Placement => p !== null)
  );

  const [activeId, setActiveId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const conflicts = useMemo(() => findConflicts(placements), [placements]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over || over.id !== "bed-grid") return;

    const dragged = active.rect.current.translated;
    const gridRect = over.rect;
    if (!dragged) return;

    // Pointer-relative position in inches (top-left of dragged item)
    const xPx = dragged.left - gridRect.left;
    const yPx = dragged.top - gridRect.top;
    const xCenter = xPx / PIXELS_PER_INCH;
    const yCenter = yPx / PIXELS_PER_INCH;

    const data = active.data.current as
      | { kind: "palette"; plant: Plant }
      | { kind: "placed"; placement: Placement }
      | undefined;
    if (!data) return;

    if (data.kind === "palette") {
      const spacing = data.plant.spacing_inches;
      const { x, y } = clampToBed(
        xCenter + spacing / 2,
        yCenter + spacing / 2,
        spacing,
        bed.width_inches,
        bed.height_inches
      );
      const tempId = `tmp-${crypto.randomUUID()}`;
      const optimistic: Placement = {
        id: tempId,
        plant_id: data.plant.id,
        x_inches: snap(x),
        y_inches: snap(y),
        spacing_inches: spacing,
      };
      setPlacements((prev) => [...prev, optimistic]);
      startTransition(async () => {
        const res = await placePlant({
          bed_id: bed.id,
          plant_id: data.plant.id,
          x_inches: optimistic.x_inches,
          y_inches: optimistic.y_inches,
        });
        if ("id" in res) {
          setPlacements((prev) =>
            prev.map((p) => (p.id === tempId ? { ...p, id: res.id } : p))
          );
        } else {
          setPlacements((prev) => prev.filter((p) => p.id !== tempId));
        }
      });
    } else {
      const { placement } = data;
      const { x, y } = clampToBed(
        xCenter + placement.spacing_inches / 2,
        yCenter + placement.spacing_inches / 2,
        placement.spacing_inches,
        bed.width_inches,
        bed.height_inches
      );
      const newX = snap(x);
      const newY = snap(y);
      setPlacements((prev) =>
        prev.map((p) =>
          p.id === placement.id ? { ...p, x_inches: newX, y_inches: newY } : p
        )
      );
      startTransition(() => {
        movePlant({ id: placement.id, x_inches: newX, y_inches: newY });
      });
    }
  }

  function handleRemove(id: string) {
    setPlacements((prev) => prev.filter((p) => p.id !== id));
    startTransition(() => {
      removePlant(id);
    });
  }

  const activeData = activeId
    ? placements.find((p) => `placed-${p.id}` === activeId) ??
      catalog.find((p) => `palette-${p.id}` === activeId)
    : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-2 lg:max-h-[600px] lg:overflow-y-auto">
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Plant palette
          </h3>
          <p className="text-xs text-zinc-500">Drag onto the bed.</p>
          <ul className="mt-2 space-y-1.5">
            {catalog.map((plant) => (
              <PaletteItem key={plant.id} plant={plant} />
            ))}
          </ul>
        </aside>

        <BedGrid bed={bed} placements={placements} conflicts={conflicts} catalog={plantsById} onRemove={handleRemove} />
      </div>

      <DragOverlay dropAnimation={null}>
        {activeData ? (
          "common_name" in activeData ? (
            <div className={`${PALETTE_COLORS[activeData.category]} rounded px-2 py-1 text-xs font-medium text-white opacity-90 shadow-lg`}>
              {activeData.common_name}
            </div>
          ) : (
            <div
              className="rounded border-2 border-white bg-emerald-500 opacity-80 shadow-lg"
              style={{
                width: activeData.spacing_inches * PIXELS_PER_INCH,
                height: activeData.spacing_inches * PIXELS_PER_INCH,
              }}
            />
          )
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function PaletteItem({ plant }: { plant: Plant }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${plant.id}`,
    data: { kind: "palette", plant },
  });

  return (
    <li
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{ transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.4 : 1 }}
      className="flex cursor-grab items-center justify-between rounded border border-zinc-200 bg-white px-2 py-1.5 text-sm hover:border-emerald-400 active:cursor-grabbing dark:border-zinc-700 dark:bg-zinc-800"
    >
      <span className="flex items-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-full ${PALETTE_COLORS[plant.category]}`} />
        {plant.common_name}
      </span>
      <span className="text-xs text-zinc-500">{plant.spacing_inches}&quot;</span>
    </li>
  );
}

function BedGrid({
  bed,
  placements,
  conflicts,
  catalog,
  onRemove,
}: {
  bed: BedSummary;
  placements: Placement[];
  conflicts: Set<string>;
  catalog: Map<string, Plant>;
  onRemove: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "bed-grid" });

  return (
    <div className="overflow-auto">
      <div
        className="text-xs text-zinc-500"
        style={{ width: bed.width_inches * PIXELS_PER_INCH }}
      >
        {bed.name} — {bed.width_inches}&quot; × {bed.height_inches}&quot;
      </div>
      <div
        ref={setNodeRef}
        className={`relative mt-1 rounded border-2 ${
          isOver ? "border-emerald-500 bg-emerald-50" : "border-zinc-300 bg-amber-50"
        } dark:bg-amber-950/30`}
        style={{
          width: bed.width_inches * PIXELS_PER_INCH,
          height: bed.height_inches * PIXELS_PER_INCH,
          backgroundImage:
            "linear-gradient(to right, rgba(120,113,108,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,113,108,0.15) 1px, transparent 1px)",
          backgroundSize: `${12 * PIXELS_PER_INCH}px ${12 * PIXELS_PER_INCH}px`,
        }}
      >
        {placements.map((p) => (
          <PlacedChip
            key={p.id}
            placement={p}
            plant={catalog.get(p.plant_id)}
            conflicting={conflicts.has(p.id)}
            onRemove={() => onRemove(p.id)}
          />
        ))}
      </div>
    </div>
  );
}

function PlacedChip({
  placement,
  plant,
  conflicting,
  onRemove,
}: {
  placement: Placement;
  plant: Plant | undefined;
  conflicting: boolean;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `placed-${placement.id}`,
    data: { kind: "placed", placement },
  });

  if (!plant) return null;

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{
        position: "absolute",
        left: placement.x_inches * PIXELS_PER_INCH,
        top: placement.y_inches * PIXELS_PER_INCH,
        width: placement.spacing_inches * PIXELS_PER_INCH,
        height: placement.spacing_inches * PIXELS_PER_INCH,
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.4 : 1,
      }}
      className={`group cursor-grab rounded border-2 ${
        conflicting ? "border-red-500 bg-red-200" : `border-white ${PALETTE_COLORS[plant.category]}`
      } flex items-center justify-center text-[10px] font-medium text-white active:cursor-grabbing`}
    >
      <span className="pointer-events-none truncate px-1 text-center leading-tight">
        {plant.common_name}
      </span>
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="absolute -right-2 -top-2 hidden h-5 w-5 items-center justify-center rounded-full bg-zinc-800 text-white shadow group-hover:flex"
        aria-label="Remove plant"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
