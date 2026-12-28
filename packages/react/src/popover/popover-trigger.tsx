import type { KeyboardEvent, MouseEvent } from "react";
import { GlassView } from "../glass";
import { useMergedRef } from "../hooks/use-merged-ref";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import { usePopover } from "./hooks/use-popover";
import type { IPopoverTrigger } from "./interface";

const PopoverTriggerBase = ({
  glass = true,
  ref,
  className,
  children,
  onClick,
  onKeyDown,
  ...props
}: IPopoverTrigger) => {
  const { id, open, setOpen, colorScheme, trigger } =
    usePopover("Popover.Trigger");
  const setRef = useMergedRef(trigger, ref);
  return (
    <GlassView
      ref={setRef}
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? id : undefined}
      data-open={open || undefined}
      variant={glass ? "regular" : "none"}
      interactive={glass}
      colorScheme={colorScheme}
      className={cn(
        "cursor-pointer touch-manipulation transition-[-webkit-text-fill-color] duration-200 select-none [&_svg]:transition-opacity",
        "data-[open]:[-webkit-text-fill-color:color-mix(in_srgb,currentColor_30%,transparent)] data-[open]:[&_svg]:opacity-30",
        className,
      )}
      onClick={(event: MouseEvent<HTMLDivElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          setOpen(!open);
        }
      }}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        if (
          !event.defaultPrevented &&
          event.target === event.currentTarget &&
          (event.key === "Enter" || event.key === " ")
        ) {
          event.preventDefault();
          setOpen(!open);
        }
      }}
      {...props}
    >
      {children}
    </GlassView>
  );
};

const PopoverTrigger = registerComponent("Popover.Trigger", PopoverTriggerBase);

export { PopoverTrigger };
