import type { IPropDefinition } from "@/components/prose/interface";

const POPOVER_PAGE_CODE = `import { Popover } from '@liquid-glass/react/popover';

<Popover>
  <Popover.Trigger className="flex h-12 items-center px-6">
    Info
  </Popover.Trigger>
  <Popover.Content aria-label="Photo info" className="w-64 px-5 py-4">
    <p>Cat in the grass</p>
  </Popover.Content>
</Popover>`;

const POPOVER_PAGE_CONTROLLED_CODE = `const [open, setOpen] = useState(false);

<Popover open={open} onOpenChange={setOpen}>
  <Popover.Trigger>Info</Popover.Trigger>
  <Popover.Content aria-label="Photo info">
    <button onClick={() => setOpen(false)}>Done</button>
  </Popover.Content>
</Popover>`;

const POPOVER_PAGE_PROPS: Array<IPropDefinition> = [
  {
    name: "open",
    type: "boolean",
    description: "Whether it is open, when you hold the state.",
  },
  {
    name: "defaultOpen",
    type: "boolean",
    default: "false",
    description: "Whether it starts open, when it holds its own.",
  },
  {
    name: "onOpenChange",
    type: "(open: boolean) => void",
    description: "Called as it opens and closes.",
  },
  {
    name: "colorScheme",
    type: '"light" | "dark" | "auto"',
    default: '"auto"',
    description: "Which appearance to draw. auto follows the system.",
  },
];

const POPOVER_PAGE_TRIGGER_PROPS: Array<IPropDefinition> = [
  {
    name: "glass",
    type: "boolean",
    default: "true",
    description: "Draw the trigger as glass.",
  },
  { name: "tint", type: "string", description: "A colour for the glass." },
];

const POPOVER_PAGE_CONTENT_PROPS: Array<IPropDefinition> = [
  {
    name: "side",
    type: '"auto" | "top" | "bottom" | "left" | "right"',
    default: '"auto"',
    description:
      "Where it opens. auto goes above, then below, then beside. A side without room flips to the opposite one.",
  },
  {
    name: "arrow",
    type: "boolean",
    default: "true",
    description: "Point at the trigger.",
  },
  {
    name: "blur",
    type: "number",
    default: "20",
    description: "Blur of the glass, CSS px.",
  },
  { name: "tint", type: "string", description: "A colour for the glass." },
];

export {
  POPOVER_PAGE_CODE,
  POPOVER_PAGE_CONTENT_PROPS,
  POPOVER_PAGE_CONTROLLED_CODE,
  POPOVER_PAGE_PROPS,
  POPOVER_PAGE_TRIGGER_PROPS,
};
