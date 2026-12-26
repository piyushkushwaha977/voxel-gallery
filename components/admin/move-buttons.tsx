"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/icons";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";

export type Direction = "up" | "down";

const MOVE = cn(btn({ variant: "ghost", size: "sm" }), "size-11 px-0 disabled:opacity-40");

/** Moves one entry of a list a place up or down. */
export function MoveButtons({
  name,
  canUp,
  canDown,
  onMove,
}: {
  name: string;
  canUp: boolean;
  canDown: boolean;
  onMove: (direction: Direction) => void;
}) {
  return (
    <>
      <button
        type="button"
        data-move="up"
        aria-label={`Move ${name} up`}
        title="Move up"
        disabled={!canUp}
        onClick={() => onMove("up")}
        className={MOVE}
      >
        <Icon name="i-arrow" className="-rotate-90" />
      </button>
      <button
        type="button"
        data-move="down"
        aria-label={`Move ${name} down`}
        title="Move down"
        disabled={!canDown}
        onClick={() => onMove("down")}
        className={MOVE}
      >
        <Icon name="i-arrow" className="rotate-90" />
      </button>
    </>
  );
}

/**
 * Keeps the focus on the entry that was moved. The list re-orders under the button that
 * was pressed, which can drop the focus; this puts it back once the new order arrives,
 * on the other button if this one has reached the end.
 *
 * Give the list `listRef`, each row `data-row={key}`, and call `follow` before a move.
 */
export function useMoveFocus(items: readonly unknown[]) {
  const listRef = useRef<HTMLUListElement>(null);
  const moved = useRef<{ key: string; direction: Direction } | null>(null);

  useEffect(() => {
    const last = moved.current;
    if (!last) return;
    moved.current = null;
    const row = listRef.current?.querySelector(`[data-row="${last.key}"]`);
    const button = (d: Direction) => row?.querySelector<HTMLButtonElement>(`[data-move="${d}"]`);
    const wanted = button(last.direction);
    (wanted?.disabled ? button(last.direction === "up" ? "down" : "up") : wanted)?.focus();
  }, [items]);

  const follow = (key: string, direction: Direction) => {
    moved.current = { key, direction };
  };
  return { listRef, follow };
}
