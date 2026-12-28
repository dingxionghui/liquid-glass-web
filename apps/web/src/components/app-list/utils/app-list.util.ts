import {
  APP_LIST_APPS,
  APP_LIST_GLYPHS,
  APP_LIST_LEAD_ROWS,
  APP_LIST_TITLE_SCROLL,
} from "@/constants/components/app-list.const";
import type { TApp } from "../interface";

function appGlyph(name: TApp) {
  return (
    APP_LIST_GLYPHS[`/src/assets/symbols/apps/${APP_LIST_APPS[name][0]}.svg`] ??
    ""
  );
}

function riseStyle(index: number) {
  return {
    animationDelay: `${Math.min(index, APP_LIST_LEAD_ROWS + 2) * 22}ms`,
  };
}

function settledTop(top: number) {
  if (top <= 0 || top >= APP_LIST_TITLE_SCROLL) {
    return top;
  }
  return top < APP_LIST_TITLE_SCROLL / 2 ? 0 : APP_LIST_TITLE_SCROLL;
}

export { appGlyph, riseStyle, settledTop };
