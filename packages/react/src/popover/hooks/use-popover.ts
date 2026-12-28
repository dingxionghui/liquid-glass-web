import { useContext } from "react";
import { PopoverContext } from "../context";

function usePopover(part: string) {
  const popover = useContext(PopoverContext);
  if (!popover) {
    throw new Error(`${part} must be used inside Popover`);
  }
  return popover;
}

export { usePopover };
