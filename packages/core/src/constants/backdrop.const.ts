const BACKDROP_PINNED_MARGIN = 96;
const BACKDROP_SCENE_MARGIN = 72;
const BACKDROP_SCENE_INTERVAL = 120;
const BACKDROP_IGNORE_SELECTOR = "[data-glass-view], [data-glass-ignore]";
const BACKDROP_MEDIA_SELECTOR = "img, video, canvas:not([data-glass-canvas])";

const BACKDROP_COMPOSITED_PROPERTIES: Array<string> = [
  "opacity",
  "transform",
  "translate",
  "scale",
  "rotate",
  "filter",
];

export {
  BACKDROP_COMPOSITED_PROPERTIES,
  BACKDROP_IGNORE_SELECTOR,
  BACKDROP_MEDIA_SELECTOR,
  BACKDROP_PINNED_MARGIN,
  BACKDROP_SCENE_INTERVAL,
  BACKDROP_SCENE_MARGIN,
};
