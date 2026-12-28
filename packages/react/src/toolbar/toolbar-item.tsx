import { TOOLBAR_METRICS } from "@liquid-glass/core/constants/toolbar";
import { edgeOf } from "@liquid-glass/core/toolbar";
import { useRef, useState } from "react";
import { TOOLBAR_TINTS } from "../constants/toolbar.const";
import { registerComponent } from "../utils/register-component.util";
import { useToolbarGlyph } from "./hooks/use-toolbar-glyph";
import type { IToolbarItemView } from "./interface";
import { ToolbarFace } from "./toolbar-face";
import { ToolbarMenuHost } from "./toolbar-menu-host";
import { itemColor } from "./utils/look.util";

const ToolbarItemBase = ({ part, ...slot }: IToolbarItemView) => {
  const element = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const { controller, side, dark, leaving } = slot;
  const { id, icon, label, hint, badge, menu, disabled, selected } = part;
  const tints = TOOLBAR_TINTS[dark ? "dark" : "light"];
  const { inset } = TOOLBAR_METRICS[edgeOf(side)];
  useToolbarGlyph(element, slot, id);

  const press = () => {
    if (leaving || disabled || !element.current) {
      return;
    }
    if (menu) {
      controller.openMenu(element.current);
    } else {
      part.onPress?.();
    }
  };

  return (
    <>
      <button
        ref={element}
        type="button"
        aria-label={icon ? label : undefined}
        aria-description={hint}
        aria-disabled={disabled || undefined}
        aria-hidden={leaving || undefined}
        aria-pressed={selected || undefined}
        aria-haspopup={menu ? "menu" : undefined}
        aria-expanded={menu ? open : undefined}
        tabIndex={leaving || disabled ? -1 : undefined}
        data-toolbar-item=""
        onClick={press}
        style={{ top: inset, bottom: inset }}
        className="group absolute left-0 grid cursor-default place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-current/50"
      >
        {selected ? (
          <span
            style={{ backgroundColor: part.tint ?? tints.accent }}
            className="absolute inset-0 rounded-full"
          />
        ) : null}
        <span
          style={{ color: itemColor(part, dark) }}
          className="relative flex transition-opacity duration-[470ms] ease-[ease] group-aria-disabled:opacity-30 group-data-pressed:opacity-40 group-data-pressed:duration-0"
        >
          <ToolbarFace icon={icon} label={label} />
        </span>
        {badge === null ? null : (
          <span
            style={{ backgroundColor: tints.badge }}
            className="absolute -top-[7px] left-[calc(50%+5px)] h-[18px] min-w-[18px] rounded-full px-[5px] text-center text-[13px] leading-[18px] text-white tabular-nums"
          >
            {badge}
          </span>
        )}
      </button>
      {menu ? (
        <ToolbarMenuHost
          controller={controller}
          side={side}
          dark={dark}
          button={element}
          menu={menu}
          onOpenChange={setOpen}
        />
      ) : null}
    </>
  );
};

const ToolbarItem = registerComponent("ToolbarItem", ToolbarItemBase);

export { ToolbarItem };
