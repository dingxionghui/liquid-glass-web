import { CloudRain, CloudSun, Sun, Wind } from "lucide-react";
import type { ISpringTransition } from "@/constants/interface";
import type {
  ISiriDemoStep,
  ISiriQuestion,
  ISiriVoiceStyle,
} from "@/components/demos/interface";
import { sing, whisper } from "@/components/demos/utils/siri.util";

const SIRI_DEMO_SCRIPT: Array<ISiriDemoStep> = [
  { phase: "listening", lasts: 4200 },
  { phase: "thinking", lasts: 1700 },
  { phase: "thinking", label: "Searching", lasts: 1900 },
  { phase: "thinking", label: "Checking the forecast", lasts: 2200 },
  { phase: "answer" },
];

const SIRI_DEMO_QUESTIONS: Array<ISiriQuestion> = [
  {
    topic: "weather",
    title: "Weather",
    script: [
      { phase: "listening", lasts: 2800 },
      { phase: "thinking", label: "Checking the forecast", lasts: 2200 },
      { phase: "answer" },
    ],
  },
  {
    topic: "timer",
    title: "Timer",
    script: [
      { phase: "listening", lasts: 2400 },
      { phase: "thinking", lasts: 1300 },
      { phase: "answer" },
    ],
  },
  {
    topic: "translate",
    title: "Translate",
    script: [
      { phase: "listening", lasts: 2600 },
      { phase: "thinking", lasts: 1100 },
      { phase: "thinking", label: "Translating", lasts: 1700 },
      { phase: "answer" },
    ],
  },
];

const SIRI_DEMO_VOICES: Array<ISiriVoiceStyle> = [
  { id: "whisper", title: "Whisper", voice: whisper },
  { id: "talk", title: "Talk" },
  { id: "sing", title: "Sing", voice: sing },
];

const SIRI_DEMO_TIMER_SECONDS = 300;

const SIRI_DEMO_PAUSE = [
  "M4 1.5L7.3 1.5L7.3 18.5L4 18.5Z",
  "M12.7 1.5L16 1.5L16 18.5L12.7 18.5Z",
];

const SIRI_DEMO_PLAY = [
  "M4.2 1.9L10.5 5.6L10.5 14.4L4.2 18.1Z",
  "M10.5 5.6L18 10L18 10L10.5 14.4Z",
];

const SIRI_DEMO_TIMER_MORPH: ISpringTransition = {
  type: "spring",
  stiffness: 420,
  damping: 30,
};

const SIRI_DEMO_WEEK = [
  { day: "Mon", sky: Sun, high: 75, low: 58 },
  { day: "Tue", sky: CloudSun, high: 71, low: 57 },
  { day: "Wed", sky: CloudRain, high: 62, low: 54 },
  { day: "Thu", sky: Wind, high: 66, low: 49 },
  { day: "Fri", sky: Sun, high: 74, low: 56 },
];

export {
  SIRI_DEMO_PAUSE,
  SIRI_DEMO_PLAY,
  SIRI_DEMO_QUESTIONS,
  SIRI_DEMO_SCRIPT,
  SIRI_DEMO_TIMER_MORPH,
  SIRI_DEMO_TIMER_SECONDS,
  SIRI_DEMO_VOICES,
  SIRI_DEMO_WEEK,
};
