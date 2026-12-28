import { barReach } from "@liquid-glass/core/toolbar";
import {
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useMergedRef } from "../hooks/use-merged-ref";
import { useSystemDark } from "../hooks/use-system-dark";
import { cn } from "../utils/cn.util";
import { createCompoundComponent } from "../utils/create-compound-component.util";
import { useBackPart } from "./hooks/use-back-part";
import { useStackFocus } from "./hooks/use-stack-focus";
import { useToolbarController } from "./hooks/use-toolbar-controller";
import type { IStack } from "./interface";
import { StackScreen } from "./stack-screen";
import { StackSurface } from "./stack-surface";
import { Toolbar } from "./toolbar";
import { ToolbarDock } from "./toolbar-dock";
import { ToolbarSizer } from "./toolbar-sizer";
import { ToolbarStore } from "./toolbar-store";
import { entryOf } from "./utils/layout.util";
import { routesOf, screensOf } from "./utils/stack.util";
import { itemPartsOf, sizesOf } from "./utils/sizes.util";

const StackBase = ({
  path,
  onPathChange,
  colorScheme = "auto",
  className,
  ref,
  children,
  ...props
}: IStack) => {
  const viewport = useRef<HTMLDivElement>(null);
  const sizer = useRef<HTMLDivElement>(null);
  const synced = useRef("");
  const setRef = useMergedRef(viewport, ref);
  const [store] = useState(() => new ToolbarStore());
  const version = useSyncExternalStore(
    store.subscribe,
    store.snapshot,
    store.snapshot,
  );
  const [, resized] = useReducer((count: number) => count + 1, 0);
  const systemDark = useSystemDark();
  const dark = colorScheme === "auto" ? systemDark : colorScheme === "dark";

  const screens = screensOf(children);
  const routes = routesOf(path, screens);
  const top = routes.at(-1);
  const [shown, setShown] = useState({ top, leaving: top });
  if (top?.key !== shown.top?.key) {
    setShown({ top, leaving: shown.top });
  }

  const controller = useToolbarController({
    pop: () => onPathChange(path.slice(0, -1)),
    settle: () => setShown((now) => ({ ...now, leaving: now.top })),
    rest: () => store.sweep(),
  });

  const back = useBackPart(controller, store, top?.back ?? "Back");

  useLayoutEffect(() => {
    if (viewport.current) {
      return controller.mount(viewport.current);
    }
  }, [controller]);

  useLayoutEffect(() => {
    if (sizer.current) {
      const observer = new ResizeObserver(resized);
      observer.observe(sizer.current);
      return () => observer.disconnect();
    }
  }, []);

  useLayoutEffect(() => {
    if (store.version !== version || !sizer.current) {
      return;
    }
    const sizes = sizesOf(sizer.current);
    const entries = routes.map((route) => entryOf(route, store, sizes, dark));
    const key = JSON.stringify(entries);
    if (key !== synced.current) {
      synced.current = key;
      controller.sync(entries);
    }
  });

  useStackFocus(viewport, top?.key);

  const { leaving } = shown;
  const kept =
    leaving && !routes.some(({ key }) => key === leaving.key)
      ? [
          ...routes,
          {
            ...leaving,
            screen: screens.get(leaving.screen.name) ?? leaving.screen,
          },
        ]
      : routes;
  const docked = kept.some(
    ({ key }) => store.partsOf(key, "bottom").length > 0,
  );
  const [bottom, setBottom] = useState(docked);
  if (docked && !bottom) {
    setBottom(true);
  }
  const dock = { controller, store, dark, colorScheme };

  return (
    <div
      ref={setRef}
      className={cn(
        "relative isolate overflow-hidden [--stack-screen:var(--background)]",
        className,
      )}
      {...props}
    >
      {kept.map((route) => {
        const bars = controller.barsOf(route.key);
        return (
          <StackSurface
            key={route.key}
            controller={controller}
            store={store}
            route={route}
            reach={[
              barReach(bars?.leading ?? []),
              barReach(bars?.trailing ?? []),
            ]}
            docked={store.partsOf(route.key, "bottom").length > 0}
            active={route.key === top?.key}
          />
        );
      })}
      <ToolbarSizer ref={sizer} parts={itemPartsOf(store, routes, back)} />
      <ToolbarDock {...dock} edge="top" />
      {bottom ? <ToolbarDock {...dock} edge="bottom" /> : null}
    </div>
  );
};

const Stack = createCompoundComponent("Stack", StackBase, {
  Screen: StackScreen,
  Toolbar,
});

export { Stack };
