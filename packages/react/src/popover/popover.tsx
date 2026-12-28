import { useCallback, useId, useMemo, useRef, useState } from "react";
import { createCompoundComponent } from "../utils/create-compound-component.util";
import { PopoverContext } from "./context";
import type { IPopover } from "./interface";
import { PopoverContent } from "./popover-content";
import { PopoverTrigger } from "./popover-trigger";

const PopoverBase = ({
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  colorScheme = "auto",
  children,
}: IPopover) => {
  const id = useId();
  const trigger = useRef<HTMLDivElement | null>(null);
  const [own, setOwn] = useState(defaultOpen);
  const open = controlled ?? own;
  const setOpen = useCallback(
    (next: boolean) => {
      setOwn(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );
  const value = useMemo(
    () => ({ id, open, setOpen, colorScheme, trigger }),
    [id, open, setOpen, colorScheme],
  );
  return <PopoverContext value={value}>{children}</PopoverContext>;
};

const Popover = createCompoundComponent("Popover", PopoverBase, {
  Trigger: PopoverTrigger,
  Content: PopoverContent,
});

export { Popover };
