import { useLayoutEffect, useMemo, useRef } from "react";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import { StackContext } from "./context";
import type { IStackSurface } from "./interface";

const StackSurfaceBase = ({
  controller,
  store,
  route,
  reach: [left, right],
  docked,
  active,
}: IStackSurface) => {
  const element = useRef<HTMLElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  const { key, screen } = route;
  const { title } = screen.options ?? {};
  const context = useMemo(() => ({ store, route: key }), [store, key]);
  const columns = `minmax(${left}px, 1fr) minmax(0, max-content) minmax(${right}px, 1fr)`;

  useLayoutEffect(() => {
    if (element.current && dim.current) {
      return controller.setPage(key, {
        element: element.current,
        dim: dim.current,
      });
    }
  }, [controller, key]);

  return (
    <section
      ref={element}
      aria-label={title}
      inert={!active}
      tabIndex={-1}
      data-stack-screen=""
      className={cn(
        "invisible absolute inset-0 overflow-hidden rounded-[inherit] bg-(--stack-screen) shadow-[-3px_0_12px_rgb(0_0_0/0.04)] outline-none",
        screen.className,
      )}
    >
      <div
        className={cn(
          "no-scrollbar absolute inset-0 touch-pan-y overflow-y-auto overscroll-contain pt-16",
          docked && "pb-24",
        )}
      >
        <StackContext value={context}>{screen.children}</StackContext>
      </div>
      <div
        style={{ gridTemplateColumns: columns }}
        className="pointer-events-none absolute inset-x-0 top-0 grid h-16 items-center bg-linear-to-b from-(--stack-screen) from-70% to-transparent"
      >
        <h2 className="col-start-2 m-0 truncate text-[17px] leading-[22px] font-semibold tracking-[-0.02em]">
          {title}
        </h2>
      </div>
      <div
        ref={dim}
        aria-hidden="true"
        data-glass-ignore=""
        className="pointer-events-none absolute inset-0 bg-black opacity-0"
      />
    </section>
  );
};

const StackSurface = registerComponent("StackSurface", StackSurfaceBase);

export { StackSurface };
