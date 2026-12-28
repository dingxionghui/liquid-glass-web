import {
  TOUCH_GLOW_IN,
  TOUCH_GLOW_OUT,
  TOUCH_LEAN,
  TOUCH_LEAN_SWELL,
  TOUCH_LIGHT,
  TOUCH_MAX_STRETCH,
  TOUCH_PRESS,
  TOUCH_PULL,
  TOUCH_RELEASE_RESPONSE,
  TOUCH_SPOT_AWAY,
  TOUCH_SPOT_DELAY,
  TOUCH_SPOT_EDGE,
  TOUCH_SPOT_FILL,
  TOUCH_SPOT_LIGHT,
  TOUCH_SPOT_LIGHT_LONG,
  TOUCH_SPOT_MAX_STRETCH,
  TOUCH_SPOT_RADIUS,
  TOUCH_SPOT_REACH,
  TOUCH_SPOT_SOFT,
  TOUCH_SPOT_SPREAD,
  TOUCH_SPOT_STRETCH,
  TOUCH_STRETCH,
  TOUCH_SWELL,
  TOUCH_SWELL_LARGE,
  TOUCH_WIDE_RADIUS,
} from "../constants/touch.const";
import { Spring } from "../primitives/spring";
import { SpringSpec } from "../primitives/spring-spec";
import type { IPosition } from "../interface";
import { clamp, clamp01, lerp, ramp, touchLight } from "../utils/math.util";
import { holdSelection } from "../utils/pointer.util";
import type { IOwnTransform, ITouchLight, TGlassGlow } from "./interface";

class Touch {
  private readonly press: Spring = new Spring(0.002, 0.02);
  private readonly glow: Spring = new Spring(0.002, 0.02);
  private readonly pullX: Spring = new Spring(0.2, 4);
  private readonly pullY: Spring = new Spring(0.2, 4);
  private readonly lightX: Spring = new Spring(0.2, 4);
  private readonly lightY: Spring = new Spring(0.2, 4);
  private readonly spread: Spring = new Spring(0.002, 0.02);
  private readonly stop: AbortController = new AbortController();
  private away: boolean = false;
  private dim: number = 1;
  private wait: number = 0;
  private pointer: number | null = null;
  private at: IPosition = { x: 0, y: 0 };
  private grabbed: IPosition | null = null;
  private last: number = 0;
  private shift: IPosition = { x: 0, y: 0 };
  private own: IOwnTransform | null = null;

  constructor(
    private readonly element: HTMLElement,
    private readonly wake: () => void,
    private readonly shape: TGlassGlow = "wide",
  ) {
    this.spread.reset(1);
    const { signal }: AbortController = this.stop;
    element.addEventListener("pointerdown", (e: PointerEvent) => this.down(e), {
      signal,
    });
    window.addEventListener("pointermove", (e: PointerEvent) => this.move(e), {
      passive: true,
      signal,
    });
    for (const type of ["pointerup", "pointercancel"] as const) {
      window.addEventListener(type, (e: PointerEvent) => this.up(e), {
        signal,
      });
    }
  }

  get light(): ITouchLight {
    const { offsetWidth, offsetHeight }: HTMLElement = this.element;
    const glow: number = clamp01(this.glow.value);
    const { x, y }: IPosition = { x: this.lightX.value, y: this.lightY.value };
    if (this.shape === "wide") {
      return {
        x,
        y,
        amount: glow * touchLight(offsetWidth, offsetHeight),
        radius: TOUCH_WIDE_RADIUS,
        fill: 0,
      };
    }
    const longest: number = Math.max(offsetWidth, offsetHeight);
    const spread: number = Math.max(this.spread.value, 1);
    const swell: number = 1 + this.swell(offsetWidth, offsetHeight);
    return {
      x,
      y,
      amount:
        glow *
        this.dim *
        lerp(TOUCH_SPOT_LIGHT, TOUCH_SPOT_LIGHT_LONG, ramp(longest, 100, 150)),
      radius:
        TOUCH_SPOT_RADIUS *
        Math.min(offsetWidth, offsetHeight) *
        lerp(1, swell, this.press.value) *
        spread,
      fill: glow * TOUCH_SPOT_FILL,
    };
  }

