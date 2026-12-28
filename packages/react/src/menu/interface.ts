import type { ComponentProps, ReactNode, Ref, RefObject } from "react";
import type {
  IMenuConfig,
  IMenuOrigin,
  IMenuRowItem,
  IMenuSelectEvent,
  IMenuTriggerConfig,
  MenuAnchor,
  TMenuAlignment,
  TMenuColorScheme,
  TMenuControlVariant,
  TMenuIconName,
  TMenuScheme,
} from "@liquid-glass/core/menu";

interface IMenuHandle {
  open: (from?: IMenuOrigin) => void;
  close: () => void;
}

interface IMenu {
  ref?: Ref<IMenuHandle>;
  colorScheme?: TMenuColorScheme;
  onSelect?: (event: IMenuSelectEvent) => void;
  onOpenChange?: (open: boolean) => void;
  onClosed?: () => void;
  children?: ReactNode;
}

interface IMenuContext {
  handle: IMenuHandle;
  anchor: RefObject<MenuAnchor | null>;
  scheme: TMenuScheme;
  items: Array<IMenuRowItem>;
  icons: Array<ReactNode>;
  content: IMenuContent | null;
  open: boolean;
  select: (event: IMenuSelectEvent) => void;
  openChange: (open: boolean) => void;
  closed: () => void;
}

interface IMenuTrigger extends Omit<ComponentProps<"div">, "ref"> {
  glass?: boolean;
  cornerRadius?: number;
  openOnPress?: boolean;
  config?: IMenuTriggerConfig;
}

type TMenuTriggerButton = Omit<ComponentProps<"button">, "type">;

type TMenuAction = {
  id: string;
  title: string;
  subtitle?: string;
  icon?: TMenuIconName;
  iconPath?: string;
  tint?: string;
  checked?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  keepOpen?: boolean;
  items?: Array<TMenuEntry>;
  onSelect?: () => void;
};

type TMenuGroup = {
  heading?: string;
  controls: Array<TMenuAction>;
  variant?: TMenuControlVariant;
};

type TMenuEntry =
  | TMenuAction
  | TMenuGroup
  | { separator: true }
  | { heading: string; section?: Array<TMenuEntry> };

interface IMenuItemIconState {
  color: string;
  checked: boolean;
}

interface IMenuContent {
  items?: Array<TMenuEntry>;
  width?: number;
  alignment?: TMenuAlignment;
  fontFamily?: string;
  config?: IMenuConfig;
  children?: ReactNode;
}

interface IMenuItem {
  id?: string;
  checked?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  keepOpen?: boolean;
  onSelect?: () => void;
  children?: ReactNode;
}

interface IMenuControlGroup {
  variant?: TMenuControlVariant;
  keepOpen?: boolean;
  children?: ReactNode;
}

interface IMenuPicker {
  value: string;
  onValueChange?: (value: string) => void;
  variant?: TMenuPickerVariant;
  selection?: TMenuPickerSelection;
  keepOpen?: boolean;
  children?: ReactNode;
}

type TMenuPickerVariant = "inline" | "palette";

type TMenuPickerSelection = "plate" | "fill";

type TMenuSection = Pick<IMenuItem, "children">;

type TMenuSub = Pick<IMenuItem, "children" | "disabled" | "id">;

interface IMenuItemIcon {
  name?: TMenuIconName;
  path?: string;
  tint?: string;
  children?: ReactNode | ((state: IMenuItemIconState) => ReactNode);
}

interface IMenuText {
  children: string;
}

type TMenuCallbacks = Pick<IMenu, "onClosed" | "onOpenChange" | "onSelect"> &
  Pick<IParsedMenu, "handlers">;

type TMenuIconColors = Record<"base" | "destructive", string>;

interface IParsedMenu {
  items: Array<IMenuRowItem>;
  icons: Array<ReactNode>;
  handlers: Record<string, () => void>;
}

export {
  type IMenu,
  type IMenuContent,
  type IMenuContext,
  type IMenuControlGroup,
  type IMenuHandle,
  type IMenuItem,
  type IMenuItemIcon,
  type IMenuItemIconState,
  type IMenuPicker,
  type IMenuText,
  type IMenuTrigger,
  type IParsedMenu,
  type TMenuAction,
  type TMenuCallbacks,
  type TMenuEntry,
  type TMenuGroup,
  type TMenuIconColors,
  type TMenuPickerSelection,
  type TMenuPickerVariant,
  type TMenuSection,
  type TMenuSub,
  type TMenuTriggerButton,
};
