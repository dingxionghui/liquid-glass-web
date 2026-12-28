const PASSAGE_UNIFORMS = [
  "uFrom",
  "uTo",
  "uSize",
  "uDensity",
  "uFocus",
  "uFromLens",
  "uToLens",
  "uRing",
  "uBand",
  "uEdge",
  "uJelly",
  "uReveal",
  "uBurn",
  "uFade",
  "uSeconds",
  "uDark",
] as const;

const PASSAGE_SECONDS = 1.45;
const PASSAGE_MAX_STEP = 1 / 30;

const PASSAGE_CALM_FRAMES = 1;
const PASSAGE_CALM_STEP = 24;
const PASSAGE_WAIT = 400;
const PASSAGE_PATIENCE = 1500;

const PASSAGE_MAX_DENSITY = 2;
const PASSAGE_MOVING_DENSITY = 1.25;
const PASSAGE_MOVING_PIXELS = 2_600_000;
const PASSAGE_MAX_PIXELS = 6_000_000;
const PASSAGE_MAX_TEXTURE = 4096;

const PASSAGE_CANVAS_STYLE =
  "position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none";

export {
  PASSAGE_CALM_FRAMES,
  PASSAGE_CALM_STEP,
  PASSAGE_CANVAS_STYLE,
  PASSAGE_MAX_DENSITY,
  PASSAGE_MAX_PIXELS,
  PASSAGE_MAX_STEP,
  PASSAGE_MAX_TEXTURE,
  PASSAGE_MOVING_DENSITY,
  PASSAGE_MOVING_PIXELS,
  PASSAGE_PATIENCE,
  PASSAGE_SECONDS,
  PASSAGE_UNIFORMS,
  PASSAGE_WAIT,
};