  get active(): boolean {
    return (
      this.pointer !== null ||
      !this.press.isSettled ||
      !this.glow.isSettled ||
      !this.spread.isSettled ||
      !this.pullX.isSettled ||
      !this.pullY.isSettled
    );
  }

  private down(e: PointerEvent) {
    if (this.pointer !== null || e.button !== 0) {
      return;
    }
    holdSelection(e);
    this.pointer = e.pointerId;
    this.at = { x: e.clientX, y: e.clientY };
    this.grabbed = null;
    this.away = false;
    this.dim = 1;
    this.spread.reset(1);
    if (this.glow.value < 0.02) {
      this.lightX.reset(e.clientX);
      this.lightY.reset(e.clientY);
    }
    this.wait = this.shape === "spot" ? TOUCH_SPOT_DELAY : 0;
    if (this.wait === 0) {
      this.press.target(1, TOUCH_PRESS);
    }
    this.glow.target(1, TOUCH_GLOW_IN);
    this.wake();
  }

  private move(e: PointerEvent) {
    if (e.pointerId === this.pointer) {
      this.at = { x: e.clientX, y: e.clientY };
    }
  }

  private up(e: PointerEvent) {
    if (e.pointerId !== this.pointer) {
      return;
    }
    this.pointer = null;
    const swell: number = this.swell(
      this.element.offsetWidth,
      this.element.offsetHeight,
    );
    const release: SpringSpec = new SpringSpec(
      0.6 - 0.22 * ramp(swell, 0.08, 0.19),
      TOUCH_RELEASE_RESPONSE,
    );
    this.press.target(0, release);
    this.pullX.target(0, release);
    this.pullY.target(0, release);
    this.glow.target(0, TOUCH_GLOW_OUT);
    if (this.shape === "spot") {
      this.spread.target(TOUCH_SPOT_SPREAD, TOUCH_GLOW_OUT);
    }
    this.wake();
  }

  private swell(width: number, height: number): number {
    const shortest: number = Math.min(width, height);
    const grow: number =
      TOUCH_SWELL + (TOUCH_SWELL_LARGE - TOUCH_SWELL) * ramp(shortest, 80, 140);
    return grow / Math.max(width, height, 1);
  }

  advance(now: number) {
    if (!this.active) {
      this.last = 0;
      this.restore();
      return;
    }
    const seconds: number = this.last
      ? Math.min((now - this.last) / 1000, 0.064)
      : 1 / 60;
    this.last = now;
    const el: HTMLElement = this.element;
    const width: number = el.offsetWidth;
    const height: number = el.offsetHeight;

    if (this.pointer !== null) {
      const rect: DOMRect = el.getBoundingClientRect();
      const x: number = this.at.x - (rect.left + rect.width / 2 - this.shift.x);
      const y: number = this.at.y - (rect.top + rect.height / 2 - this.shift.y);
      this.grabbed ??= { x, y };
      const from: IPosition =
        this.shape === "spot" ? { x: 0, y: 0 } : this.grabbed;
      this.pullX.target(x - from.x, TOUCH_PULL);
      this.pullY.target(y - from.y, TOUCH_PULL);
      this.follow(rect);
      if (this.wait > 0) {
        this.wait -= seconds;
        if (this.wait <= 0) {
          this.press.target(1, TOUCH_PRESS);
        }
      }
    }
    for (const s of [
      this.press,
      this.glow,
      this.pullX,
      this.pullY,
      this.lightX,
      this.lightY,
      this.spread,
    ]) {
      s.advance(seconds);
    }

    const swell: number = this.swell(width, height);
    const dx: number = this.pullX.value;
    const dy: number = this.pullY.value;
    const pull: number = Math.hypot(dx, dy);
    let stretchX: number = 0;
    let stretchY: number = 0;
    this.shift = { x: 0, y: 0 };
    if (pull > 0.01) {
      const ux: number = dx / pull;
      const uy: number = dy / pull;
      const reach: number = (Math.abs(ux) * width + Math.abs(uy) * height) / 2;
      const spot: boolean = this.shape === "spot";
      const stretch: number = spot
        ? this.stretchAt(pull - TOUCH_SPOT_EDGE * reach, 1 + swell)
        : TOUCH_MAX_STRETCH *
          Math.tanh(
            (TOUCH_STRETCH * swell * pull * pull) /
              (pull + reach) /
              TOUCH_MAX_STRETCH,
          );
      stretchX = stretch * (ux * ux - uy * uy);
      stretchY = -stretchX;
      const lean: number =
        (spot ? 1 : TOUCH_LEAN + TOUCH_LEAN_SWELL * swell) *
        (1 + swell) *
        stretch;
      this.shift = { x: lean * ux * width, y: lean * uy * height };
    }
    const scale: number = 1 + swell * this.press.value;
    this.apply(scale * (1 + stretchX), scale * (1 + stretchY));
  }

