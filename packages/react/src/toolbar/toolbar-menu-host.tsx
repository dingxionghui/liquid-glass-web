import {
  MenuOverlay,
  resolveMenuConfig,
  resolveTriggerConfig,
} from "@liquid-glass/core/menu";
import type { IMenuAnchorOptions } from "@liquid-glass/core/menu";
import { TOOLBAR_MENU_WIDTH } from "@liquid-glass/core/constants/toolbar";
import { ShellAnchor, anchorOf } from "@liquid-glass/core/toolbar";
import { useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { GLASS_MENU_ICON_COLORS } from "../constants/menu.const";
import { useStable } from "../menu/hooks/use-stable";
import { registerComponent } from "../utils/register-component.util";
import type { IToolbarMenuView } from "./interface";
import { alignmentOf } from "./utils/look.util";

const ToolbarMenuHostBase = ({
  controller,
  side,
  dark,
  button,
  menu,
  onOpenChange,
}: IToolbarMenuView) => {
  const slots = useRef<Array<HTMLSpanElement | null>>([]);
  const anchor = useRef<ShellAnchor>(null);
  const handlers = useRef(menu.handlers);
  const items = useStable(menu.items);
  const scheme = dark ? "dark" : "light";
  const colors = GLASS_MENU_ICON_COLORS[scheme];

  useLayoutEffect(() => {
    handlers.current = menu.handlers;
  });

  const options = useMemo<IMenuAnchorOptions>(
    () => ({
      items,
      glass: true,
      colorScheme: scheme,
      menuWidth: TOOLBAR_MENU_WIDTH,
      alignment: alignmentOf(anchorOf(side)),
      config: resolveMenuConfig(undefined),
      triggerConfig: resolveTriggerConfig({ jelly: 0 }),
      onSelect: ({ id }) => handlers.current[id]?.(),
      onOpenChange,
      iconElement: (slot) => slots.current[slot] ?? null,
    }),
    [items, scheme, side, onOpenChange],
  );
  const latest = useRef(options);

  useLayoutEffect(() => {
    latest.current = options;
    if (anchor.current) {
      anchor.current.setOptions(options);
      MenuOverlay.get().refresh(anchor.current);
      MenuOverlay.get().wake();
    }
  }, [options]);

  useLayoutEffect(() => {
    const item = button.current;
    const shell = item?.closest<HTMLElement>("[data-toolbar-shell]");
    const ruler = shell?.querySelector<HTMLCanvasElement>(
      "[data-toolbar-ruler]",
    );
    if (!item || !shell || !ruler) {
      return;
    }
    const overlay = MenuOverlay.get();
    const created = new ShellAnchor(
      shell,
      ruler,
      () => controller.backdropOf(side),
      latest.current,
      (hidden) => controller.veil(side, shell, hidden),
    );
    anchor.current = created;
    const unregister = overlay.register(created);
    const remove = controller.setMenu(item, {
      open: (pointer) => {
        controller.backdropOf(side)?.expand(true);
        overlay.open(created, undefined, pointer);
      },
    });
    return () => {
      remove();
      unregister();
      anchor.current = null;
    };
  }, [controller, side, button]);

  return menu.icons.length > 0
    ? createPortal(
        <div
          aria-hidden="true"
          data-glass-ignore=""
          data-glass-menu-icons=""
          className="pointer-events-none fixed top-0 left-[-10000px] flex items-start"
        >
          {menu.icons.map(({ node, destructive }, index) => (
            <span
              key={index}
              ref={(element) => {
                slots.current[index] = element;
              }}
              style={{
                color: destructive ? colors.destructive : colors.base,
              }}
              className="inline-flex text-[17px]"
            >
              {node}
            </span>
          ))}
        </div>,
        document.body,
      )
    : null;
};

const ToolbarMenuHost = registerComponent(
  "ToolbarMenuHost",
  ToolbarMenuHostBase,
);

export { ToolbarMenuHost };
