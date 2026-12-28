import { isElement } from "../../utils/dom.util";

const OWNER_SELECTOR =
  "input, textarea, select, [contenteditable], [role='slider'], [data-toolbar-shell], [data-swipe-ignore]";

function scrollsBack(element: Element) {
  return (
    element.scrollLeft > 0 &&
    element.scrollWidth > element.clientWidth &&
    /auto|scroll/.test(getComputedStyle(element).overflowX)
  );
}

function ownsSwipe(target: EventTarget | null, root: Element) {
  if (!isElement(target)) {
    return false;
  }
  if (target.closest(OWNER_SELECTOR)) {
    return true;
  }
  for (
    let element: Element | null = target;
    element && element !== root;
    element = element.parentElement
  ) {
    if (scrollsBack(element)) {
      return true;
    }
  }
  return false;
}

export { ownsSwipe };
