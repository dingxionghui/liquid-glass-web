import { SpringSpec } from "../primitives/spring-spec";

const SIRI_MARGIN = 44;
const SIRI_CANVAS_STEP = 64;
const SIRI_MAX_DENSITY = 3;
const SIRI_MAX_STEP = 1 / 24;
const SIRI_MAX_WIDTH = 366;
const SIRI_SIDE_INSET = 18;
const SIRI_PRESS_SWELL = 0.035;
const SIRI_PULL_SLOP = 5;
const SIRI_PULL_EXTENT = 70;
const SIRI_PULL_DISMISS = -28;
const SIRI_NECK = 64;
const SIRI_TAIL = 64;
const SIRI_TIP = 28;
const SIRI_TIP_SPAN = 80;
const SIRI_TIP_MELT = 34;
const SIRI_REDUCED_SPEED = 0.25;

const SIRI_SHAPE_KEYS = [
  "width",
  "height",
  "top",
  "corner",
  "round",
  "fadeFrom",
  "fadeTo",
  "tint",
  "bend",
  "reach",
] as const;

const SIRI_IDLE = {
  width: 126,
  height: 37,
  top: 14,
  corner: 18.5,
  round: 0,
  fadeFrom: 0,
  fadeTo: 0,
  tint: 1,
  bend: 0,
  reach: 12,
};

const SIRI_HIDDEN = {
  ...SIRI_IDLE,
  width: 60,
  height: 60,
  top: -112,
  corner: 30,
  round: 1,
};

const SIRI_ORB = {
  width: 168,
  height: 128,
  top: 4,
  corner: 64,
  round: 1,
  fadeFrom: 76,
  fadeTo: 34,
  tint: 0.07,
  bend: 64,
  reach: 48,
};

const SIRI_DROPLET = {
  ...SIRI_ORB,
  width: 104,
  height: 104,
  top: 33,
  corner: 52,
  fadeFrom: 62,
  fadeTo: 28,
  bend: 52,
  reach: 39,
};

const SIRI_PILL = {
  width: 142,
  height: 56,
  top: 10,
  corner: 28,
  round: 0,
  fadeFrom: 26,
  fadeTo: -14,
  tint: 0.5,
  bend: 22,
  reach: 18,
};

const SIRI_CARD = {
  width: SIRI_MAX_WIDTH,
  height: 92,
  top: 10,
  corner: 38,
  round: 0,
  fadeFrom: 58,
  fadeTo: -8,
  tint: 0.45,
  bend: 26,
  reach: 22,
};

const SIRI_SHORT_CARD = 100;

const SIRI_LABEL_LEFT = 62;
const SIRI_LABEL_RIGHT = 26;
const SIRI_LABEL_DOTS = 33;

const SIRI_POP = new SpringSpec(0.7, 0.44);
const SIRI_SETTLE = new SpringSpec(0.86, 0.36);
const SIRI_STRETCH = new SpringSpec(0.7, 0.48);
const SIRI_GROW = new SpringSpec(0.78, 0.5);
const SIRI_DISMISS = new SpringSpec(0.95, 0.38);
const SIRI_DROP = new SpringSpec(0.84, 0.9);
const SIRI_SNAP = new SpringSpec(1, 0.3);
const SIRI_RETRACT = new SpringSpec(1, 0.62);
const SIRI_OPEN = new SpringSpec(0.72, 0.56);
const SIRI_QUICK = new SpringSpec(1, 0.22);
const SIRI_FADE = new SpringSpec(1, 0.42);
const SIRI_SLOW = new SpringSpec(1, 0.8);
const SIRI_PRESS = new SpringSpec(0.6, 0.32);
const SIRI_TRACK = new SpringSpec(1, 0.09);

export {
  SIRI_CANVAS_STEP,
  SIRI_CARD,
  SIRI_DISMISS,
  SIRI_DROP,
  SIRI_DROPLET,
  SIRI_FADE,
  SIRI_GROW,
  SIRI_HIDDEN,
  SIRI_IDLE,
  SIRI_LABEL_DOTS,
  SIRI_LABEL_LEFT,
  SIRI_LABEL_RIGHT,
  SIRI_MARGIN,
  SIRI_MAX_DENSITY,
  SIRI_MAX_STEP,
  SIRI_MAX_WIDTH,
  SIRI_NECK,
  SIRI_OPEN,
  SIRI_ORB,
  SIRI_PILL,
  SIRI_POP,
  SIRI_PRESS,
  SIRI_PRESS_SWELL,
  SIRI_PULL_DISMISS,
  SIRI_PULL_EXTENT,
  SIRI_PULL_SLOP,
  SIRI_QUICK,
  SIRI_REDUCED_SPEED,
  SIRI_RETRACT,
  SIRI_SETTLE,
  SIRI_SHAPE_KEYS,
  SIRI_SHORT_CARD,
  SIRI_SIDE_INSET,
  SIRI_SLOW,
  SIRI_SNAP,
  SIRI_STRETCH,
  SIRI_TAIL,
  SIRI_TIP,
  SIRI_TIP_MELT,
  SIRI_TIP_SPAN,
  SIRI_TRACK,
};
