import {
  NUMERIC_TEXT_ENTER_FRAMES,
  NUMERIC_TEXT_FRAME,
  NUMERIC_TEXT_GHOSTS,
  NUMERIC_TEXT_REST,
  NUMERIC_TEXT_SPREAD,
} from "../constants/numeric-text.const";
import { isText } from "../utils/dom.util";
import { reducedMotionQuery } from "../utils/media-query.util";
import { Glyph } from "./glyph";
import { Ink } from "./ink";
import type { ITextLayout } from "./interface";
import { charactersOf, keptEnds, staggerOf } from "./utils/numeric-text.util";

const BLANK = /^\s$/;

function textOf(label: HTMLElement) {
  const { firstChild } = label;
  if (firstChild && isText(firstChild)) {
    return firstChild;
  }
  const text = document.createTextNode("");
  label.append(text);
  return text;
}

class NumericText {
  private readonly layer = document.createElement("span");
  private readonly range = document.createRange();
  private readonly ink = new Ink();
  private readonly text: Text;
  private characters: Array<string>;
  private glyphs: Array<Glyph | null> = [];
  private leaving = new Set<Glyph>();
  private running = false;
  private timer = 0;

  constructor(
    private readonly host: HTMLElement,
    private readonly label: HTMLElement,
  ) {
    this.text = textOf(label);
    this.characters = charactersOf(this.text.data);
    this.label.style.fontVariantLigatures = "none";
    this.layer.setAttribute("aria-hidden", "true");
    this.layer.style.cssText =
      "position:absolute;inset:0;pointer-events:none;user-select:none;font-variant-ligatures:none";
  }

  set(next: string, rises: boolean) {
    if (next === this.text.data) {
      return;
    }
    if (
      reducedMotionQuery?.matches ||
      this.host.getClientRects().length === 0
    ) {
      this.settle();
      this.text.data = next;
      this.characters = charactersOf(next);
      return;
    }

    const now = performance.now() / 1000;
    const before = this.characters;
    const after = charactersOf(next);
    const from = this.measure(before);
    this.text.data = next;
    const to = this.measure(after);
    const moved = {
      x: (from.origin.x - to.origin.x) / to.zoom,
      y: (from.origin.y - to.origin.y) / to.zoom,
    };
    if (!this.running) {
      this.lift(before, from);
    }
    for (const glyph of this.leaving) {
      if (glyph.element.isConnected) {
        glyph.shift(moved);
      } else {
        this.leaving.delete(glyph);
      }
    }
    for (const glyph of this.glyphs) {
      glyph?.shift(moved);
    }

    const { head, tail } = keptEnds(before, after);
    const outgoing = before.length - tail;
    const incoming = after.length - tail;
    const leaveStep = staggerOf(outgoing - head);
    const enterStep = staggerOf(incoming - head);
    const side = rises ? 1 : -1;

    for (let index = head; index < outgoing; index++) {
      const glyph = this.glyphs[index];
      if (glyph) {
        glyph.leave(side, now, (index - head) * leaveStep);
        this.leaving.add(glyph);
      }
    }
    for (const glyph of this.leaving) {
      if (this.leaving.size <= NUMERIC_TEXT_GHOSTS) {
        break;
      }
      glyph.element.remove();
      this.leaving.delete(glyph);
    }
    this.glyphs = after.map((character, index) => {
      const box = to.boxes[index];
      const kept = index < head || index >= incoming;
      if (kept && box) {
        const glyph =
          this.glyphs[index < head ? index : index - incoming + outgoing] ??
          null;
        glyph?.glide(box, now);
        return glyph;
      }
      const glyph = box ? this.create(character) : null;
      if (glyph && box) {
        glyph.place(box);
        glyph.enter(side, now, (index - head) * enterStep);
      }
      return glyph;
    });
    this.characters = after;

    const lasts =
      (NUMERIC_TEXT_ENTER_FRAMES * NUMERIC_TEXT_FRAME + NUMERIC_TEXT_SPREAD) *
      1000;
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(
      () => this.settle(),
      lasts + NUMERIC_TEXT_REST,
    );
  }

  private lift(characters: Array<string>, { boxes }: ITextLayout) {
    this.running = true;
    this.ink.use(getComputedStyle(this.label));
    this.glyphs = characters.map((character, index) => {
      const box = boxes[index];
      const glyph = box ? this.create(character) : null;
      if (box) {
        glyph?.place(box);
      }
      return glyph;
    });
    this.label.style.setProperty("-webkit-text-fill-color", "transparent");
    this.host.append(this.layer);
  }

  private create(character: string) {
    if (BLANK.test(character)) {
      return null;
    }
    const glyph = new Glyph(character, this.ink.of(character));
    this.layer.append(glyph.element);
    return glyph;
  }

  private measure(characters: Array<string>): ITextLayout {
    const { left, top, width } = this.host.getBoundingClientRect();
    const { offsetWidth } = this.host;
    const zoom = Math.abs(width - offsetWidth) < 1 ? 1 : width / offsetWidth;
    const density = window.devicePixelRatio || 1;
    let offset = 0;
    const boxes = characters.map((character) => {
      this.range.setStart(this.text, offset);
      offset += character.length;
      this.range.setEnd(this.text, offset);
      const rect = this.range.getBoundingClientRect();
      const pixel = Math.floor(rect.left * density + 0.01) / density;
      return {
        indent: Math.max(rect.left - pixel, 0) / zoom,
        x: (rect.left - left) / zoom,
        y: (rect.top - top) / zoom,
        height: rect.height / zoom,
      };
    });
    return { origin: { x: left, y: top }, zoom, boxes };
  }

  private settle() {
    window.clearTimeout(this.timer);
    this.running = false;
    this.glyphs = [];
    this.leaving.clear();
    this.layer.replaceChildren();
    this.layer.remove();
    this.label.style.removeProperty("-webkit-text-fill-color");
  }

  destroy() {
    this.settle();
  }
}

export { NumericText };
