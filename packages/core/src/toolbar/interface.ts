import type { GlassContainerLayer } from "../container/container";
import type { IGlassShapeHandle } from "../container/interface";
import type { TRgba } from "../interface";
import type { SpringSpec } from "../primitives/spring-spec";
import type { Pulse } from "./pulse";
import type { StripBackdrop } from "./strip-backdrop";
import type { Track } from "./track";

type TToolbarSide = "leading" | "trailing" | "start" | "center" | "end";
type TToolbarEdge = "top" | "bottom";
type TToolbarAnchor = "left" | "center" | "right";
type TToolbarMode = "animate" | "scrub" | "jump";
type TToolbarGroups = Array<IToolbarGroup>;
type TToolbarBars = Record<TToolbarSide, TToolbarGroups>;
type TStripEdge = TToolbarEdge;

interface IToolbarMetrics {
  height: number;
  inset: number;
  gap: number;
  pad: number;
  margin: number;
  offset: number;
}

interface IToolbarSlot {
  id: string;
  width: number;
}

interface IToolbarGroup {
  slots: Array<IToolbarSlot>;
  glass: boolean;
  tint: string | null;
}

interface ITrackStep {
  delay: number;
  value: number;
  spec: SpringSpec;
}

interface IGlyph {
  id: string;
  lead: number;
  width: number;
  leaving: boolean;
  place: Track;
  fade: Track;
  blur: Track;
}

interface IShell {
  index: number;
  signature: string;
  leaving: boolean;
  color: TRgba | null;
  width: Track;
  inset: Track;
  growX: Track;
  growY: Track;
  presence: Track;
  glass: Track;
  tint: Track;
  pulse: Pulse;
  glyphs: Map<string, IGlyph>;
}

interface IGoal extends ITrackStep {
  track: Track;
  from: number;
}

interface IShellFrame {
  width: number;
  center: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  tint: TRgba | null;
}

interface IGlyphFrame {
  left: number;
  width: number;
  opacity: number;
  blur: number;
}

interface IShellLayout {
  index: number;
  leaving: boolean;
  glyphs: Array<Pick<IGlyph, "id" | "leaving">>;
}

interface IStripLayer {
  element: HTMLElement;
  x: number;
  dim: number;
}

interface IStripPage {
  canvas: HTMLCanvasElement;
  stale: boolean;
  stop: () => void;
}

interface IStripSpan {
  top: number;
  height: number;
}

interface IToolbarPage {
  element: HTMLElement;
  dim: HTMLElement;
}

interface IToolbarShell {
  place: HTMLElement;
  element: HTMLElement;
  handle: IGlassShapeHandle;
}

interface IToolbarMount {
  bar: HTMLElement;
  canvas: HTMLCanvasElement;
  layer: GlassContainerLayer;
}

interface IToolbarEntry {
  key: string;
  bars: TToolbarBars;
}

interface IToolbarEvents {
  wake: () => void;
  layout: () => void;
}

interface IToolbarHandlers {
  settle: () => void;
  rest: () => void;
  pop: () => void;
}

interface IToolbarPressEvents {
  hold: (item: HTMLElement, pointer: number) => boolean;
  near: (item: HTMLElement) => void;
  leave: () => void;
}

interface IToolbarMenu {
  open: (pointer?: number) => void;
}

interface IToolbarDock {
  layer: GlassContainerLayer;
  backdrop: StripBackdrop | null;
}

interface ISwipeEvents {
  enabled: () => boolean;
  begin: () => void;
  move: (progress: number) => void;
  end: (commit: boolean) => void;
}

export {
  type IGlyph,
  type IGlyphFrame,
  type IGoal,
  type IShell,
  type IShellFrame,
  type IShellLayout,
  type IStripLayer,
  type IStripPage,
  type IStripSpan,
  type ISwipeEvents,
  type IToolbarDock,
  type IToolbarEntry,
  type IToolbarEvents,
  type IToolbarGroup,
  type IToolbarHandlers,
  type IToolbarMenu,
  type IToolbarMetrics,
  type IToolbarMount,
  type IToolbarPage,
  type IToolbarPressEvents,
  type IToolbarShell,
  type IToolbarSlot,
  type ITrackStep,
  type TStripEdge,
  type TToolbarAnchor,
  type TToolbarBars,
  type TToolbarEdge,
  type TToolbarGroups,
  type TToolbarMode,
  type TToolbarSide,
};