  private stretchAt(past: number, scale: number): number {
    const soft: number = (Math.hypot(past, TOUCH_SPOT_SOFT) + past) / 2;
    const amount: number = (TOUCH_SPOT_STRETCH * soft) / (scale * scale);
    return TOUCH_SPOT_MAX_STRETCH * Math.tanh(amount / TOUCH_SPOT_MAX_STRETCH);
  }

  private follow({ left, top, right, bottom }: DOMRect) {
    if (this.shape === "wide") {
      this.lightX.target(this.at.x, TOUCH_LIGHT);
      this.lightY.target(this.at.y, TOUCH_LIGHT);
      return;
    }
    const x: number = clamp(this.at.x, left, right);
    const y: number = clamp(this.at.y, top, bottom);
    this.lightX.target(x, TOUCH_LIGHT);
    this.lightY.target(y, TOUCH_LIGHT);
    const away: boolean =
      Math.hypot(this.at.x - x, this.at.y - y) > TOUCH_SPOT_REACH;
    this.dim = 1 / Math.max(this.spread.value, 1);
    if (away !== this.away) {
      this.away = away;
      this.spread.target(away ? TOUCH_SPOT_AWAY : 1, TOUCH_GLOW_OUT);
    }
  }

  private apply(scaleX: number, scaleY: number) {
    const { style }: HTMLElement = this.element;
    if (!this.own) {
      const computed: CSSStyleDeclaration = getComputedStyle(this.element);
      const scale: Array<number> =
        computed.scale === "none" ? [1] : computed.scale.split(" ").map(Number);
      const translate: Array<string> =
        computed.translate === "none" ? [] : computed.translate.split(" ");
      this.own = {
        inline: [style.scale, style.translate],
        scale: [scale[0] ?? 1, scale[1] ?? scale[0] ?? 1],
        translate: [translate[0] ?? "0px", translate[1] ?? "0px"],
      };
    }
    const { scale, translate } = this.own;
    style.scale = `${(scale[0] * scaleX).toFixed(5)} ${(scale[1] * scaleY).toFixed(5)}`;
    style.translate = `calc(${translate[0]} + ${this.shift.x.toFixed(3)}px) calc(${translate[1]} + ${this.shift.y.toFixed(3)}px)`;
  }

  private restore() {
    if (this.own) {
      [this.element.style.scale, this.element.style.translate] =
        this.own.inline;
      this.own = null;
      this.shift = { x: 0, y: 0 };
    }
  }

  destroy() {
    this.stop.abort();
    this.restore();
  }
}

export { Touch };
