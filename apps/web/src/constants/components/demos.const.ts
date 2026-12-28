import { Heart, Share, SkipForward } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ValueAnimationTransition, Variants } from "motion/react";
import gridFill from "@/assets/symbols/square.grid.2x2.fill.svg?raw";
import grid from "@/assets/symbols/square.grid.2x2.svg?raw";
import alarm from "@/assets/symbols/tabs/alarm.fill.medium.svg?raw";
import clock from "@/assets/symbols/tabs/clock.fill.medium.svg?raw";
import radio from "@/assets/symbols/tabs/dot.radiowaves.left.and.right.medium.svg?raw";
import shared from "@/assets/symbols/tabs/folder.fill.badge.person.crop.medium.svg?raw";
import folder from "@/assets/symbols/tabs/folder.fill.medium.svg?raw";
import globe from "@/assets/symbols/tabs/globe.medium.svg?raw";
import house from "@/assets/symbols/tabs/house.fill.medium.svg?raw";
import songs from "@/assets/symbols/tabs/music.note.square.stack.fill.medium.svg?raw";
import squares from "@/assets/symbols/tabs/square.grid.2x2.fill.medium.svg?raw";
import stopwatch from "@/assets/symbols/tabs/stopwatch.fill.medium.svg?raw";
import timer from "@/assets/symbols/tabs/timer.medium.svg?raw";
import homeFill from "@/assets/tabs/home-fill.svg?raw";
import homeOutline from "@/assets/tabs/home-outline.svg?raw";
import stackFill from "@/assets/tabs/library-stack-fill.svg?raw";
import stackOutline from "@/assets/tabs/library-stack-outline.svg?raw";
import loops from "@/assets/tabs/loops.svg?raw";
import type { TAppTab } from "@/components/app-list/interface";
import type { IDemoLabelTab, IDemoTab } from "@/components/demos/interface";
import type { IEaseTransition, ISpringTransition } from "@/constants/interface";
import type { TGlassVariant } from "@liquid-glass/core";

const DEMOS_TOOLBAR_ICONS: Array<LucideIcon> = [Heart, Share, SkipForward];

const DEMOS_LENS_VARIANTS: Array<TGlassVariant> = ["regular", "clear", "loupe"];

const DEMOS_MORPH_PART: ISpringTransition = {
  type: "spring",
  stiffness: 170,
  damping: 14,
};

const DEMOS_MORPH_RETURN: ISpringTransition = {
  type: "spring",
  stiffness: 220,
  damping: 16,
};

const DEMOS_MORPH_SWELL: ValueAnimationTransition<number> = {
  duration: 0.54,
  times: [0, 0.24, 0.68, 1],
  ease: [[0.3, 0.3, 0.6, 1], "easeInOut", "easeInOut"],
};

const DEMOS_MORPH_DEFOCUS: ValueAnimationTransition<number> = {
  duration: 0.42,
  times: [0, 0.44, 1],
  ease: [
    [0.3, 0.3, 0.6, 1],
    [0.37, 0, 0.63, 1],
  ],
};

const DEMOS_MORPH_APART = 40;
const DEMOS_MORPH_GOOEY = 92;

const DEMOS_MORPH_STRETCH: ValueAnimationTransition<number> = {
  duration: 0.6,
  times: [0, 0.2, 0.4, 1],
  ease: ["easeOut", "linear", "easeInOut"],
};

const DEMOS_MORPH_SINK: IEaseTransition = {
  duration: 0.22,
  ease: [0.2, 0.1, 0.7, 0.7],
};

const DEMOS_MORPH_PENCIL_GLASS: Variants = {
  alone: { x: 0, transition: DEMOS_MORPH_RETURN },
  paired: { x: -60, transition: DEMOS_MORPH_PART },
};

const DEMOS_MORPH_ERASER_GLASS: Variants = {
  hidden: { x: 0, scale: 0, transition: DEMOS_MORPH_SINK },
  shown: { x: 60, scale: 1, transition: DEMOS_MORPH_PART },
};

const DEMOS_MORPH_ERASER_SYMBOL: Variants = {
  hidden: {
    opacity: 0,
    filter: "blur(9px)",
    transition: {
      ...DEMOS_MORPH_SINK,
      opacity: { duration: DEMOS_MORPH_SINK.duration, ease: [0.8, 0, 1, 1] },
    },
  },
  shown: {
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 0.24, ease: [0.3, 0.3, 0.6, 1] },
  },
};

const DEMOS_TABS: Array<IDemoTab> = [
  { value: "home", label: "Home", icon: homeOutline, selectedIcon: homeFill },
  { value: "browse", label: "Browse", icon: grid, selectedIcon: gridFill },
  { value: "loops", label: "Loops", icon: loops, selectedIcon: loops },
  {
    value: "library",
    label: "Library",
    icon: stackOutline,
    selectedIcon: stackFill,
  },
];

