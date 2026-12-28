import { createContext } from "react";
import type { IStackContext } from "./interface";

const StackContext = createContext<IStackContext | null>(null);

export { StackContext };
