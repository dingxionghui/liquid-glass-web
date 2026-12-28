import {
  MENU_PULL_LEAD,
  MENU_PULL_SOFT,
  MENU_PULL_SPRING,
  MENU_PULL_STRETCH,
} from "../constants/menu-pull.const";
import type { RectF } from "../primitives/rect";
import { Spring } from "../primitives/spring";

function pullAt(offset: number, half: number): number {
  const past = Math.abs(offset) - half;
  const reach = (past + Math.hypot(past, MENU_PULL_SOFT)) / 2;
  const ease = Math.min(Math.abs(offset) / Math.max(half, 1), 1);
  return Math.sign(offset) * MENU_PULL_STRETCH * reach * ease;
}

class MenuPull {
  private readonly shiftX = new Spring(0.0001, 0.001);
  private readonly shiftY = new Spring(0.0001, 0.001);
  private readonly stretch = new Spring(0.0001, 0.001);
  private aimed = [0, 0, 0];

  constructor(
    private readonly pivotX: number,
    private readonly pivotY: number,
  ) {}

  private get springs() {
    return [this.shiftX, this.shiftY, this.stretch];
  }

  get isSettled() {
    return this.springs.every((spring) => spring.isSettled);
  }

  down(x: number, y: number, rest: RectF, density: number) {
    this.aim(x, y, rest, density, 0);
  }

  move(x: number, y: number, rest: RectF, density: number) {
    this.aim(x, y, rest, density, MENU_PULL_LEAD);
  }

  release() {
    this.target([0, 0, 0], 0);
  }

  private aim(
    x: number,
    y: number,
    rest: RectF,
    density: number,
    lead: number,
  ) {
    const alongX = pullAt(
      (x - rest.centerX) / density,
      rest.width / density / 2,
    );
    const alongY = pullAt(
      (y - rest.centerY) / density,
      rest.height / density / 2,
    );
    const taller = Math.abs(alongY) - Math.abs(alongX);
    this.target([alongX, alongY, taller], lead);
  }

  private target(next: Array<number>, lead: number) {
    const kick = 2 * MENU_PULL_SPRING.alpha * lead;
    this.springs.forEach((spring, index) => {
      const to = next[index] ?? 0;
      spring.push((to - (this.aimed[index] ?? 0)) * kick);
      spring.target(to, MENU_PULL_SPRING);
    });
    this.aimed = next;
  }

  advance(seconds: number) {
    for (const spring of this.springs) {
      spring.advance(seconds);
    }
  }

  deform(out: RectF, amount: number) {
    const raw = this.stretch.value * amount;
    const stretch = raw / (1 + Math.abs(raw));
    const width = out.width * (1 - stretch);
    const height = out.height * (1 + stretch);
    const left =
      out.left +
      (out.width - width) * this.pivotX +
      this.shiftX.value * amount * out.width;
    const top =
      out.top +
      (out.height - height) * this.pivotY +
      this.shiftY.value * amount * out.height;
    out.set(left, top, left + width, top + height);
  }
}

export { MenuPull };
