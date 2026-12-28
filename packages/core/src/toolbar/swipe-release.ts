import {
  TOOLBAR_SWIPE_JERK,
  TOOLBAR_SWIPE_PROJECTION,
  TOOLBAR_SWIPE_SAMPLES,
  TOOLBAR_SWIPE_THRESHOLD,
} from "../constants/toolbar.const";
import { clamp } from "../utils/math.util";

class SwipeRelease {
  private readonly velocities: Array<number> = [];
  private readonly accelerations: Array<number> = [];
  private progress = 0;
  private time = 0;
  private velocity = 0;
  private acceleration = 0;

  constructor(private readonly width: number) {}

  sample(progress: number, time: number) {
    const seconds = (time - this.time) / 1000;
    if (this.time > 0 && seconds < 0.001) {
      return;
    }
    if (this.time > 0) {
      const velocity = (progress - this.progress) / seconds;
      const acceleration = clamp(
        (velocity - this.velocity) / seconds,
        this.acceleration - TOOLBAR_SWIPE_JERK,
        this.acceleration + TOOLBAR_SWIPE_JERK,
      );
      this.push(this.velocities, velocity);
      this.push(this.accelerations, acceleration);
      this.velocity = velocity;
      this.acceleration = acceleration;
    }
    this.progress = progress;
    this.time = time;
  }

  commits(progress: number, time: number) {
    if (time - this.time > 80) {
      this.velocities.fill(0);
      this.accelerations.fill(0);
    }
    const velocity = this.average(this.velocities);
    if (this.velocities.length < TOOLBAR_SWIPE_SAMPLES) {
      return velocity > 0;
    }
    const span = TOOLBAR_SWIPE_PROJECTION;
    const projected =
      progress +
      span * velocity +
      0.5 * span * span * this.average(this.accelerations);
    return projected > Math.min(TOOLBAR_SWIPE_THRESHOLD / this.width, 0.5);
  }

  private push(list: Array<number>, value: number) {
    list.push(value);
    if (list.length > TOOLBAR_SWIPE_SAMPLES) {
      list.shift();
    }
  }

  private average(list: Array<number>) {
    return list.reduce((sum, value) => sum + value, 0) / (list.length || 1);
  }
}

export { SwipeRelease };
