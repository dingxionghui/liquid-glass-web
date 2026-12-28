import type { TSiriPhase } from "@liquid-glass/core/siri";

const SIRI_TAP_LABELS: Record<TSiriPhase, string> = {
  idle: "Ask Siri",
  listening: "Stop listening",
  thinking: "Cancel",
  answer: "Close",
};

const SIRI_TAP_NEXT: Record<TSiriPhase, TSiriPhase> = {
  idle: "listening",
  listening: "thinking",
  thinking: "idle",
  answer: "idle",
};

const SIRI_SHIMMER_MASK =
  "linear-gradient(100deg, rgb(0 0 0 / 0.55) 38%, #000 50%, rgb(0 0 0 / 0.55) 62%)";

const SIRI_SHIMMER_FRAMES: Array<Keyframe> = [
  { maskPosition: "120% 0" },
  { maskPosition: "-20% 0" },
];

const SIRI_SHIMMER_TIMING: KeyframeAnimationOptions = {
  duration: 1700,
  iterations: Infinity,
};

export {
  SIRI_SHIMMER_FRAMES,
  SIRI_SHIMMER_MASK,
  SIRI_SHIMMER_TIMING,
  SIRI_TAP_LABELS,
  SIRI_TAP_NEXT,
};
