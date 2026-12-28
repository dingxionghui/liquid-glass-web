import {
  SIRI_DISMISS,
  SIRI_DROP,
  SIRI_FADE,
  SIRI_GROW,
  SIRI_LABEL_DOTS,
  SIRI_OPEN,
  SIRI_POP,
  SIRI_PRESS,
  SIRI_QUICK,
  SIRI_RETRACT,
  SIRI_SETTLE,
  SIRI_SHAPE_KEYS,
  SIRI_SLOW,
  SIRI_SNAP,
  SIRI_STRETCH,
  SIRI_TAIL,
} from "../constants/siri.const";
import { Spring } from "../primitives/spring";
import type { SpringSpec } from "../primitives/spring-spec";
import type {
  ISiriCue,
  ISiriOptions,
  ISiriShape,
  ISiriSizes,
} from "./interface";
import { shapeFor } from "./utils/shape.util";

const length = () => new Spring(0.05, 0.6);
const amount = () => new Spring(0.001, 0.01);

class SiriMotion {
  readonly width = length();
  readonly height = length();
  readonly top = length();
  readonly corner = length();
  readonly round = amount();
  readonly fadeFrom = length();
  readonly fadeTo = length();
  readonly tint = amount();
  readonly bend = length();
  readonly reach = length();
  readonly lightX = length();
  readonly lightY = length();
  readonly glass = amount();
  readonly neck = amount();
  readonly tail = length();
  readonly wave = amount();
  readonly dots = amount();
  readonly open = amount();
  readonly glow = amount();
  readonly label = amount();
  readonly answer = amount();
  readonly press = amount();
  readonly pull = length();
  private readonly springs = [
    ...SIRI_SHAPE_KEYS.map((key) => this[key]),
    this.lightX,
    this.lightY,
    this.glass,
    this.neck,
    this.tail,
    this.wave,
    this.dots,
    this.open,
    this.glow,
    this.label,
    this.answer,
    this.press,
    this.pull,
  ];
  private cues: Array<ISiriCue> = [];
  private clock = 0;

  reset(shape: ISiriShape) {
    for (const spring of this.springs) {
      spring.reset(0);
    }
    for (const key of SIRI_SHAPE_KEYS) {
      this[key].reset(shape[key]);
    }
    this.cues = [];
  }

  enter(options: ISiriOptions, sizes: ISiriSizes, last: ISiriOptions) {
    const { phase, labelled, island } = options;
    const same = phase === last.phase;
    const shape = shapeFor(options, sizes);
    if (!same) {
      this.cues = [];
    }
    const drips = !island && !same;
    const falls = drips && phase === "listening" && last.phase === "idle";
    if (falls) {
      this.go(this.neck, 1, SIRI_QUICK);
      this.go(this.neck, 0, SIRI_SNAP, 0.24);
      this.go(this.tail, SIRI_TAIL, SIRI_QUICK);
      this.go(this.tail, 0, SIRI_SNAP, 0.32);
    } else if (drips) {
      const leaves = phase === "idle";
      this.go(this.neck, leaves ? 1 : 0, SIRI_QUICK);
      this.go(this.tail, leaves ? SIRI_TAIL : 0, SIRI_QUICK);
    }
    switch (phase) {
      case "listening":
        this.morph(shape, island ? SIRI_POP : SIRI_DROP);
        this.light(0, shape.height * 0.045, SIRI_POP);
        this.go(this.glass, 1, SIRI_FADE, island ? 0.12 : falls ? 0.26 : 0);
        this.go(this.wave, 1, SIRI_SLOW, 0.2);
        this.go(this.dots, 0, SIRI_QUICK);
        this.go(this.open, 0, SIRI_QUICK);
        this.go(this.glow, 0, SIRI_FADE);
        this.go(this.label, 0, SIRI_QUICK);
        this.go(this.answer, 0, SIRI_QUICK);
        break;
      case "thinking": {
        const listened = last.phase === "listening";
        const wait = listened && !same ? 0.08 : 0;
        this.morph(shape, listened ? SIRI_SETTLE : SIRI_STRETCH, wait);
        this.light(
          labelled ? SIRI_LABEL_DOTS - shape.width / 2 : 0,
          0,
          listened ? SIRI_SETTLE : SIRI_STRETCH,
          wait,
        );
        this.go(this.glass, 1, SIRI_FADE);
        this.go(this.wave, 0, SIRI_QUICK);
        this.go(this.glow, 0, SIRI_FADE);
        this.go(this.answer, 0, SIRI_QUICK);
        this.go(this.label, labelled ? 1 : 0, SIRI_FADE, labelled ? 0.12 : 0);
        if (!same) {
          this.go(this.dots, 1, SIRI_QUICK, wait);
          this.go(this.open, 1, SIRI_OPEN, wait + 0.16);
        }
        break;
      }
      case "answer":
        this.morph(shape, SIRI_GROW, same ? 0 : 0.06);
        this.go(this.glass, 1, SIRI_FADE);
        this.go(this.wave, 0, SIRI_QUICK);
        this.go(this.open, 0, SIRI_QUICK);
        this.go(this.label, 0, SIRI_QUICK);
        if (!same) {
          this.light(0, shape.height / 2, SIRI_GROW, 0.06);
          this.go(this.dots, 0, SIRI_QUICK, 0.16);
          this.go(this.answer, 1, SIRI_FADE, 0.1);
          this.go(this.glow, 1, SIRI_FADE, 0.18);
          this.go(this.glow, 0, SIRI_SLOW, 1.1);
        }
        break;
      default:
        this.morph(shape, island ? SIRI_DISMISS : SIRI_RETRACT);
        this.light(0, 0, SIRI_DISMISS);
        this.go(this.glass, 0, SIRI_FADE, island ? 0.04 : 0);
        for (const spring of [
          this.wave,
          this.dots,
          this.open,
          this.glow,
          this.label,
          this.answer,
        ]) {
          this.go(spring, 0, SIRI_QUICK);
        }
    }
  }

  settlePull() {
    this.pull.target(0, SIRI_PRESS);
  }

  advance(seconds: number) {
    this.clock += seconds;
    const due = this.cues.filter((cue) => cue.at <= this.clock);
    if (due.length > 0) {
      this.cues = this.cues.filter((cue) => cue.at > this.clock);
      for (const cue of due) {
        cue.spring.target(cue.value, cue.spec);
      }
    }
    for (const spring of this.springs) {
      spring.advance(seconds);
    }
    return (
      this.cues.length > 0 || this.springs.some((spring) => !spring.isSettled)
    );
  }

  private go(spring: Spring, value: number, spec: SpringSpec, wait = 0) {
    if (wait > 0) {
      this.cues.push({ at: this.clock + wait, spring, value, spec });
      return;
    }
    this.cues = this.cues.filter((cue) => cue.spring !== spring);
    spring.target(value, spec);
  }

  private morph(shape: ISiriShape, spec: SpringSpec, wait = 0) {
    for (const key of SIRI_SHAPE_KEYS) {
      this.go(this[key], shape[key], spec, wait);
    }
  }

  private light(x: number, y: number, spec: SpringSpec, wait = 0) {
    this.go(this.lightX, x, spec, wait);
    this.go(this.lightY, y, spec, wait);
  }
}

export { SiriMotion };
