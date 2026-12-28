import type { TToolbarSide } from "@liquid-glass/core/toolbar";

const TOOLBAR_BACK_ID = "toolbar.back";

const TOOLBAR_TINTS = {
  dark: { accent: "#0091FF", badge: "#FF4245", selected: "#1C1C1E" },
  light: { accent: "#0088FF", badge: "#FF383C", selected: "#FFFFFF" },
};

const TOOLBAR_SIDES: Array<TToolbarSide> = [
  "leading",
  "trailing",
  "start",
  "center",
  "end",
];

export { TOOLBAR_BACK_ID, TOOLBAR_SIDES, TOOLBAR_TINTS };
