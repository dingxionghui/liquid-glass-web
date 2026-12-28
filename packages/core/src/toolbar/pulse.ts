import {
  TOOLBAR_PULSE_HEIGHT,
  TOOLBAR_PULSE_HEIGHT_DELAY,
  TOOLBAR_PULSE_UP,
  TOOLBAR_PULSE_WIDTH,
  TOOLBAR_PULSE_WIDTH_DELAY,
} from "../constants/toolbar.const";
import { Track } from "./track";
import { pulseReach, pulseStep } from "./utils/toolbar.util";

class Pulse {
  private readonly x: [Track, Track] = [new Track(0), new Track(1)];
  private readonly y: [Track, Track] = [new Track(0), new Track(1)];
  private rising: 0 | 1 = 0;

  fire() {
    const up = this.rising;
    const down = up === 0 ? 1 : 0;
    this.x[up].to(1, TOOLBAR_PULSE_UP);
    this.y[up].to(1, TOOLBAR_PULSE_UP);
    this.x[down].to(0, TOOLBAR_PULSE_WIDTH, TOOLBAR_PULSE_WIDTH_DELAY);
    this.y[down].to(0, TOOLBAR_PULSE_HEIGHT, TOOLBAR_PULSE_HEIGHT_DELAY);
    this.rising = down;
  }

  finish() {
    for (const track of [...this.x, ...this.y]) {
      track.reset(track.goal);
    }
  }

  advance(seconds: number) {
    for (const track of [...this.x, ...this.y]) {
      track.advance(seconds);
    }
  }

  get settled() {
    return [...this.x, ...this.y].every((track) => track.settled);
  }

  scale(width: number, height: number): [x: number, y: number] {
    const [xa, xb] = this.x;
    const [ya, yb] = this.y;
    const rx = pulseReach(width);
    const ry = pulseReach(height);
    return [
      pulseStep(rx, xa.value) * pulseStep(rx, xb.value),
      pulseStep(ry, ya.value) * pulseStep(ry, yb.value),
    ];
  }
}

export { Pulse };
