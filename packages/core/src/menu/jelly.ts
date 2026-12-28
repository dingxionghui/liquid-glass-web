import {
  MENU_JELLY_CONTROL_LIFT,
  MENU_JELLY_DRAG_FOLLOW,
  MENU_JELLY_DRAG_LEAN,
  MENU_JELLY_GLOW_IN,
  MENU_JELLY_GLOW_OUT,
  MENU_JELLY_LIGHT_FOLLOW,
  MENU_JELLY_SPRING,
} from "../constants/menu-jelly.const";
import type { RectF } from "../primitives/rect";
import { Spring } from "../primitives/spring";

class Jelly {
  touched: boolean = false;
  private readonly press: Spring = new Spring(0.002, 0.02);
  private readonly glow: Spring = new Spring(0.002, 0.02);
  private readonly dragX: Spring = new Spring(0.3, 6);
  private readonly dragY: Spring = new Spring(0.3, 6);
  private readonly lightX: Spring = new Spring(0.3, 6);
  private readonly lightY: Spring = new Spring(0.3, 6);
  private startX: number = 0;
  private startY: number = 0;

  get glowValue(): number {
    return Math.min(Math.max(this.glow.value, 0), 1);
  }

  get lightPositionX(): number {
    return this.lightX.value;
  }

  get lightPositionY(): number {
    return this.lightY.value;
  }

  get isSettled(): boolean {
    return (
      this.press.isSettled &&
      this.glow.isSettled &&
      this.dragX.isSettled &&
      this.dragY.isSettled &&
      this.lightX.isSettled &&
      this.lightY.isSettled
    );
  }

  down(x: number, y: number) {
    this.touched = true;
    this.startX = x;
    this.startY = y;
    this.light(x, y);
    this.press.target(1, MENU_JELLY_SPRING);
    this.glow.target(1, MENU_JELLY_GLOW_IN);
  }

  move(x: number, y: number) {
    this.dragX.target(x - this.startX, MENU_JELLY_DRAG_FOLLOW);
    this.dragY.target(y - this.startY, MENU_JELLY_DRAG_FOLLOW);
    this.lightX.target(x, MENU_JELLY_LIGHT_FOLLOW);
    this.lightY.target(y, MENU_JELLY_LIGHT_FOLLOW);
  }

  release() {
    this.press.target(0, MENU_JELLY_SPRING);
    this.glow.target(0, MENU_JELLY_GLOW_OUT);
    this.dragX.target(0, MENU_JELLY_SPRING);
    this.dragY.target(0, MENU_JELLY_SPRING);
  }

  hover(x: number, y: number) {
    this.touched = false;
    this.light(x, y);
    this.glow.target(1, MENU_JELLY_GLOW_IN);
  }

  leave() {
    this.press.target(0, MENU_JELLY_SPRING);
    this.glow.target(0, MENU_JELLY_GLOW_OUT);
  }

  pressIn() {
    this.press.target(1, MENU_JELLY_SPRING);
  }

  pressOut() {
    this.press.target(0, MENU_JELLY_SPRING);
  }

  private light(x: number, y: number) {
    if (this.glow.value < 0.02) {
      this.lightX.reset(x);
      this.lightY.reset(y);
    } else {
      this.lightX.target(x, MENU_JELLY_LIGHT_FOLLOW);
      this.lightY.target(y, MENU_JELLY_LIGHT_FOLLOW);
    }
  }

  advance(seconds: number) {
    this.press.advance(seconds);
    this.glow.advance(seconds);
    this.dragX.advance(seconds);
    this.dragY.advance(seconds);
    this.lightX.advance(seconds);
    this.lightY.advance(seconds);
  }

  swell(height: number, density: number, amount: number): number {
    return (
      1 +
      (this.press.value * MENU_JELLY_CONTROL_LIFT * density * amount) /
        Math.max(height, 1)
    );
  }

  deformControl(out: RectF, density: number, amount: number) {
    const width: number = Math.max(out.width, 1);
    const height: number = Math.max(out.height, 1);
    const longest: number = Math.max(width, height);
    const shortest: number = Math.min(width, height);
    const dx: number = this.dragX.value;
    const dy: number = this.dragY.value;
    const scale: number = this.swell(height, density, amount);
    const angle: number = Math.atan2(dy, dx);
    const stretch: number =
      (MENU_JELLY_CONTROL_LIFT * density * amount) / height;
    const scaleX: number =
      scale +
      stretch *
        Math.abs((Math.cos(angle) * dx) / longest) *
        Math.min(width / height, 1);
    const scaleY: number =
      scale +
      stretch *
        Math.abs((Math.sin(angle) * dy) / longest) *
        Math.min(height / width, 1);
    const centerX: number =
      out.centerX +
      shortest * Math.tanh((MENU_JELLY_DRAG_LEAN * dx) / shortest) * amount;
    const centerY: number =
      out.centerY +
      shortest * Math.tanh((MENU_JELLY_DRAG_LEAN * dy) / shortest) * amount;
    const halfWidth: number = (width * scaleX) / 2;
    const halfHeight: number = (height * scaleY) / 2;
    out.set(
      centerX - halfWidth,
      centerY - halfHeight,
      centerX + halfWidth,
      centerY + halfHeight,
    );
  }
}

export { Jelly };
