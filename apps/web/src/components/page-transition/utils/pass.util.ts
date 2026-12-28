import { flushSync } from "react-dom";
import type { IPassageRoute } from "../interface";
import { Passage } from "../passage";

function passThrough(route: IPassageRoute) {
  const { leave } = route;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    leave();
    return;
  }
  if (Passage.get()?.play(route)) {
    return;
  }
  if (document.startViewTransition) {
    document.startViewTransition(() => flushSync(leave));
    return;
  }
  leave();
}

function warmPassage() {
  Passage.get();
}

export { passThrough, warmPassage };
