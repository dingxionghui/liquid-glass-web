import {
  TOOLBAR_MENU_HOLD,
  TOOLBAR_PRESS_REACH,
} from "../constants/toolbar.const";
import { isElement } from "../utils/dom.util";
import type { IToolbarPressEvents } from "./interface";

const ITEM_SELECTOR = "[data-toolbar-item]:not([aria-hidden='true'])";

class ToolbarPress {
  private readonly stop = new AbortController();
  private item: HTMLElement | null = null;
  private rect: DOMRect | null = null;
  private pointer: number | null = null;
  private inside = false;
  private swallow = false;
  private timer = 0;

  constructor(
    private readonly element: HTMLElement,
    private readonly events: IToolbarPressEvents,
  ) {
    const { signal } = this.stop;
    element.addEventListener("pointerdown", (e) => this.down(e), { signal });
    element.addEventListener("click", (e) => this.click(e), {
      signal,
      capture: true,
    });
    element.addEventListener(
      "contextmenu",
      (e) => {
        if (this.pointer !== null) {
          e.preventDefault();
        }
      },
      { signal },
    );
    window.addEventListener("pointermove", (e) => this.move(e), {
      signal,
      passive: true,
    });
    window.addEventListener("pointerup", (e) => this.up(e), { signal });
    window.addEventListener("pointercancel", (e) => this.cancel(e), {
      signal,
    });
  }

  private down(e: PointerEvent) {
    this.swallow = false;
    if (this.pointer !== null || e.button !== 0) {
      return;
    }
    const item = this.nearest(e.clientX);
    if (!item || item.getAttribute("aria-disabled") === "true") {
      this.swallow = true;
      return;
    }
    this.swallow = true;
    this.item = item;
    this.pointer = e.pointerId;
    this.rect = item.getBoundingClientRect();
    this.show(true);
    this.events.near(item);
    this.timer = window.setTimeout(() => {
      if (this.inside && this.events.hold(item, e.pointerId)) {
        this.finish();
      }
    }, TOOLBAR_MENU_HOLD);
  }

  private nearest(x: number) {
    let best: HTMLElement | null = null;
    let least = Infinity;
    for (const item of this.element.querySelectorAll<HTMLElement>(
      ITEM_SELECTOR,
    )) {
      const { left, right } = item.getBoundingClientRect();
      const away = Math.max(left - x, x - right, 0);
      if (away < least) {
        least = away;
        best = item;
      }
    }
    return best;
  }

  private move(e: PointerEvent) {
    if (e.pointerId === this.pointer) {
      this.show(this.holds(e));
    }
  }

  private up(e: PointerEvent) {
    if (e.pointerId !== this.pointer) {
      return;
    }
    const item = this.holds(e) ? this.item : null;
    this.finish();
    if (item) {
      item.click();
      this.swallow = true;
    }
    this.events.leave();
  }

  private cancel(e: PointerEvent) {
    if (e.pointerId === this.pointer) {
      this.finish();
      this.events.leave();
    }
  }

  private click(e: MouseEvent) {
    const trailing = this.swallow && e.isTrusted && e.detail > 0;
    this.swallow = false;
    if (trailing && isElement(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  private holds({ clientX, clientY }: PointerEvent) {
    const { rect } = this;
    const reach = TOOLBAR_PRESS_REACH;
    return (
      rect !== null &&
      clientX > rect.left - reach &&
      clientX < rect.right + reach &&
      clientY > rect.top - reach &&
      clientY < rect.bottom + reach
    );
  }

  private show(pressed: boolean) {
    if (pressed !== this.inside) {
      this.inside = pressed;
      this.item?.toggleAttribute("data-pressed", pressed);
    }
  }

  private finish() {
    window.clearTimeout(this.timer);
    this.show(false);
    this.item = null;
    this.rect = null;
    this.pointer = null;
  }

  destroy() {
    this.finish();
    this.stop.abort();
  }
}

export { ToolbarPress };
