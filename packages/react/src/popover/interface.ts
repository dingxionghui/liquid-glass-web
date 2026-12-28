import type { ComponentProps, ReactNode, RefObject } from "react";
import type {
  IGlassArrow,
  TGlassColorScheme,
  TGlassSide,
} from "@liquid-glass/core/container";

type TPopoverSide = "auto" | TGlassSide;

interface IPopover {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  colorScheme?: TGlassColorScheme;
  children?: ReactNode;
}

interface IPopoverContext {
  id: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  colorScheme: TGlassColorScheme;
  trigger: RefObject<HTMLDivElement | null>;
}

interface IPopoverTrigger extends ComponentProps<"div"> {
  glass?: boolean;
  tint?: string;
}

interface IPopoverContent extends Omit<
  ComponentProps<"div">,
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
> {
  side?: TPopoverSide;
  arrow?: boolean;
  blur?: number;
  tint?: string;
}

interface IPopoverPanel extends IPopoverContent {
  onGone: () => void;
}

interface IPopoverPlace {
  left: number;
  top: number;
  size: ISize;
  origin: string;
  arrow: IGlassArrow;
}

interface ISize {
  width: number;
  height: number;
}

export {
  type IPopover,
  type IPopoverContent,
  type IPopoverContext,
  type IPopoverPanel,
  type IPopoverPlace,
  type IPopoverTrigger,
  type ISize,
  type TPopoverSide,
};
