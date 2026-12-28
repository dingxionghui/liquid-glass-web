import { useContext, useId, useLayoutEffect } from "react";
import { createCompoundComponent } from "../utils/create-compound-component.util";
import { StackContext } from "./context";
import type { IToolbar } from "./interface";
import { ToolbarBadge } from "./parts/toolbar-badge";
import { ToolbarButton } from "./parts/toolbar-button";
import { ToolbarIcon } from "./parts/toolbar-icon";
import { ToolbarLabel } from "./parts/toolbar-label";
import { ToolbarMenu } from "./parts/toolbar-menu";
import { ToolbarMenuAction } from "./parts/toolbar-menu-action";
import { ToolbarSpacer } from "./parts/toolbar-spacer";
import { ToolbarView } from "./parts/toolbar-view";
import { partsOf } from "./utils/parts.util";

const ToolbarBase = ({ placement = "bottom", children }: IToolbar) => {
  const stack = useContext(StackContext);
  const owner = useId();
  if (!stack) {
    throw new Error("Stack.Toolbar must be inside a <Stack.Screen>");
  }
  const { store, route } = stack;

  useLayoutEffect(() => {
    const prefix = `${route}/${placement}${owner}`;
    store.set(route, placement, owner, partsOf(children, placement, prefix));
  }, [store, route, placement, owner, children]);

  useLayoutEffect(
    () => () => store.remove(route, placement, owner),
    [store, route, placement, owner],
  );

  return null;
};

const Toolbar = createCompoundComponent("Stack.Toolbar", ToolbarBase, {
  Button: ToolbarButton,
  Menu: ToolbarMenu,
  MenuAction: ToolbarMenuAction,
  Spacer: ToolbarSpacer,
  View: ToolbarView,
  Label: ToolbarLabel,
  Icon: ToolbarIcon,
  Badge: ToolbarBadge,
});

export { Toolbar };
