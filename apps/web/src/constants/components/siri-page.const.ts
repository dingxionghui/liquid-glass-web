import type { IPropDefinition } from "@/components/prose/interface";

const SIRI_PAGE_CODE = `import { Siri, type TSiriPhase } from '@liquid-glass/react/siri';

const [phase, setPhase] = useState<TSiriPhase>('idle');

<Siri phase={phase} onPhaseChange={setPhase} label={status}>
  <p>{answer}</p>
</Siri>`;

const SIRI_PAGE_VOICE_CODE = `import { Siri, useMicrophone } from '@liquid-glass/react/siri';

const microphone = useMicrophone();

const ask = async () => {
  setPhase('listening');
  await microphone.start();
};

<Siri
  island={false}
  phase={phase}
  onPhaseChange={setPhase}
  voice={microphone.read}
/>`;

const SIRI_PAGE_PRETEND_CODE = `<Siri island={false} phase={phase} onPhaseChange={setPhase}>
  <p>{answer}</p>
</Siri>`;

const SIRI_PAGE_LEVELS_CODE = `const whisper = () => {
  const breath = 0.5 + 0.5 * Math.sin(performance.now() / 400);
  return { low: 0, mid: 0, high: breath };
};

<Siri phase="listening" onPhaseChange={setPhase} voice={whisper} />`;

const SIRI_PAGE_PHASES_COLUMNS = ["Phase", "What it does", "A tap goes to"];

const SIRI_PAGE_PHASES_ROWS = [
  ["idle", "Rests as the black island", "listening"],
  ["listening", "Swells into an orb and follows the voice", "thinking"],
  ["thinking", "Gathers its light into dots, next to the label", "idle"],
  ["answer", "Grows into a card around its children", "idle"],
];

const SIRI_PAGE_PROPS: Array<IPropDefinition> = [
  {
    name: "phase",
    type: '"idle" | "listening" | "thinking" | "answer"',
    description: "What it is doing.",
  },
  {
    name: "onPhaseChange",
    type: "(phase: TSiriPhase) => void",
    description: "Called when it is tapped, pushed away or closed with Escape.",
  },
  {
    name: "children",
    type: "ReactNode",
    description: "The answer. The card takes its height.",
  },
  {
    name: "label",
    type: "string",
    description: "Shown while thinking. It rolls when it changes.",
  },
  {
    name: "voice",
    type: "() => { low, mid, high }",
    description:
      "Read every frame while listening, each from 0 to 1. Without it, the orb pretends to hear someone.",
  },
  {
    name: "island",
    type: "boolean",
    default: "true",
    description:
      "Rest as an island. When false, it drips in from the top edge instead.",
  },
  {
    name: "maxWidth",
    type: "number",
    default: "366",
    description: "The widest the card gets, in pixels.",
  },
  {
    name: "contentClassName",
    type: "string",
    description: "For the box around the answer. p-0 drops its padding.",
  },
];

export {
  SIRI_PAGE_CODE,
  SIRI_PAGE_LEVELS_CODE,
  SIRI_PAGE_PHASES_COLUMNS,
  SIRI_PAGE_PHASES_ROWS,
  SIRI_PAGE_PRETEND_CODE,
  SIRI_PAGE_PROPS,
  SIRI_PAGE_VOICE_CODE,
};
