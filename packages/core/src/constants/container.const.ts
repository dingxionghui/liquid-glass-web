import type { TGlassSide } from "../container/interface";
import { SpringSpec } from "../primitives/spring-spec";

const CONTAINER_BLUR: Record<"clear" | "regular", number> = {
  regular: 25,
  clear: 1.5,
};

const CONTAINER_SOFT_BLUR = 4;

const CONTAINER_FROST_SHARED_SCALE = 4;
const CONTAINER_FROST_MARGIN = 80;

const CONTAINER_PRESENCE: SpringSpec = new SpringSpec(1, 0.35);

const CONTAINER_MAX_DENSITY = 2;
const CONTAINER_MAX_SHAPES = 16;
const CONTAINER_SHADOW_REACH = 52;
const CONTAINER_EDGE_REACH = 12;
const CONTAINER_GRID = 16;
const CONTAINER_ARROW_HEIGHT = 13;
const CONTAINER_ARROW_REACH = 16;

const CONTAINER_ARROW_SIDES: Record<TGlassSide, [number, number]> = {
  top: [0, -1],
  bottom: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

export {
  CONTAINER_ARROW_HEIGHT,
  CONTAINER_ARROW_REACH,
  CONTAINER_ARROW_SIDES,
  CONTAINER_BLUR,
  CONTAINER_EDGE_REACH,
  CONTAINER_FROST_MARGIN,
  CONTAINER_FROST_SHARED_SCALE,
  CONTAINER_GRID,
  CONTAINER_MAX_DENSITY,
  CONTAINER_MAX_SHAPES,
  CONTAINER_PRESENCE,
  CONTAINER_SHADOW_REACH,
  CONTAINER_SOFT_BLUR,
};
