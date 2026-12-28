import { clamp01 } from "../../utils/math.util";
import type { ISiriVoice } from "../interface";

const SILENCE: ISiriVoice = { low: 0, mid: 0, high: 0 };

function pretendVoice(time: number): ISiriVoice {
  const phrase = clamp01(0.7 + 0.5 * Math.sin(time * 1.15 + 0.4));
  const syllable = 0.5 + 0.5 * Math.sin(time * 9.2 + 2 * Math.sin(time * 1.7));
  const colour = 0.5 + 0.5 * Math.sin(time * 3.1 + 1.3);
  return {
    low: phrase * (0.35 + 0.65 * syllable),
    mid: phrase * (0.25 + 0.6 * colour * syllable),
    high: phrase * (0.15 + 0.7 * (1 - colour) * (1 - syllable)),
  };
}

function follow(from: number, to: number, seconds: number) {
  const rate = to > from ? 16 : 5;
  return from + (clamp01(to) - from) * (1 - Math.exp(-rate * seconds));
}

export { follow, pretendVoice, SILENCE };
