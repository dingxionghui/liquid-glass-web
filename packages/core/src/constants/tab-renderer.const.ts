import type { TRgba } from "../interface";

const TAB_RENDERER_IDLE_DARK: [TRgba, TRgba, TRgba] = [
  [1.1032, -0.2099, -0.0212, -0.0691],
  [-0.0624, 0.9557, -0.0212, -0.0691],
  [-0.0624, -0.2099, 1.1444, -0.0691],
];

const TAB_RENDERER_IDLE_LIGHT: [TRgba, TRgba, TRgba] = [
  [1.1851, -0.0502, -0.005, -0.2],
  [-0.0149, 1.1499, -0.0051, -0.2],
  [-0.0149, -0.05, 1.1949, -0.2],
];

const TAB_RENDERER_THUMB_DARK: [TRgba, TRgba, TRgba] = [
  [0.703, 0, 0, 0.276],
  [0, 0.703, 0, 0.276],
  [0, 0, 0.703, 0.288],
];

const TAB_RENDERER_THUMB_LIGHT: [TRgba, TRgba, TRgba] = [
  [0, 0, 0, 1],
  [0, 0, 0, 1],
  [0, 0, 0, 1],
];

export {
  TAB_RENDERER_IDLE_DARK,
  TAB_RENDERER_IDLE_LIGHT,
  TAB_RENDERER_THUMB_DARK,
  TAB_RENDERER_THUMB_LIGHT,
};
