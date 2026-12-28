import arrowRight from "@/assets/symbols/playground/arrow.right.medium.svg?raw";
import { GlassContainer, GlassView } from "@liquid-glass/react";
import { SfSymbol } from "@/components/ui/sf-symbol";
import { PLAYGROUND_BUTTON_GAP } from "@/constants/components/playground.const";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { PlaygroundPublish } from "./playground-publish";

const PlaygroundButtonsBase = () => {
  return (
    <GlassContainer
      spacing={PLAYGROUND_BUTTON_GAP}
      style={{ gap: PLAYGROUND_BUTTON_GAP }}
      className="flex"
    >
      <GlassView interactive className="flex-1 text-[15px] font-medium">
        <button
          type="button"
          className="flex h-12 w-full touch-none items-center justify-center gap-2 rounded-full whitespace-nowrap"
        >
          Get started
          <SfSymbol svg={arrowRight} className="text-[13px]" />
        </button>
      </GlassView>
      <PlaygroundPublish />
    </GlassContainer>
  );
};

const PlaygroundButtons = registerComponent(
  "PlaygroundButtons",
  PlaygroundButtonsBase,
);

export { PlaygroundButtons };
