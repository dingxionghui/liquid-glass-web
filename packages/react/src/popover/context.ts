import { createContext } from "react";
import type { IPopoverContext } from "./interface";

const PopoverContext = createContext<IPopoverContext | null>(null);

export { PopoverContext };
