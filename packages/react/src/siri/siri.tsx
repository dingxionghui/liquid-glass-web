import { useContext, useLayoutEffect, useMemo, useRef } from "react";
import {
  SIRI_LABEL_LEFT,
  SIRI_MAX_WIDTH,
} from "@liquid-glass/core/constants/siri";
import { GlassSiri } from "@liquid-glass/core/siri";
import type { ISiriOptions } from "@liquid-glass/core/siri";
import { SIRI_TAP_LABELS, SIRI_TAP_NEXT } from "../constants/siri.const";
import { BackdropContext } from "../glass";
import { useMergedRef } from "../hooks/use-merged-ref";
import { cn } from "../utils/cn.util";
import { registerComponent } from "../utils/register-component.util";
import type { ISiri } from "./interface";
import { SiriLabel } from "./siri-label";

const SiriBase = ({
  phase,
  onPhaseChange,
  label,
  voice,
  island = true,
  maxWidth = SIRI_MAX_WIDTH,
  className,
  contentClassName,
  children,
  onKeyDown,
  ref,
  ...props
}: ISiri) => {
  const backdrop = useContext(BackdropContext);
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const labelBox = useRef<HTMLSpanElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const glass = useRef<GlassSiri | null>(null);
  const change = useRef(onPhaseChange);
  const setHost = useMergedRef(host, ref);
  const labelled = label !== undefined;

  const options = useMemo<ISiriOptions>(
    () => ({
      phase,
      labelled,
      island,
      maxWidth,
      voice: voice ?? null,
      onDismiss: () => change.current("idle"),
    }),
    [phase, labelled, island, maxWidth, voice],
  );
  const latest = useRef(options);

  useLayoutEffect(() => {
    change.current = onPhaseChange;
    latest.current = options;
    glass.current?.setOptions(options);
  }, [options, onPhaseChange]);

  useLayoutEffect(() => {
    if (
      !host.current ||
      !canvas.current ||
      !body.current ||
      !labelBox.current ||
      !answer.current
    ) {
      return;
    }
    const created = new GlassSiri(
      {
        host: host.current,
        canvas: canvas.current,
        body: body.current,
        label: labelBox.current,
        answer: answer.current,
      },
      () => backdrop?.current ?? null,
      latest.current,
    );
    created.attach();
    glass.current = created;
    return () => {
      created.destroy();
      glass.current = null;
    };
  }, [backdrop]);

  const away = phase === "idle" && !island;

  return (
    <div
      {...props}
      ref={setHost}
      data-glass-ignore=""
      data-siri={phase}
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 z-20 h-0 select-none",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          event.key === "Escape" &&
          phase !== "idle" &&
          !event.defaultPrevented
        ) {
          onPhaseChange("idle");
        }
      }}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 max-w-none -translate-x-1/2"
      />
      <div
        ref={body}
        inert={away}
        className={cn(
          "absolute top-0 left-1/2 overflow-hidden text-white [-webkit-tap-highlight-color:transparent]",
          "bg-black/85 backdrop-blur-xl data-[glass-mode=gl]:bg-transparent data-[glass-mode=gl]:backdrop-blur-none",
          "data-[glass-mode=css]:transition-[width,height,transform,border-radius,visibility] data-[glass-mode=css]:duration-300",
          away ? "pointer-events-none" : "pointer-events-auto",
          phase === "idle" ? "touch-manipulation" : "touch-none",
        )}
      >
        <button
          type="button"
          aria-label={SIRI_TAP_LABELS[phase]}
          className="absolute inset-0 cursor-pointer rounded-[inherit] outline-none focus-visible:ring-1 focus-visible:ring-white/35 focus-visible:ring-inset"
          onClick={() => onPhaseChange(SIRI_TAP_NEXT[phase])}
        />
        <span
          ref={labelBox}
          aria-live="polite"
          style={{ left: SIRI_LABEL_LEFT }}
          className="pointer-events-none absolute top-1/2 origin-left text-[17px] font-medium tracking-[-0.02em] whitespace-nowrap opacity-0"
        >
          <SiriLabel text={phase === "thinking" ? label : undefined} />
        </span>
        <div
          ref={answer}
          inert={phase !== "answer"}
          className={cn(
            "pointer-events-none absolute top-0 left-1/2 px-6 pt-6 pb-10 opacity-0 [&_:is(a,button,input)]:pointer-events-auto",
            contentClassName,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

const Siri = registerComponent("Siri", SiriBase);

export { Siri };
