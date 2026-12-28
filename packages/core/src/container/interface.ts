import type { Program } from "../primitives/program";
import type { Spring } from "../primitives/spring";
import type { ILight, TRgba } from "../interface";
import type { Frost } from "./frost";
import type { Touch } from "./touch";

type TGlassMaterial = "regular" | "clear" | "none";
type TGlassColorScheme = "auto" | "light" | "dark";
type TGlassGlow = "wide" | "spot";
type TGlassSide = "top" | "bottom" | "left" | "right";

interface IGlassArrow {
  side: TGlassSide;
  offset: number;
}

interface IGlassShapeOptions {
  variant: TGlassMaterial;
  tint: TRgba | null;
  blur?: number;
  refraction?: number;
  interactive?: boolean;
  colorScheme?: TGlassColorScheme;
  glow?: TGlassGlow;
  arrow?: IGlassArrow | null;
}

interface IGlassShapeHandle {
  update(options: IGlassShapeOptions): void;
  fade(opacity: number): void;
  tint(color: TRgba | null): void;
  remove(): void;
}

interface IGlassShape {
  element: HTMLElement;
  style: CSSStyleDeclaration;
  options: IGlassShapeOptions;
  touch: Touch | null;
  presence: Spring;
  opacity: number;
  tint: TRgba | null;
  material: "regular" | "clear";
}

interface IContainerRenderer {
  program: Program;
  frost: Frost;
  vao: WebGLVertexArrayObject | null;
}

interface IDrawnShape {
  shape: IGlassShape;
  rect: DOMRect;
  radius: [number, number];
  dark: boolean;
}

interface IOwnTransform {
  inline: [scale: string, translate: string];
  scale: [number, number];
  translate: [string, string];
}

interface ITouchLight extends ILight {
  radius: number;
  fill: number;
}

interface IRegion {
  left: number;
  top: number;
  width: number;
  height: number;
}

export {
  type IContainerRenderer,
  type IDrawnShape,
  type IGlassArrow,
  type IGlassShape,
  type IGlassShapeHandle,
  type IGlassShapeOptions,
  type IOwnTransform,
  type IRegion,
  type ITouchLight,
  type TGlassColorScheme,
  type TGlassGlow,
  type TGlassMaterial,
  type TGlassSide,
};
