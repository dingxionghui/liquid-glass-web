import type { ToolbarController } from "@liquid-glass/core/toolbar";
import { useLayoutEffect, useMemo } from "react";
import { TOOLBAR_BACK_ID } from "../../constants/toolbar.const";
import type { IToolbarItemPart } from "../interface";
import { ToolbarBack } from "../toolbar-back";
import type { ToolbarStore } from "../toolbar-store";

function useBackPart(
  controller: ToolbarController,
  store: ToolbarStore,
  label: string,
) {
  const back = useMemo<IToolbarItemPart>(
    () => ({
      kind: "item",
      id: TOOLBAR_BACK_ID,
      icon: <ToolbarBack />,
      label,
      badge: null,
      hint: undefined,
      disabled: false,
      selected: false,
      prominent: false,
      glass: true,
      split: true,
      tint: null,
      menu: null,
      onPress: () => controller.pop(),
    }),
    [controller, label],
  );

  useLayoutEffect(() => {
    store.pin(back);
  }, [store, back]);

  return back;
}

export { useBackPart };
