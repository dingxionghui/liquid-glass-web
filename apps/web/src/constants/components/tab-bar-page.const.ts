import type { IPropDefinition } from "@/components/prose/interface";
import { DOCS_COLOR_SCHEME_PROP } from "./docs-pages.const";

const TAB_BAR_PAGE_CODE = `import { TabBar } from '@liquid-glass/react/tabs';

const [tab, setTab] = useState('home');

<TabBar value={tab} onValueChange={setTab} aria-label="Sections">
  <TabBar.Item value="home" label="Home" icon={<House />} />
  <TabBar.Item value="search" label="Search" icon={<Search />} />
  <TabBar.Item
    value="alerts"
    label="Alerts"
    icon={<Bell />}
    selectedIcon={<Bell fill="currentColor" />}
  />
</TabBar>`;

const TAB_BAR_PAGE_LABELS_CODE = `<TabBar value={tab} onValueChange={setTab} showLabels>
  <TabBar.Item value="world" label="World Clock" icon={<Globe />} />
  <TabBar.Item value="alarms" label="Alarms" icon={<AlarmClock />} />
</TabBar>`;

const TAB_BAR_PAGE_ACCENT_CODE = `<TabBar
  value={tab}
  onValueChange={setTab}
  showLabels
  accentColor="#ff375f"
  contentColor="#fff"
>
  …
</TabBar>`;

const TAB_BAR_PAGE_INLINE_CODE = `<TabBar.Item
  value="recents"
  label="Recents"
  icon={
    <span className="flex items-center gap-1.5 text-[13px] font-semibold">
      <Clock size={17} />
      Recents
    </span>
  }
/>`;

const TAB_BAR_PAGE_PROPS: Array<IPropDefinition> = [
  { name: "value", type: "string", description: "The selected tab's value." },
  {
    name: "onValueChange",
    type: "(value: string) => void",
    description: "Called with the tab chosen by tap, drag or keyboard.",
  },
  DOCS_COLOR_SCHEME_PROP,
  {
    name: "accentColor",
    type: "string",
    description:
      "The selected tab's colour, deepened or lightened to suit the glass, as iOS does. The scheme's foreground by default.",
  },
  {
    name: "contentColor",
    type: "string",
    description: "The other tabs' colour.",
  },
  {
    name: "showLabels",
    type: "boolean",
    default: "false",
    description: "Show each tab's label under its icon.",
  },
  {
    name: "blur",
    type: "number",
    default: "25",
    description: "Blur of the bar's glass, CSS px.",
  },
  {
    name: "refraction",
    type: "number",
    default: "1",
    description: "How strongly the bar's rim bends what is under it.",
  },
];

const TAB_BAR_PAGE_ITEM_PROPS: Array<IPropDefinition> = [
  { name: "value", type: "string", description: "Identifies the tab." },
  {
    name: "label",
    type: "string",
    description: "Read by assistive technology, and shown with showLabels.",
  },
  { name: "icon", type: "ReactNode", description: "The tab's glyph." },
  {
    name: "selectedIcon",
    type: "ReactNode",
    description: "The glyph while selected: a filled one, as iOS does.",
  },
];

export {
  TAB_BAR_PAGE_ACCENT_CODE,
  TAB_BAR_PAGE_CODE,
  TAB_BAR_PAGE_INLINE_CODE,
  TAB_BAR_PAGE_ITEM_PROPS,
  TAB_BAR_PAGE_LABELS_CODE,
  TAB_BAR_PAGE_PROPS,
};
