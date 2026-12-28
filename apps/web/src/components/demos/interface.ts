import type { TApp, TAppTab } from "@/components/app-list";
import type { TGlassVariant } from "@liquid-glass/core";
import type { ISiriVoice, TSiriPhase } from "@liquid-glass/react/siri";

type TDemoMaterial = "regular" | "clear";

interface IMaterialPicker {
  value: TDemoMaterial;
  onChange: (value: TDemoMaterial) => void;
}

interface IDraggableLens {
  variant?: TGlassVariant;
}

interface IDemoTab {
  value: TAppTab;
  label: string;
  icon: string;
  selectedIcon: string;
}

interface IDemoLabelTab {
  label: string;
  icon: string;
}

interface IToolbarGlyph {
  svg: string;
}

interface IToolbarHome {
  next: string | undefined;
  selected: TApp | null;
  onOpen: (name: TApp) => void;
  onLists: () => void;
}

interface IToolbarApp {
  name: TApp;
  onClose: () => void;
}

interface IToolbarRow {
  title: string;
  svg: string;
  selected: boolean;
  onSelect: () => void;
}

interface IToolbarApps {
  names: Array<TApp>;
  selected: TApp | null;
  onSelect: (name: TApp) => void;
}

interface ISiriDemoStep {
  phase: TSiriPhase;
  label?: string;
  lasts?: number;
}

type TSiriTopic = "weather" | "timer" | "translate";

interface ISiriQuestion {
  topic: TSiriTopic;
  title: string;
  script: Array<ISiriDemoStep>;
}

interface ISiriAsked {
  topic: TSiriTopic;
  script: Array<ISiriDemoStep>;
  run: number;
}

interface ISiriTimer {
  running: boolean;
  onCancel: () => void;
}

interface ISiriVoiceStyle {
  id: string;
  title: string;
  voice?: () => ISiriVoice;
}

export {
  type IDemoLabelTab,
  type IDemoTab,
  type IDraggableLens,
  type IMaterialPicker,
  type ISiriAsked,
  type ISiriDemoStep,
  type ISiriQuestion,
  type ISiriTimer,
  type ISiriVoiceStyle,
  type IToolbarApp,
  type IToolbarApps,
  type IToolbarGlyph,
  type IToolbarHome,
  type IToolbarRow,
  type TDemoMaterial,
};
