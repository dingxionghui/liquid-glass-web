import type { ComponentProps } from "react";
import type { ISiriVoice, TSiriPhase } from "@liquid-glass/core/siri";

interface ISiri extends ComponentProps<"div"> {
  phase: TSiriPhase;
  onPhaseChange: (phase: TSiriPhase) => void;
  label?: string;
  voice?: () => ISiriVoice;
  island?: boolean;
  maxWidth?: number;
  contentClassName?: string;
}

interface ISiriLabel {
  text: string | undefined;
}

export { type ISiri, type ISiriLabel };
