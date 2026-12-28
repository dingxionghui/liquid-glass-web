import { SfSymbol } from "@/components/ui/sf-symbol";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IToolbarGlyph } from "./interface";

const ToolbarGlyphBase = ({ svg }: IToolbarGlyph) => {
  return <SfSymbol svg={svg} className="px-[2.75px] text-[21px]" />;
};

const ToolbarGlyph = registerComponent("ToolbarGlyph", ToolbarGlyphBase);

export { ToolbarGlyph };
