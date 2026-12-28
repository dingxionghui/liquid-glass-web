import { PASSAGE_SECONDS } from "@/constants/components/page-transition.const";
import { clamp01, lerp } from "@liquid-glass/core/utils/math";
import type { IPassageFocus, IPassagePose, IPassageView } from "../interface";

function during(time: number, start: number, end: number) {
  return clamp01((time - start) / (end - start));
}

function smooth(x: number) {
  return x * x * (3 - 2 * x);
}

function spring(time: number, damping: number, pace: number) {
  if (time <= 0) {
    return 0;
  }
  const swing = pace * Math.sqrt(1 - damping * damping);
  const decay = Math.exp(-damping * pace * time);
  return (
    1 -
    decay *
      (Math.cos(swing * time) +
        ((damping * pace) / swing) * Math.sin(swing * time))
  );
}

function poseAt(
  time: number,
  focus: IPassageFocus,
  { width, height }: IPassageView,
): IPassagePose {
  const reach = Math.hypot(
    Math.max(focus.x, width - focus.x),
    Math.max(focus.y, height - focus.y),
  );
  const widest = Math.min(width, height) * 0.26;
  const goal = Math.log((reach + widest * 2.4) / focus.radius);
  const squeeze = 1 - 0.13 * Math.sin(Math.PI * during(time, 0, 0.3));
  const growth = Math.exp(goal * during(time, 0.12, 0.84) ** 1.8);
  const ring = focus.radius * squeeze * growth;
  const landed = spring(time - 0.42, 0.66, 9.6);
  const turned = spring(time - 0.42, 0.58, 11);
  return {
    from: {
      zoom: focus.radius / ring,
      streak: 0.86 * during(time, 0.08, 0.6) ** 1.6,
      twist: -1.25 * during(time, 0.08, 0.84) ** 1.9,
    },
    to: {
      zoom: lerp(1.9, 1, landed),
      streak: 0.72 * Math.max(1 - landed, 0) ** 1.2,
      twist: 0.95 * (1 - turned),
    },
    ring,
    band: Math.min(ring * 0.6, widest),
    edge: smooth(during(time, 0.14, 0.44)),
    jelly: 0.11 * Math.exp(-3.6 * time) * Math.sin(15 * time),
    reveal: smooth(during(time, 0.32, 0.56)),
    burn: smooth(during(time, 0.12, 0.55)),
    fade: smooth(during(time, PASSAGE_SECONDS - 0.2, PASSAGE_SECONDS)),
  };
}

export { poseAt };
