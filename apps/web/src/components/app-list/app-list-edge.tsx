import {
  APP_LIST_EDGE_BLURS,
  APP_LIST_EDGE_TINT,
} from "@/constants/components/app-list.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IAppListEdge } from "./interface";

const AppListEdgeBase = ({ label, collapsed, scrolled }: IAppListEdge) => {
  const layer = cn(
    "absolute inset-0 transition-opacity duration-500 ease-title safari:duration-300 safari:ease-out",
    scrolled ? "opacity-100" : "opacity-0",
  );
  return (
    <div
      aria-hidden="true"
      data-glass-ignore=""
      className="pointer-events-none absolute inset-x-0 top-0 h-16"
    >
      {APP_LIST_EDGE_BLURS.map(({ blur, mask }) => (
        <div
          key={blur}
          className={cn(layer, "safari:hidden")}
          style={{
            backdropFilter: blur,
            WebkitBackdropFilter: blur,
            maskImage: mask,
            WebkitMaskImage: mask,
          }}
        />
      ))}
      <div className={layer} style={{ backgroundImage: APP_LIST_EDGE_TINT }} />
      <div
        className={cn(
          "absolute inset-x-0 top-3.5 text-center text-[17px] leading-5 font-semibold tracking-[-0.01em] text-foreground transition-[opacity,translate,filter] ease-title safari:translate-none safari:blur-none safari:duration-300 safari:ease-out",
          collapsed
            ? "translate-y-0 opacity-100 blur-none duration-600"
            : "translate-y-[15px] opacity-0 blur-[4px] duration-900 motion-reduce:translate-y-0 motion-reduce:blur-none",
        )}
      >
        {label}
      </div>
    </div>
  );
};

const AppListEdge = registerComponent("AppListEdge", AppListEdgeBase);

export { AppListEdge };
