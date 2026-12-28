import { useLayoutEffect, useRef, useState } from "react";
import { NumericText as Roller } from "@liquid-glass/core/numeric-text";
import { useMergedRef } from "../hooks/use-merged-ref";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import type { INumericText } from "./interface";

const NumericTextBase = ({
  children,
  value,
  countsDown = false,
  className,
  ref,
  ...props
}: INumericText) => {
  const text = String(children);
  const [first] = useState(text);
  const host = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const roller = useRef<Roller | null>(null);
  const shown = useRef(value);
  const setRef = useMergedRef(host, ref);

  useLayoutEffect(() => {
    if (!host.current || !label.current) {
      return;
    }
    const created = new Roller(host.current, label.current);
    roller.current = created;
    return () => {
      created.destroy();
      roller.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    const last = shown.current;
    shown.current = value;
    roller.current?.set(
      text,
      value === undefined || last === undefined || value === last
        ? !countsDown
        : value > last,
    );
  }, [text, value, countsDown]);

  return (
    <span
      {...props}
      ref={setRef}
      className={cn("relative inline-block whitespace-pre", className)}
    >
      <span ref={label}>{first}</span>
    </span>
  );
};

const NumericText = registerComponent("NumericText", NumericTextBase);

export { NumericText };
