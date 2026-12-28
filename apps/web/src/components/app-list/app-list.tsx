import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  APP_LIST_LEAD_ROWS,
  APP_LIST_RISE_CLASS,
  APP_LIST_SETTLE_DELAY,
  APP_LIST_TABS,
  APP_LIST_TITLE_SCROLL,
} from "@/constants/components/app-list.const";
import { cn } from "@liquid-glass/react/utils/cn";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import { AppListEdge } from "./app-list-edge";
import { AppRows } from "./app-rows";
import type { IAppList, TAppTab } from "./interface";
import { riseStyle, settledTop } from "./utils/app-list.util";

const AppListBase = ({ tab, label }: IAppList) => {
  const scroller = useRef<HTMLDivElement>(null);
  const pause = useRef<number>(undefined);
  const offsets = useRef<Map<TAppTab, number>>(new Map<TAppTab, number>());
  const [collapsed, setCollapsed] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const track = (top: number) => {
    setCollapsed(top > APP_LIST_TITLE_SCROLL - 1);
    setScrolled(top > APP_LIST_TITLE_SCROLL + 1);
  };

  const hold = () => clearTimeout(pause.current);

  const settle = (element: HTMLDivElement) => {
    hold();
    if (CSS.supports("font", "-apple-system-body")) {
      return;
    }
    pause.current = window.setTimeout(() => {
      const top = settledTop(element.scrollTop);
      if (top !== element.scrollTop) {
        element.scrollTo({ top, behavior: "smooth" });
      }
    }, APP_LIST_SETTLE_DELAY);
  };

  useEffect(() => () => clearTimeout(pause.current), []);

  useLayoutEffect(() => {
    hold();
    const top = offsets.current.get(tab) ?? 0;
    scroller.current?.scrollTo(0, top);
    track(top);
  }, [tab]);

  const names = APP_LIST_TABS[tab];
  return (
    <>
      <div
        ref={scroller}
        role="tabpanel"
        aria-label={label}
        tabIndex={0}
        className="no-scrollbar absolute inset-0 overflow-y-auto outline-none"
        onScroll={(e) => {
          hold();
          offsets.current.set(tab, e.currentTarget.scrollTop);
          track(e.currentTarget.scrollTop);
        }}
        onScrollEnd={(e) => settle(e.currentTarget)}
        onWheel={hold}
        onTouchStart={hold}
      >
        <div key={tab} className="pb-24">
          <div aria-hidden="true" className={APP_LIST_RISE_CLASS}>
            <div
              className={cn(
                "px-6 pt-9 pb-2 text-[28px] leading-9 font-semibold tracking-[-0.02em] text-foreground transition-opacity duration-200 ease-in-out safari:duration-300 safari:ease-out",
                collapsed && "opacity-0",
              )}
            >
              {label}
            </div>
          </div>
          <AppRows names={names.slice(0, APP_LIST_LEAD_ROWS)} from={1} />
          {tab === "home" ? (
            <div
              className={cn("px-6 py-3", APP_LIST_RISE_CLASS)}
              style={riseStyle(APP_LIST_LEAD_ROWS + 1)}
            >
              <img
                src="/media/cat.jpg"
                alt=""
                draggable={false}
                className="h-52 w-full rounded-[18px] object-cover object-[50%_46%] select-none sm:h-64"
              />
            </div>
          ) : null}
          <AppRows
            names={names.slice(APP_LIST_LEAD_ROWS)}
            from={APP_LIST_LEAD_ROWS + 2}
          />
        </div>
      </div>
      <AppListEdge
        key={tab}
        label={label}
        collapsed={collapsed}
        scrolled={scrolled}
      />
    </>
  );
};

const AppList = registerComponent("AppList", AppListBase);

export { AppList };
