import type { IPropDefinition } from "@/components/prose/interface";

const TOOLBAR_PAGE_CODE = `import { Stack } from '@liquid-glass/react/toolbar';

const [path, setPath] = useState(['home']);

<Stack path={path} onPathChange={setPath} className="h-dvh">
  <Stack.Screen name="home" options={{ title: 'Home' }}>
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.Button icon={<Plus />} onPress={add}>
        Add
      </Stack.Toolbar.Button>
      <Stack.Toolbar.Menu icon={<Ellipsis />}>
        <Stack.Toolbar.MenuAction icon={<Share />} onPress={share}>
          Share
        </Stack.Toolbar.MenuAction>
        <Stack.Toolbar.MenuAction destructive onPress={remove}>
          Delete
        </Stack.Toolbar.MenuAction>
      </Stack.Toolbar.Menu>
    </Stack.Toolbar>
    <button onClick={() => setPath([...path, 'lists'])}>Lists</button>
  </Stack.Screen>
  <Stack.Screen name="lists" options={{ title: 'Lists' }}>
    …
  </Stack.Screen>
</Stack>`;

const TOOLBAR_PAGE_BOTTOM_CODE = `<Stack.Toolbar placement="bottom">
  <Stack.Toolbar.Button icon={<Heart />} selected={liked} onPress={like}>
    Favorite
  </Stack.Toolbar.Button>
  <Stack.Toolbar.Spacer />
  <Stack.Toolbar.Button variant="prominent" onPress={close}>
    Done
  </Stack.Toolbar.Button>
</Stack.Toolbar>`;

const TOOLBAR_PAGE_PARTS_COLUMNS = ["Part", "What it is"];

const TOOLBAR_PAGE_PARTS_ROWS = [
  ["Stack.Toolbar", "A bar at the left, right or bottom of its screen"],
  ["Stack.Toolbar.Button", "An icon, or text when it has no icon"],
  [
    "Stack.Toolbar.Menu",
    "A button its pill turns into a menu from. Inside another menu, a submenu, or a section when inline",
  ],
  [
    "Stack.Toolbar.MenuAction",
    "A row. Takes icon, subtitle, isOn, destructive, disabled and onPress",
  ],
  [
    "Stack.Toolbar.Spacer",
    "Splits the glass. At the bottom, pushes the sides apart",
  ],
  ["Stack.Toolbar.View", "Your own content, width points wide"],
  ["Stack.Toolbar.Badge", "A count on the button it is in"],
  ["Stack.Toolbar.Label, Icon", "The same as text and icon, as children"],
];

const TOOLBAR_PAGE_PROPS: Array<IPropDefinition> = [
  {
    name: "path",
    type: "string[]",
    description: "The names of the open screens, the first at the bottom.",
  },
  {
    name: "onPathChange",
    type: "(path: string[]) => void",
    description: "Called when the back button or a swipe goes back.",
  },
  {
    name: "colorScheme",
    type: '"light" | "dark" | "auto"',
    default: '"auto"',
    description: "Which appearance the glass takes.",
  },
];

const TOOLBAR_PAGE_BUTTON_PROPS: Array<IPropDefinition> = [
  {
    name: "icon",
    type: "ReactNode",
    description: "Its glyph. Text beside it becomes the accessible name.",
  },
  {
    name: "onPress",
    type: "() => void",
    description:
      "Called on release. Sliding off the button first cancels the press.",
  },
  {
    name: "selected",
    type: "boolean",
    default: "false",
    description: "Fills in behind the glyph.",
  },
  {
    name: "variant",
    type: '"plain" | "done" | "prominent"',
    default: '"plain"',
    description: "Prominent and done tint the glass and stand alone.",
  },
  {
    name: "tintColor",
    type: "string",
    description: "Colors the glyph, or the glass when prominent.",
  },
  {
    name: "disabled, hidden",
    type: "boolean",
    default: "false",
    description: "Dims it, or leaves it out.",
  },
  {
    name: "separateBackground",
    type: "boolean",
    default: "false",
    description: "Gives it a piece of glass of its own.",
  },
  {
    name: "hidesSharedBackground",
    type: "boolean",
    default: "false",
    description: "Draws no glass behind it.",
  },
  {
    name: "id",
    type: "string",
    description:
      "The same id on two screens is one button, so it stays put between them.",
  },
];

export {
  TOOLBAR_PAGE_BOTTOM_CODE,
  TOOLBAR_PAGE_BUTTON_PROPS,
  TOOLBAR_PAGE_CODE,
  TOOLBAR_PAGE_PARTS_COLUMNS,
  TOOLBAR_PAGE_PARTS_ROWS,
  TOOLBAR_PAGE_PROPS,
};
