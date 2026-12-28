import type { Backdrop } from "../backdrop/backdrop";
import { MenuAnchor } from "../menu/anchor";
import type { IMenuAnchorOptions } from "../menu/interface";

class ShellAnchor extends MenuAnchor {
  override readonly ctx = null;

  constructor(
    element: HTMLElement,
    canvas: HTMLCanvasElement,
    backdrop: () => Backdrop | null,
    options: IMenuAnchorOptions,
    private readonly veil: (hidden: boolean) => void,
  ) {
    super(element, canvas, backdrop, options);
  }

  override hide() {
    super.hide();
    this.veil(true);
  }

  override show() {
    super.show();
    this.veil(false);
  }
}

export { ShellAnchor };
