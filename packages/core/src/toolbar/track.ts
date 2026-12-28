import { Spring } from "../primitives/spring";
import type { SpringSpec } from "../primitives/spring-spec";
import type { ITrackStep } from "./interface";

class Track {
  private readonly spring: Spring;
  private steps: Array<ITrackStep> = [];
  goal: number;

  constructor(value: number, tolerance = 0.001, velocityTolerance = 0.015) {
    this.spring = new Spring(tolerance, velocityTolerance);
    this.spring.reset(value);
    this.goal = value;
  }

  get value() {
    return this.spring.value;
  }

  get settled() {
    return this.steps.length === 0 && this.spring.isSettled;
  }

  reset(value: number) {
    this.steps = [];
    this.goal = value;
    this.spring.reset(value);
  }

  to(value: number, spec: SpringSpec, delay = 0) {
    this.steps = [];
    return this.then(value, spec, delay);
  }

  then(value: number, spec: SpringSpec, delay = 0) {
    this.goal = value;
    if (delay <= 0 && this.steps.length === 0) {
      this.spring.target(value, spec);
    } else {
      this.steps.push({ value, spec, delay });
    }
    return this;
  }

  advance(seconds: number) {
    let left = seconds;
    for (let step = this.steps[0]; step; step = this.steps[0]) {
      const part = Math.min(step.delay, left);
      this.spring.advance(part);
      left -= part;
      step.delay -= part;
      if (step.delay > 1e-6) {
        return;
      }
      this.steps.shift();
      this.spring.target(step.value, step.spec);
    }
    this.spring.advance(left);
  }
}

export { Track };
