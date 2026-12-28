import type { ComponentProps } from "react";

interface INumericText extends Omit<ComponentProps<"span">, "children"> {
  children: string | number;
  value?: number;
  countsDown?: boolean;
}

export { type INumericText };
