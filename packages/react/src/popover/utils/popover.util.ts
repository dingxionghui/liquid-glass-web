import type { TGlassSide } from "@liquid-glass/core/container";
import {
  CONTAINER_ARROW_HEIGHT,
  CONTAINER_ARROW_REACH,
} from "@liquid-glass/core/constants/container";
import {
  POPOVER_MARGIN,
  POPOVER_OPPOSITE,
  POPOVER_SIDES,
} from "../../constants/popover.const";
import type { IPopoverPlace, ISize, TPopoverSide } from "../interface";

function between(value: number, low: number, high: number) {
  return Math.max(low, Math.min(value, high));
}

function sideFor(
  anchor: DOMRect,
  size: ISize,
  gap: number,
  wanted: TPopoverSide,
): TGlassSide {
  const room: Record<TGlassSide, number> = {
    top: anchor.top - size.height,
    bottom: window.innerHeight - anchor.bottom - size.height,
    left: anchor.left - size.width,
    right: document.documentElement.clientWidth - anchor.right - size.width,
  };
  const fits = (side: TGlassSide) => room[side] >= gap + POPOVER_MARGIN;
  if (wanted !== "auto") {
    const other = POPOVER_OPPOSITE[wanted];
    return !fits(wanted) && fits(other) ? other : wanted;
  }
  return (
    POPOVER_SIDES.find(fits) ?? (room.top >= room.bottom ? "top" : "bottom")
  );
}

function placePopover(
  anchor: DOMRect,
  size: ISize,
  wanted: TPopoverSide,
  radius: number,
  arrow: boolean,
): IPopoverPlace {
  const gap = arrow ? CONTAINER_ARROW_HEIGHT : POPOVER_MARGIN;
  const side = sideFor(anchor, size, gap, wanted);
  const vertical = side === "top" || side === "bottom";
  const centerX = anchor.left + anchor.width / 2;
  const centerY = anchor.top + anchor.height / 2;
  const right = document.documentElement.clientWidth - POPOVER_MARGIN;
  const bottom = window.innerHeight - POPOVER_MARGIN;

  const left = vertical
    ? between(
        centerX - size.width / 2,
        POPOVER_MARGIN,
        Math.max(right - size.width, POPOVER_MARGIN),
      )
    : side === "left"
      ? anchor.left - gap - size.width
      : anchor.right + gap;
  const top = vertical
    ? side === "top"
      ? anchor.top - gap - size.height
      : anchor.bottom + gap
    : between(
        centerY - size.height / 2,
        POPOVER_MARGIN,
        Math.max(bottom - size.height, POPOVER_MARGIN),
      );

  const reach = Math.max(
    (vertical ? size.width : size.height) / 2 - radius - CONTAINER_ARROW_REACH,
    0,
  );
  const offset = vertical
    ? between(centerX - left - size.width / 2, -reach, reach)
    : between(centerY - top - size.height / 2, -reach, reach);
  const tip = {
    x: vertical
      ? size.width / 2 + offset
      : side === "left"
        ? size.width + gap
        : -gap,
    y: vertical
      ? side === "top"
        ? size.height + gap
        : -gap
      : size.height / 2 + offset,
  };
  return {
    left: left + window.scrollX,
    top: top + window.scrollY,
    size,
    origin: `${tip.x}px ${tip.y}px`,
    arrow: { side: POPOVER_OPPOSITE[side], offset },
  };
}

function samePlace(a: IPopoverPlace | null, b: IPopoverPlace) {
  return (
    a !== null &&
    a.left === b.left &&
    a.top === b.top &&
    a.size.width === b.size.width &&
    a.size.height === b.size.height &&
    a.origin === b.origin &&
    a.arrow.side === b.arrow.side &&
    a.arrow.offset === b.arrow.offset
  );
}

export { placePopover, samePlace };
