import chevron from "@/assets/symbols/playground/chevron.right.semibold.svg?raw";
import { SfSymbol } from "@/components/ui/sf-symbol";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IToolbarRow } from "./interface";

const ToolbarRowBase = ({ title, svg, selected, onSelect }: IToolbarRow) => {
  return (
    <li className="m-0">
      <button
        type="button"
        onClick={onSelect}
        className={cn(
          "flex h-[52px] w-full items-center px-5 text-left text-[17px] tracking-[-0.02em] outline-none focus-visible:bg-foreground/8 active:bg-foreground/8 active:duration-0",
          selected
            ? "bg-foreground/8"
            : "transition-colors duration-500 ease-out",
        )}
      >
        <SfSymbol svg={svg} className="mr-4 w-7 shrink-0 text-[21px]" />
        <span className="flex-1 truncate">{title}</span>
        <SfSymbol svg={chevron} className="text-[13px] text-faint" />
      </button>
    </li>
  );
};

const ToolbarRow = registerComponent("ToolbarRow", ToolbarRowBase);

export { ToolbarRow };
