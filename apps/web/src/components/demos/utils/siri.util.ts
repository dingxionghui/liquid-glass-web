import type { ISiriVoice } from "@liquid-glass/react/siri";

function seconds() {
  return performance.now() / 1000;
}

function whisper(): ISiriVoice {
  const breath = 0.5 + 0.5 * Math.sin(seconds() * 2.4);
  return { low: 0, mid: 0.08 * breath, high: 0.35 + 0.65 * breath };
}

function sing(): ISiriVoice {
  const time = seconds();
  const note = 0.75 + 0.25 * Math.sin(time * 1.3);
  const vibrato = 0.5 + 0.5 * Math.sin(time * 5.5);
  return { low: note, mid: note * (0.6 + 0.4 * vibrato), high: 0.1 };
}

export { sing, whisper };
