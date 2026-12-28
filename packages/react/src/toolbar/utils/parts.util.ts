import { Children, Fragment, isValidElement } from "react";
import type { ReactNode } from "react";
import type { IWithChildren, TAnyElement } from "../../utils/interface";
import { propsOf } from "../../utils/react.util";
import type {
  IToolbarBackground,
  IToolbarControl,
  IToolbarItemPart,
  TToolbarPart,
  TToolbarPlacement,
} from "../interface";
import { ToolbarButton } from "../parts/toolbar-button";
import { ToolbarMenu } from "../parts/toolbar-menu";
import { ToolbarMenuAction } from "../parts/toolbar-menu-action";
import { ToolbarSpacer } from "../parts/toolbar-spacer";
import { ToolbarView } from "../parts/toolbar-view";
import { faceOf } from "./face.util";
import { menuRowsOf } from "./menu-rows.util";

function keyedChildren(
  nodes: ReactNode,
  prefix: string,
): Array<[key: string, element: TAnyElement]> {
  return Children.toArray(nodes).flatMap(
    (node): Array<[string, TAnyElement]> => {
      if (!isValidElement<IWithChildren>(node)) {
        return [];
      }
      const key = `${prefix}/${node.key}`;
      return node.type === Fragment
        ? keyedChildren(node.props.children, key)
        : [[key, node]];
    },
  );
}

function lookOf({
  hidesSharedBackground,
  separateBackground,
}: IToolbarBackground) {
  const glass = !hidesSharedBackground;
  return { glass, split: Boolean(separateBackground) || !glass };
}

function itemOf(key: string, props: IToolbarControl): IToolbarItemPart {
  const { id, icon, children, disabled, tintColor, variant } = props;
  const face = faceOf(children, icon);
  const { glass, split } = lookOf(props);
  const prominent = variant === "prominent" || variant === "done";
  return {
    ...face,
    kind: "item",
    id: id ?? key,
    label: props.accessibilityLabel ?? face.label,
    hint: props.accessibilityHint,
    disabled: Boolean(disabled),
    selected: false,
    prominent,
    glass,
    split: split || prominent || !face.icon,
    tint: tintColor ?? null,
    menu: null,
    onPress: undefined,
  };
}

function partsOf(
  children: ReactNode,
  placement: TToolbarPlacement,
  prefix: string,
): Array<TToolbarPart> {
  return keyedChildren(children, prefix).flatMap(
    ([key, element]): Array<TToolbarPart> => {
      const button = propsOf(element, ToolbarButton);
      if (button) {
        const { hidden, selected, onPress } = button;
        const part = itemOf(key, button);
        return hidden
          ? []
          : [{ ...part, selected: Boolean(selected), onPress }];
      }
      const menu = propsOf(element, ToolbarMenu);
      if (menu) {
        const own = Children.toArray(menu.children).filter(
          (node) =>
            !isValidElement(node) ||
            (node.type !== ToolbarMenuAction && node.type !== ToolbarMenu),
        );
        const part = itemOf(key, { ...menu, children: own });
        return menu.hidden
          ? []
          : [
              {
                ...part,
                label: part.label || menu.title || "More",
                menu: menuRowsOf(menu),
              },
            ];
      }
      const spacer = propsOf(element, ToolbarSpacer);
      if (spacer) {
        const { hidden, sharesBackground, width } = spacer;
        const flexible = placement === "bottom" && width === undefined;
        return hidden || (sharesBackground && !flexible)
          ? []
          : [{ kind: "spacer", flexible }];
      }
      const view = propsOf(element, ToolbarView);
      if (view && !view.hidden) {
        return [
          {
            kind: "view",
            id: view.id ?? key,
            width: view.width,
            content: view.children,
            ...lookOf(view),
          },
        ];
      }
      return [];
    },
  );
}

export { partsOf };
