import type { ITabBarGeometry } from "../tabs/interface";

const TAB_BAR_MARGIN = 28;

const TAB_BAR_DEFAULT_INTERVAL: number = 1 / 60;

const TAB_BAR_MAX_SKIPPED_FRAMES = 2.5;
const TAB_BAR_MAX_DENSITY = 3;
const TAB_BAR_SOURCE_SCALE = 0.16;

const TAB_BAR_TRACK_FILL: [number, number, number] = [0.463, 0.463, 0.502];

const TAB_BAR_TRACK_FILL_LIGHT = 0.12;
const TAB_BAR_TRACK_FILL_DARK = 0.24;
const TAB_BAR_TAP_SLOP = 6;

const TAB_BAR_GEOMETRY: ITabBarGeometry = {
  inset: 4,
  equal: false,
  growX: 16,
  growY: 16,
  puff: null,
  edgeTravel: 0,
};

export {
  TAB_BAR_DEFAULT_INTERVAL,
  TAB_BAR_GEOMETRY,
  TAB_BAR_MARGIN,
  TAB_BAR_MAX_DENSITY,
  TAB_BAR_MAX_SKIPPED_FRAMES,
  TAB_BAR_SOURCE_SCALE,
  TAB_BAR_TAP_SLOP,
  TAB_BAR_TRACK_FILL,
  TAB_BAR_TRACK_FILL_DARK,
  TAB_BAR_TRACK_FILL_LIGHT,
};
