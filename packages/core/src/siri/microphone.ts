import { clamp01 } from "../utils/math.util";
import type { ISiriVoice } from "./interface";
import { SILENCE } from "./utils/voice.util";

class Microphone {
  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private bins = new Uint8Array(0);
  private attempt = 0;

  async start() {
    this.stop();
    const attempt = this.attempt;
    const context = new AudioContext();
    this.context = context;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      if (attempt !== this.attempt) {
        for (const track of stream.getTracks()) {
          track.stop();
        }
        return false;
      }
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.55;
      context.createMediaStreamSource(stream).connect(analyser);
      this.stream = stream;
      this.analyser = analyser;
      this.bins = new Uint8Array(analyser.frequencyBinCount);
      await context.resume();
      return attempt === this.attempt;
    } catch {
      if (attempt === this.attempt) {
        this.stop();
      }
      return false;
    }
  }

  stop() {
    this.attempt++;
    for (const track of this.stream?.getTracks() ?? []) {
      track.stop();
    }
    void this.context?.close();
    this.stream = null;
    this.context = null;
    this.analyser = null;
  }

  read = (): ISiriVoice => {
    if (!this.analyser) {
      return SILENCE;
    }
    this.analyser.getByteFrequencyData(this.bins);
    return {
      low: this.band(80, 350),
      mid: this.band(350, 2000),
      high: this.band(2000, 6000),
    };
  };

  private band(from: number, to: number) {
    const width = (this.context?.sampleRate ?? 48_000) / 2 / this.bins.length;
    const first = Math.floor(from / width);
    const last = Math.min(Math.ceil(to / width), this.bins.length);
    let sum = 0;
    for (let i = first; i < last; i++) {
      sum += this.bins[i] ?? 0;
    }
    const level = sum / Math.max(last - first, 1) / 255;
    return clamp01((level - 0.18) * 1.9);
  }
}

export { Microphone };
