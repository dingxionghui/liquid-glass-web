import { useCallback, useState } from "react";
import { registerComponent } from "../utils/register-component.util";
import { usePopover } from "./hooks/use-popover";
import type { IPopoverContent } from "./interface";
import { PopoverPanel } from "./popover-panel";

const PopoverContentBase = (props: IPopoverContent) => {
  const { open } = usePopover("Popover.Content");
  const [present, setPresent] = useState(open);
  const leave = useCallback(() => setPresent(false), []);
  if (open && !present) {
    setPresent(true);
  }
  return present ? <PopoverPanel {...props} onGone={leave} /> : null;
};

const PopoverContent = registerComponent("Popover.Content", PopoverContentBase);

export { PopoverContent };
