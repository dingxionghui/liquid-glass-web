import type {
  GlassContainerLayer,
  TGlassColorScheme,
} from "@liquid-glass/core/container";
import type { IMenuRowItem } from "@liquid-glass/core/menu";
import type {
  IShellLayout,
  ToolbarController,
  TToolbarEdge,
  TToolbarSide,
} from "@liquid-glass/core/toolbar";
import type { ComponentProps, ReactNode, RefObject } from "react";
import type { ToolbarStore } from "./toolbar-store";

type TToolbarPlacement = "left" | "right" | "bottom";
type TToolbarVariant = "plain" | "done" | "prominent";

interface IStack extends Omit<ComponentProps<"div">, "children"> {
  path: Array<string>;
  onPathChange: (path: Array<string>) => void;
  colorScheme?: TGlassColorScheme;
  children?: ReactNode;
}

interface IStackScreenOptions {
  title?: string;
  headerBackTitle?: string;
}

interface IStackScreen {
  name: string;
  options?: IStackScreenOptions;
  className?: string;
  children?: ReactNode;
}

interface IToolbar {
  placement?: TToolbarPlacement;
  children?: ReactNode;
}

interface IToolbarBackground {
  hidden?: boolean;
  hidesSharedBackground?: boolean;
  separateBackground?: boolean;
}

interface IToolbarControl extends IToolbarBackground {
  id?: string;
  icon?: ReactNode;
  disabled?: boolean;
  tintColor?: string;
  variant?: TToolbarVariant;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  children?: ReactNode;
}

interface IToolbarButton extends IToolbarControl {
  selected?: boolean;
  onPress?: () => void;
}

interface IToolbarMenu extends IToolbarControl {
  title?: string;
  inline?: boolean;
}

interface IToolbarMenuAction {
  icon?: ReactNode;
  isOn?: boolean;
  subtitle?: string;
  destructive?: boolean;
  disabled?: boolean;
  hidden?: boolean;
  unstable_keepPresented?: boolean;
  onPress?: () => void;
  children?: ReactNode;
}

interface IToolbarSpacer {
  width?: number;
  hidden?: boolean;
  sharesBackground?: boolean;
}

interface IToolbarView extends IToolbarBackground {
  id?: string;
  width: number;
  children?: ReactNode;
}

interface IToolbarLabel {
  children?: string;
}

interface IToolbarIcon {
  src?: string;
  children?: ReactNode;
}

interface IToolbarBadge {
  children?: ReactNode;
}

interface IToolbarMenuIcon {
  node: ReactNode;
  destructive: boolean;
}

interface IToolbarMenuRows {
  items: Array<IMenuRowItem>;
  icons: Array<IToolbarMenuIcon>;
  handlers: Record<string, () => void>;
}

interface IToolbarMenuDraft extends IToolbarMenuRows {
  prefix: string;
}

interface IToolbarFace {
  icon: ReactNode;
  label: string;
  badge: ReactNode;
}

interface IToolbarItemPart extends IToolbarFace {
  kind: "item";
  id: string;
  disabled: boolean;
  selected: boolean;
  prominent: boolean;
  glass: boolean;
  split: boolean;
  tint: string | null;
  hint: string | undefined;
  menu: IToolbarMenuRows | null;
  onPress: (() => void) | undefined;
}

interface IToolbarViewPart {
  kind: "view";
  id: string;
  width: number;
  glass: boolean;
  split: boolean;
  content: ReactNode;
}

interface IToolbarSpacerPart {
  kind: "spacer";
  flexible: boolean;
}

type TToolbarSlotPart = IToolbarItemPart | IToolbarViewPart;
type TToolbarPart = TToolbarSlotPart | IToolbarSpacerPart;

interface IStackRoute {
  key: string;
  back: string | null;
  screen: IStackScreen;
}

interface IStackContext {
  store: ToolbarStore;
  route: string;
}

interface IStackSurface {
  controller: ToolbarController;
  store: ToolbarStore;
  route: IStackRoute;
  reach: [left: number, right: number];
  docked: boolean;
  active: boolean;
}

interface IToolbarDock {
  controller: ToolbarController;
  store: ToolbarStore;
  edge: TToolbarEdge;
  dark: boolean;
  colorScheme: TGlassColorScheme;
}

interface IToolbarBar extends IToolbarDock {
  layer: GlassContainerLayer;
  side: TToolbarSide;
}

interface IToolbarShellView extends IToolbarBar {
  shell: IShellLayout;
}

interface IToolbarSlotView extends Pick<
  IToolbarBar,
  "controller" | "dark" | "side"
> {
  index: number;
  leaving: boolean;
}

interface IToolbarItemView extends IToolbarSlotView {
  part: IToolbarItemPart;
}

interface IToolbarViewView extends IToolbarSlotView {
  part: IToolbarViewPart;
}

interface IToolbarMenuView extends Pick<
  IToolbarBar,
  "controller" | "dark" | "side"
> {
  button: RefObject<HTMLButtonElement | null>;
  menu: IToolbarMenuRows;
  onOpenChange: (open: boolean) => void;
}

interface IToolbarSizer {
  ref: RefObject<HTMLDivElement | null>;
  parts: Array<IToolbarItemPart>;
}

export {
  type IStack,
  type IStackContext,
  type IStackRoute,
  type IStackScreen,
  type IStackScreenOptions,
  type IStackSurface,
  type IToolbar,
  type IToolbarBackground,
  type IToolbarBadge,
  type IToolbarBar,
  type IToolbarButton,
  type IToolbarControl,
  type IToolbarDock,
  type IToolbarFace,
  type IToolbarIcon,
  type IToolbarItemPart,
  type IToolbarItemView,
  type IToolbarLabel,
  type IToolbarMenu,
  type IToolbarMenuAction,
  type IToolbarMenuDraft,
  type IToolbarMenuIcon,
  type IToolbarMenuRows,
  type IToolbarMenuView,
  type IToolbarShellView,
  type IToolbarSizer,
  type IToolbarSlotView,
  type IToolbarSpacer,
  type IToolbarView,
  type IToolbarViewPart,
  type IToolbarViewView,
  type TToolbarPart,
  type TToolbarPlacement,
  type TToolbarSlotPart,
  type TToolbarVariant,
};
