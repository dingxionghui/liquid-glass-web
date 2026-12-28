import {
  animate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import {
  POPOVER_BLUR,
  POPOVER_CLOSE,
  POPOVER_OPEN,
  POPOVER_RADIUS,
  POPOVER_SCALE,
} from "../constants/popover.const";
import { MotionGlassView } from "../glass";
import { BackdropContext, GlassContainerContext } from "../glass/context";
import { useMergedRef } from "../hooks/use-merged-ref";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import { usePopover } from "./hooks/use-popover";
import { usePopoverPlace } from "./hooks/use-popover-place";
import { usePopoverScene } from "./hooks/use-popover-scene";
import type { IPopoverPanel } from "./interface";

const PopoverPanelBase = ({
  side = "auto",
  arrow = true,
  blur = POPOVER_BLUR,
  onGone,
  ref,
  className,
  style,
  children,
  onKeyDown,
  ...props
}: IPopoverPanel) => {
  const { id, open, setOpen, colorScheme, trigger } =
    usePopover("Popover.Content");
  const panel = useRef<HTMLDivElement | null>(null);
  const setRef = useMergedRef(panel, ref);
  const place = usePopoverPlace(trigger, panel, side, arrow);
  const placed = place !== null;
  const host = useRef<HTMLDivElement | null>(null);
  const scene = usePopoverScene(host, place);
  const reduced = useReducedMotion();
  const shown = useMotionValue(0);
  const scale = useTransform(shown, (value) =>
    reduced ? 1 : POPOVER_SCALE + (1 - POPOVER_SCALE) * value,
  );
  const opacity = useTransform(shown, [0, 1], [0, 1]);

  useLayoutEffect(() => {
    if (!placed) {
      return;
    }
    const run = animate(shown, open ? 1 : 0, {
      ...(open ? POPOVER_OPEN : POPOVER_CLOSE),
      onComplete: () => {
        if (!open) {
          onGone();
        }
      },
    });
    return () => run.stop();
  }, [open, placed, shown, onGone]);

  useEffect(() => {
    const back = trigger.current;
    const body = panel.current;
    if (!open || !placed || !body) {
      return;
    }
    body.focus({ preventScroll: true });
    return () => {
      if (body.contains(document.activeElement)) {
        back?.focus({ preventScroll: true });
      }
    };
  }, [open, placed, trigger]);

  return createPortal(
    <GlassContainerContext value={null}>
      <BackdropContext value={scene}>
        <div ref={host} data-glass-ignore="" data-glass-popover="">
          <div
            aria-hidden="true"
            className={cn(
              "fixed inset-0 z-[2147483644]",
              !open && "pointer-events-none",
            )}
            onClick={() => setOpen(false)}
          />
          <MotionGlassView
            {...props}
            ref={setRef}
            id={id}
            role="dialog"
            tabIndex={-1}
            colorScheme={colorScheme}
            blur={blur}
            arrow={arrow ? place?.arrow : null}
            className={cn(
              "absolute z-[2147483645] w-max max-w-[calc(100vw-20px)] outline-none",
              !open && "pointer-events-none",
              className,
            )}
            style={{
              borderRadius: POPOVER_RADIUS,
              ...style,
              left: place?.left ?? 0,
              top: place?.top ?? 0,
              transformOrigin: place?.origin,
              scale,
              opacity,
            }}
            onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
              onKeyDown?.(event);
              if (event.key === "Escape" && !event.defaultPrevented) {
                event.stopPropagation();
                setOpen(false);
              }
            }}
          >
            {children}
          </MotionGlassView>
        </div>
      </BackdropContext>
    </GlassContainerContext>,
    document.body,
  );
};

const PopoverPanel = registerComponent("Popover.Panel", PopoverPanelBase);

export { PopoverPanel };
