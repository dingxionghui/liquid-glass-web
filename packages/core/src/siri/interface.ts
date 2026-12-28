import type { Program } from "../primitives/program";
import type { Spring } from "../primitives/spring";
import type { SpringSpec } from "../primitives/spring-spec";

type TSiriPhase = "idle" | "listening" | "thinking" | "answer";

interface ISiriVoice {
  low: number;
  mid: number;
  high: number;
}

interface ISiriOptions {
  phase: TSiriPhase;
  labelled: boolean;
  island: boolean;
  maxWidth: number;
  voice: (() => ISiriVoice) | null;
  onDismiss: () => void;
}

interface ISiriElements {
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  body: HTMLElement;
  label: HTMLElement;
  answer: HTMLElement;
}

interface ISiriShape {
  width: number;
  height: number;
  top: number;
  corner: number;
  round: number;
  fadeFrom: number;
  fadeTo: number;
  tint: number;
  bend: number;
  reach: number;
}

interface ISiriSizes {
  host: number;
  label: number;
  answer: number;
}

interface ISiriPull {
  id: number;
  startX: number;
  startY: number;
  moved: boolean;
}

interface ISiriCue {
  at: number;
  spring: Spring;
  value: number;
  spec: SpringSpec;
}

interface ISiriRenderer {
  program: Program;
  vao: WebGLVertexArrayObject | null;
}

export {
  type ISiriCue,
  type ISiriElements,
  type ISiriOptions,
  type ISiriPull,
  type ISiriRenderer,
  type ISiriShape,
  type ISiriSizes,
  type ISiriVoice,
  type TSiriPhase,
};
