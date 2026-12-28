import type { TGlassSide } from "@liquid-glass/core/container";

const POPOVER_BLUR = 20;
const POPOVER_MARGIN = 10;
const POPOVER_RADIUS = 34;
const POPOVER_SCALE = 0.01;

const POPOVER_OPEN = {
  type: "spring",
  stiffness: 322,
  damping: 28.7,
  mass: 1,
  restDelta: 0.0005,
  restSpeed: 0.005,
} as const;

const POPOVER_CLOSE = {
  type: "spring",
  stiffness: 281,
  damping: 28.5,
  mass: 1,
  restDelta: 0.005,
  restSpeed: 0.1,
} as const;

const POPOVER_OPPOSITE: Record<TGlassSide, TGlassSide> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

const POPOVER_SIDES: Array<TGlassSide> = ["top", "bottom", "right", "left"];

export {
  POPOVER_BLUR,
  POPOVER_CLOSE,
  POPOVER_MARGIN,
  POPOVER_OPEN,
  POPOVER_OPPOSITE,
  POPOVER_RADIUS,
  POPOVER_SCALE,
  POPOVER_SIDES,
};
