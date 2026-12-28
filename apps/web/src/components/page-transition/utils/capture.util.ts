import {
  PASSAGE_MAX_DENSITY,
  PASSAGE_MAX_PIXELS,
  PASSAGE_MAX_TEXTURE,
} from "@/constants/components/page-transition.const";
import { DomBackdrop } from "@liquid-glass/core";
import type { IPassageFocus, IPassageView } from "../interface";

function measureView(): IPassageView {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const density = Math.min(
    window.devicePixelRatio || 1,
    PASSAGE_MAX_DENSITY,
    PASSAGE_MAX_TEXTURE / Math.max(width, height),
    Math.sqrt(PASSAGE_MAX_PIXELS / (width * height)),
  );
  return { width, height, density };
}

function measureFocus(page: HTMLElement, link: HTMLElement): IPassageFocus {
  const lens = page.querySelector("[data-glass-view]") ?? link;
  const { left, top, width, height } = lens.getBoundingClientRect();
  return {
    x: left + width / 2,
    y: top + height / 2,
    radius: Math.min(width, height) / 2,
  };
}

function arrivedRoot(left: HTMLElement) {
  const root = document.getElementById("root");
  return root && !left.isConnected && root.offsetHeight > 0 ? root : null;
}

function capturePage(
  page: HTMLElement,
  { width, height, density }: IPassageView,
) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  const ctx = canvas.getContext("2d", { alpha: false });
  const backdrop = new DomBackdrop(
    page,
    () => {},
    Math.max(width, height * 1.5) * density,
    () => false,
  );
  try {
    backdrop.poll();
    const image = backdrop.image();
    const box = backdrop.box();
    if (!ctx || !image || !box) {
      return null;
    }
    ctx.scale(canvas.width / width, canvas.height / height);
    ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(image.source, box.x, box.y, box.w, box.h);
    return canvas;
  } finally {
    backdrop.destroy();
  }
}

export { arrivedRoot, capturePage, measureFocus, measureView };
