import type { IInk } from "./interface";

class Ink {
  private readonly context = document.createElement("canvas").getContext("2d");
  private readonly known = new Map<string, IInk>();
  private font = "";

  use(style: CSSStyleDeclaration) {
    const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if (this.context && font !== this.font) {
      this.font = font;
      this.context.font = font;
      this.known.clear();
    }
  }

  of(character: string) {
    const found = this.known.get(character);
    if (found) {
      return found;
    }
    const metrics = this.context?.measureText(character);
    const ink = metrics
      ? {
          height:
            metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent,
          x:
            (metrics.actualBoundingBoxRight - metrics.actualBoundingBoxLeft) /
            2,
          y:
            metrics.fontBoundingBoxAscent +
            (metrics.actualBoundingBoxDescent -
              metrics.actualBoundingBoxAscent) /
              2,
        }
      : { height: 0, x: 0, y: 0 };
    this.known.set(character, ink);
    return ink;
  }
}

export { Ink };
