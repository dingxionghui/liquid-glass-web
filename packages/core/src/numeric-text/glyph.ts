import {
  NUMERIC_TEXT_ENTER_FRAMES,
  NUMERIC_TEXT_FRAME,
  NUMERIC_TEXT_GLIDE_FRAMES,
  NUMERIC_TEXT_LEAVE_FRAMES,
  NUMERIC_TEXT_STILL,
} from "../constants/numeric-text.const";
import type { IGlyphBox, IInk, IPoint, IRoll } from "./interface";
import {
  enterPose,
  framesOf,
  glideAt,
  leaveFrom,
  leavePose,
} from "./utils/roll.util";

class Glyph {
  readonly element = document.createElement("span");
  private readonly face = document.createElement("span");
  private box: IGlyphBox = { indent: 0, x: 0, y: 0, height: 0 };
  private entered: IRoll | null = null;
  private rolling: Animation | null = null;
  private gliding: Animation | null = null;
  private offset: IPoint = { x: 0, y: 0 };
  private velocity: IPoint = { x: 0, y: 0 };
  private glidden = 0;

  constructor(
    character: string,
    private readonly ink: IInk,
  ) {
    this.face.textContent = character;
    this.face.style.display = "block";
    this.element.append(this.face);
  }

  place(box: IGlyphBox) {
    const { ink, face } = this;
    this.box = box;
    face.style.textIndent = `${box.indent}px`;
    face.style.transformOrigin = `${ink.x + box.indent}px ${ink.y}px`;
    this.element.style.cssText = `position:absolute;left:${box.x - box.indent}px;top:${box.y}px;height:${box.height}px;line-height:${box.height}px`;
  }

  shift(by: IPoint) {
    const { box } = this;
    this.place({ ...box, x: box.x + by.x, y: box.y + by.y });
  }

  glide(to: IGlyphBox, now: number) {
    const from = this.box;
    const x = glideAt(this.offset.x, this.velocity.x, now - this.glidden);
    const y = glideAt(this.offset.y, this.velocity.y, now - this.glidden);
    this.place(to);
    this.gliding?.cancel();
    this.gliding = null;
    this.offset = { x: x.value + from.x - to.x, y: y.value + from.y - to.y };
    this.velocity = { x: x.velocity, y: y.velocity };
    this.glidden = now;
    if (
      Math.hypot(this.offset.x, this.offset.y) < NUMERIC_TEXT_STILL &&
      Math.hypot(this.velocity.x, this.velocity.y) < 1
    ) {
      this.offset = { x: 0, y: 0 };
      this.velocity = { x: 0, y: 0 };
      return;
    }
    const last = NUMERIC_TEXT_GLIDE_FRAMES - 1;
    this.gliding = this.element.animate(
      Array.from({ length: NUMERIC_TEXT_GLIDE_FRAMES }, (_, index) => {
        const seconds = index * NUMERIC_TEXT_FRAME;
        const left = glideAt(this.offset.x, this.velocity.x, seconds).value;
        const top = glideAt(this.offset.y, this.velocity.y, seconds).value;
        return {
          transform:
            index === last
              ? "translate(0px, 0px)"
              : `translate(${left.toFixed(3)}px, ${top.toFixed(3)}px)`,
        };
      }),
      { duration: last * NUMERIC_TEXT_FRAME * 1000 },
    );
  }

  enter(side: number, now: number, delay: number) {
    this.entered = { side, start: now + delay };
    const roll = this.roll(
      framesOf(NUMERIC_TEXT_ENTER_FRAMES, this.ink.height, (seconds) =>
        enterPose(side, seconds),
      ),
      delay,
    );
    roll.addEventListener("finish", () => roll.cancel());
  }

  leave(side: number, now: number, delay: number) {
    const { entered } = this;
    const arriving =
      entered !== null &&
      now - entered.start < NUMERIC_TEXT_ENTER_FRAMES * NUMERIC_TEXT_FRAME;
    const roll = arriving
      ? this.roll(
          framesOf(
            NUMERIC_TEXT_LEAVE_FRAMES + Math.ceil(delay / NUMERIC_TEXT_FRAME),
            this.ink.height,
            leaveFrom(entered, { side, start: now + delay }, now),
          ),
          0,
        )
      : this.roll(
          framesOf(NUMERIC_TEXT_LEAVE_FRAMES, this.ink.height, (seconds) =>
            leavePose(side, seconds),
          ),
          delay,
        );
    this.face.style.opacity = "0";
    roll.addEventListener("finish", () => this.element.remove());
  }

  private roll(frames: Array<Keyframe>, delay: number) {
    const [first] = frames;
    const duration = (frames.length - 1) * NUMERIC_TEXT_FRAME;
    const total = delay + duration;
    const held =
      delay > 0 && first
        ? [
            { ...first, offset: 0 },
            ...frames.map((frame, index) => ({
              ...frame,
              offset: Math.min((delay + index * NUMERIC_TEXT_FRAME) / total, 1),
            })),
          ]
        : frames;
    this.rolling?.cancel();
    this.rolling = this.face.animate(held, {
      duration: total * 1000,
      fill: "both",
    });
    return this.rolling;
  }
}

export { Glyph };
