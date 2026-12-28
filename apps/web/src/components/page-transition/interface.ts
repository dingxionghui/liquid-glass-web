import type { PASSAGE_UNIFORMS } from "@/constants/components/page-transition.const";

type TPassageUniform = (typeof PASSAGE_UNIFORMS)[number];

interface IPassageView {
  width: number;
  height: number;
  density: number;
}

interface IPassageFocus {
  x: number;
  y: number;
  radius: number;
}

interface IPassageLens {
  zoom: number;
  streak: number;
  twist: number;
}

interface IPassagePose {
  from: IPassageLens;
  to: IPassageLens;
  ring: number;
  band: number;
  edge: number;
  jelly: number;
  reveal: number;
  burn: number;
  fade: number;
}

interface IPassageRun {
  page: HTMLElement;
  view: IPassageView;
  focus: IPassageFocus;
  dark: boolean;
  began: number;
  last: number;
  calm: number;
  captured: boolean;
  moving: boolean;
  time: number;
}

interface IPassageRoute {
  page: HTMLElement | null;
  link: HTMLElement;
  leave: () => void;
}

export {
  type IPassageFocus,
  type IPassageLens,
  type IPassagePose,
  type IPassageRoute,
  type IPassageRun,
  type IPassageView,
  type TPassageUniform,
};