const DEMOS_TAB_SIZES: Record<TAppTab, string> = {
  home: "text-[26px]",
  browse: "text-[22px]",
  loops: "text-[26px]",
  library: "text-[26px]",
};

const DEMOS_CLOCK_TABS: Array<IDemoLabelTab> = [
  { label: "World Clock", icon: globe },
  { label: "Alarms", icon: alarm },
  { label: "Stopwatch", icon: stopwatch },
  { label: "Timers", icon: timer },
];

const DEMOS_MUSIC_TABS: Array<IDemoLabelTab> = [
  { label: "Home", icon: house },
  { label: "New", icon: squares },
  { label: "Radio", icon: radio },
  { label: "Library", icon: songs },
];

const DEMOS_FILES_TABS: Array<IDemoLabelTab> = [
  { label: "Recents", icon: clock },
  { label: "Shared", icon: shared },
  { label: "Browse", icon: folder },
];

const DEMOS_TAB_CONTENT = {
  light: "rgba(0, 0, 0, 0.7)",
  dark: "rgba(255, 255, 255, 0.82)",
};

const DEMOS_MUSIC_TINT = { light: "#ff2d55", dark: "#ff375f" };

const DEMOS_POPOVER_DETAILS = [
  { label: "Lens", value: "24 mm" },
  { label: "Aperture", value: "ƒ/1.78" },
  { label: "Shutter", value: "1/120 s" },
];

const DEMOS_FORECAST = [
  { day: "Mon", now: 72, sky: "Sunny", high: 75, low: 58 },
  { day: "Tue", now: 68, sky: "Partly Cloudy", high: 71, low: 57 },
  { day: "Wed", now: 59, sky: "Heavy Rain", high: 62, low: 54 },
  { day: "Thu", now: 64, sky: "Windy", high: 66, low: 49 },
  { day: "Fri", now: 101, sky: "Mostly Clear", high: 104, low: 78 },
];

const DEMOS_GREETINGS = [
  { title: "English", lang: "en", word: "Hello" },
  { title: "French", lang: "fr", word: "Bonjour" },
  { title: "Spanish", lang: "es", word: "Hola" },
  { title: "German", lang: "de", word: "Hallo" },
];

const DEMOS_PRICE = {
  initial: 5000,
  minimum: 500,
  maximum: 20_000,
  step: 250,
  months: 12,
};

const DEMOS_PRICE_TOTAL = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const DEMOS_PRICE_MONTHLY = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "USD",
});

const DEMOS_TIMER_SECONDS = 180;

const DEMOS_FOLLOWERS = 1299;

const DEMOS_MENU_ORDERS = ["Ascending", "Descending"];

const DEMOS_MENU_SORTS = ["Title", "Date Added", "Last Played"];

const DEMOS_MENU_VIEWS = [
  { id: "grid", title: "Grid" },
  { id: "list", title: "List" },
] as const;

const DEMOS_MENU_ACTIONS = [
  { icon: "copy", title: "Copy" },
  { icon: "share", title: "Share" },
  { icon: "folder", title: "Move" },
] as const;

const DEMOS_MENU_TAGS = [
  { title: "Red", tint: "#ff6165" },
  { title: "Orange", tint: "#ffb340" },
  { title: "Yellow", tint: "#ffe620" },
  { title: "Green", tint: "#4be77c" },
  { title: "Blue", tint: "#2ba7ff" },
  { title: "Purple", tint: "#e95bff" },
];

export {
  DEMOS_CLOCK_TABS,
  DEMOS_FILES_TABS,
  DEMOS_MUSIC_TABS,
  DEMOS_MUSIC_TINT,
  DEMOS_FOLLOWERS,
  DEMOS_FORECAST,
  DEMOS_GREETINGS,
  DEMOS_LENS_VARIANTS,
  DEMOS_MENU_ACTIONS,
  DEMOS_MENU_ORDERS,
  DEMOS_MENU_SORTS,
  DEMOS_MENU_TAGS,
  DEMOS_MENU_VIEWS,
  DEMOS_POPOVER_DETAILS,
  DEMOS_PRICE,
  DEMOS_PRICE_MONTHLY,
  DEMOS_PRICE_TOTAL,
  DEMOS_TIMER_SECONDS,
  DEMOS_MORPH_APART,
  DEMOS_MORPH_DEFOCUS,
  DEMOS_MORPH_ERASER_GLASS,
  DEMOS_MORPH_ERASER_SYMBOL,
  DEMOS_MORPH_GOOEY,
  DEMOS_MORPH_PART,
  DEMOS_MORPH_PENCIL_GLASS,
  DEMOS_MORPH_RETURN,
  DEMOS_MORPH_SINK,
  DEMOS_MORPH_STRETCH,
  DEMOS_MORPH_SWELL,
  DEMOS_TAB_CONTENT,
  DEMOS_TAB_SIZES,
  DEMOS_TABS,
  DEMOS_TOOLBAR_ICONS,
};
