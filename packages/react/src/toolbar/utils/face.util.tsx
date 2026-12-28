import { Children, isValidElement } from "react";
import type { ReactNode } from "react";
import type { IWithChildren } from "../../utils/interface";
import { propsOf } from "../../utils/react.util";
import type { IToolbarFace, IToolbarIcon } from "../interface";
import { ToolbarBadge } from "../parts/toolbar-badge";
import { ToolbarIcon } from "../parts/toolbar-icon";
import { ToolbarLabel } from "../parts/toolbar-label";

function iconOf({ src, children }: IToolbarIcon) {
  return src ? (
    <img src={src} alt="" className="block h-[22px] w-auto" />
  ) : (
    children
  );
}

function faceOf(children: ReactNode, icon?: ReactNode): IToolbarFace {
  const face: IToolbarFace = { icon: icon ?? null, label: "", badge: null };
  for (const node of Children.toArray(children)) {
    if (typeof node === "string" || typeof node === "number") {
      face.label += String(node);
    } else if (isValidElement<IWithChildren>(node)) {
      const image = propsOf(node, ToolbarIcon);
      face.label += propsOf(node, ToolbarLabel)?.children ?? "";
      face.icon = image ? iconOf(image) : face.icon;
      face.badge = propsOf(node, ToolbarBadge)?.children ?? face.badge;
    }
  }
  return face;
}

export { faceOf };
