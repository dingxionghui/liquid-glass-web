import { TOOLBAR_SWIPE_SLOP } from "../constants/toolbar.const";
import type { IPosition } from "../interface";
import { clamp01 } from "../utils/math.util";
import { capturePointer } from "../utils/pointer.util";
import type { ISwipeEvents } from "./interface";
import { SwipeRelease } from "./swipe-release";
import { ownsSwipe } from "./utils/swipe.util";

class SwipeBack {
  private readonly stop = new AbortController();
  private pointer: number | null = null;
  private start: IPosition = { x: 0, y: 0 };
  private release: SwipeRelease | null = null;
  private width = 1;

  constructor(
    private readonly element: HTMLElement,
    private readonly events: ISwipeEvents,
  ) {
    const { signal } = this.stop;
    element.addEventListener("pointerdown", (e) => this.down(e), { signal });
    element.addEventListener("pointermove", (e) => this.move(e), { signal });
    element.addEventListener("pointerup", (e) => this.up(e), { signal });
    for (const type of ["pointercancel", "lostpointercapture"] as const) {
      element.addEventListener(type, (e) => this.cancel(e), { signal });
    }
  }

  private down(e: PointerEvent) {
    if (this.pointer !== null) {
      if (this.release && e.pointerId !== this.pointer) {
        this.finish(false);
      }
      return;
    }
    if (
      e.button !== 0 ||
      !e.isPrimary ||
      !this.events.enabled() ||
      ownsSwipe(e.target, this.element)
    ) {
      return;
    }
    this.pointer = e.pointerId;
    this.start = { x: e.clientX, y: e.clientY };
  }

  private move(e: PointerEvent) {
    if (e.pointerId !== this.pointer) {
      return;
    }
    const x = e.clientX - this.start.x;
    const y = Math.abs(e.clientY - this.start.y);
    if (!this.release) {
      const slop = TOOLBAR_SWIPE_SLOP;
      if (x < -slop || (y > slop && y > Math.abs(x))) {
        this.pointer = null;
      }
      if (x <= slop || y > x || !this.events.enabled()) {
        return;
      }
      this.start.x += slop;
      this.width = Math.max(this.element.clientWidth, 1);
      this.release = new SwipeRelease(this.width);
      capturePointer(this.element, e.pointerId);
      this.events.begin();
    }
    const progress = this.progressAt(e);
    this.release.sample(progress, e.timeStamp);
    this.events.move(progress);
  }

  private up(e: PointerEvent) {
    if (e.pointerId !== this.pointer) {
      return;
    }
    if (!this.release) {
      this.pointer = null;
      return;
    }
    this.element.addEventListener(
      "click",
      (click) => {
        click.preventDefault();
        click.stopPropagation();
      },
      { capture: true, once: true, signal: AbortSignal.timeout(50) },
    );
    this.finish(this.release.commits(this.progressAt(e), e.timeStamp));
  }

  private cancel(e: PointerEvent) {
    if (e.pointerId === this.pointer) {
      this.finish(false);
    }
  }

  private finish(commit: boolean) {
    const swiping = this.release !== null;
    this.pointer = null;
    this.release = null;
    if (swiping) {
      this.events.end(commit);
    }
  }

  private progressAt(e: PointerEvent) {
    return clamp01((e.clientX - this.start.x) / this.width);
  }

  destroy() {
    this.finish(false);
    this.stop.abort();
  }
}

export { SwipeBack };
