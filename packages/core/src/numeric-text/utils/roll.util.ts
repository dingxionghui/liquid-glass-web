import {
  NUMERIC_TEXT_BLUR,
  NUMERIC_TEXT_ENTER_FRAMES,
  NUMERIC_TEXT_FADE,
  NUMERIC_TEXT_FRAME,
  NUMERIC_TEXT_GLIDE,
  NUMERIC_TEXT_ROLL,
  NUMERIC_TEXT_SCALE,
  NUMERIC_TEXT_TRAVEL,
} from "../../constants/numeric-text.const";
import { Spring } from "../../primitives/spring";
import type { SpringSpec } from "../../primitives/spring-spec";
import type { IRoll, IRollPose } from "../interface";

function curveOf(spec: SpringSpec) {
  const spring = new Spring(0, 0);
  spring.target(1, spec);
  return Array.from({ length: NUMERIC_TEXT_ENTER_FRAMES }, (_, index) => {
    if (index > 0) {
      spring.advance(NUMERIC_TEXT_FRAME);
    }
    return spring.value;
  });
}

const fade = curveOf(NUMERIC_TEXT_FADE);
const roll = curveOf(NUMERIC_TEXT_ROLL);

function sample(curve: Array<number>, seconds: number) {
  const at = Math.max(seconds / NUMERIC_TEXT_FRAME, 0);
  const index = Math.floor(at);
  const from = curve[index] ?? 1;
  return from + ((curve[index + 1] ?? 1) - from) * (at - index);
}

function enterPose(side: number, seconds: number): IRollPose {
  const shown = sample(fade, seconds);
  return {
    y: side * (1 - sample(roll, seconds)),
    scale: NUMERIC_TEXT_SCALE + (1 - NUMERIC_TEXT_SCALE) * shown,
    opacity: shown,
    blur: 1 - shown,
  };
}

function leavePose(side: number, seconds: number): IRollPose {
  const gone = sample(fade, seconds);
  return {
    y: -side * sample(roll, seconds),
    scale: 1 - (1 - NUMERIC_TEXT_SCALE) * gone,
    opacity: 1 - gone,
    blur: gone,
  };
}

function frameOf({ y, scale, opacity, blur }: IRollPose, ink: number) {
  const travel = (y * ink * NUMERIC_TEXT_TRAVEL).toFixed(3);
  const radius = Math.max(blur * ink * NUMERIC_TEXT_BLUR, 0).toFixed(3);
  return {
    transform: `translateY(${travel}px) scale(${scale.toFixed(4)})`,
    opacity: Math.min(Math.max(opacity, 0), 1),
    filter: `blur(${radius}px)`,
  };
}

function framesOf(
  count: number,
  ink: number,
  poseAt: (seconds: number) => IRollPose,
): Array<Keyframe> {
  return Array.from({ length: count }, (_, index) =>
    frameOf(poseAt(index * NUMERIC_TEXT_FRAME), ink),
  );
}

function leaveFrom(entered: IRoll, left: IRoll, now: number) {
  return (seconds: number): IRollPose => {
    const into = enterPose(entered.side, now + seconds - entered.start);
    const out = leavePose(left.side, now + seconds - left.start);
    return {
      y: into.y + out.y,
      scale: into.scale * out.scale,
      opacity: into.opacity * out.opacity,
      blur: Math.hypot(into.blur, out.blur),
    };
  };
}

function glideAt(from: number, velocity: number, seconds: number) {
  const { omega } = NUMERIC_TEXT_GLIDE;
  const decay = Math.exp(-omega * seconds);
  const pull = velocity + omega * from;
  return {
    value: decay * (from + pull * seconds),
    velocity: decay * (velocity - omega * pull * seconds),
  };
}

export { enterPose, framesOf, glideAt, leaveFrom, leavePose };
