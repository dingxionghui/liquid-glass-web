import {
  SIRI_CANVAS_STEP,
  SIRI_MARGIN,
  SIRI_MAX_DENSITY,
  SIRI_MAX_STEP,
  SIRI_NECK,
  SIRI_PRESS,
  SIRI_PRESS_SWELL,
  SIRI_PULL_DISMISS,
  SIRI_PULL_EXTENT,
  SIRI_PULL_SLOP,
  SIRI_REDUCED_SPEED,
  SIRI_TIP,
  SIRI_TIP_MELT,
  SIRI_TIP_SPAN,
  SIRI_TRACK,
} from "../constants/siri.const";
import type { Backdrop } from "../backdrop/backdrop";
import { GlassEngine } from "../engine/engine";
import type { IGlassLayer, IGlassLayerFrame } from "../engine/interface";
import { rubberBand } from "../slider/utils/slider.util";
import { clamp01, lerp } from "../utils/math.util";
import { reducedMotionQuery } from "../utils/media-query.util";
import { capturePointer } from "../utils/pointer.util";
import type {
  ISiriElements,
  ISiriOptions,
  ISiriPull,
  ISiriSizes,
} from "./interface";
import { SiriMotion } from "./motion";
import { rendererFor, renderers } from "./utils/renderer.util";
import { cardWidth, shapeFor } from "./utils/shape.util";
import { follow, pretendVoice, SILENCE } from "./utils/voice.util";

class GlassSiri implements IGlassLayer {
  private readonly engine = GlassEngine.get();
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly motion = new SiriMotion();
  private readonly sizes: ISiriSizes = { host: 0, label: 0, answer: 0 };
  private readonly voice = { ...SILENCE };
  private gl: WebGL2RenderingContext | null = null;
  private pull: ISiriPull | null = null;
  private last = 0;
  private time = 0;
  private dotsTime = 0;
  private canvasHeight = 0;
  private drawnKey = "";
  private detach: (() => void) | null = null;

  constructor(
    private readonly elements: ISiriElements,
    private readonly backdrop: () => Backdrop | null,
    private options: ISiriOptions,
  ) {
    this.ctx = elements.canvas.getContext("2d");
  }

  attach() {
    const { host, label, answer } = this.elements;
    const observer = new ResizeObserver(() => this.measure());
    this.measure(true);
    for (const element of [host, label, answer]) {
      observer.observe(element);
    }
    const stopInput = this.listen();
    const removeLayer = this.engine?.addLayer(this);
    if (!this.engine) {
      this.elements.body.dataset.glassMode = "css";
    }
    this.detach = () => {
      observer.disconnect();
      stopInput();
      removeLayer?.();
    };
    this.wake();
  }

  destroy() {
    this.detach?.();
    this.detach = null;
    delete this.elements.body.dataset.glassMode;
  }

  setOptions(options: ISiriOptions) {
    const last = this.options;
    this.options = options;
    if (
      last.phase === options.phase &&
      last.labelled === options.labelled &&
      last.island === options.island &&
      last.maxWidth === options.maxWidth
    ) {
      return;
    }
    if (last.phase !== options.phase) {
      this.pull = null;
      this.motion.settlePull();
    }
    this.fit();
    this.motion.enter(options, this.sizes, last);
    this.wake();
  }

  backdrops() {
    const backdrop = this.backdrop();
    return backdrop ? [backdrop] : [];
  }

  reset() {
    if (this.gl) {
      renderers.delete(this.gl);
    }
    this.gl = null;
    this.drawnKey = "";
  }

  render(frame: IGlassLayerFrame) {
    if (this.gl !== frame.gl) {
      this.gl = frame.gl;
      this.drawnKey = "";
    }
    const running = this.advance();
    if (running) {
      this.place();
    }
    this.draw(frame, running);
    return running;
  }

  private wake() {
    if (this.engine) {
      this.engine.wake();
      return;
    }
    this.motion.reset(shapeFor(this.options, this.sizes));
    const { phase, labelled } = this.options;
    this.motion.label.reset(phase === "thinking" && labelled ? 1 : 0);
    this.motion.answer.reset(phase === "answer" ? 1 : 0);
    this.place();
  }

  private measure(first = false) {
    const { host, label, answer } = this.elements;
    this.sizes.host = host.offsetWidth;
    this.fit();
    this.sizes.label = label.offsetWidth;
    this.sizes.answer = answer.offsetHeight;
    if (first) {
      const idle: ISiriOptions = { ...this.options, phase: "idle" };
      this.motion.reset(shapeFor(idle, this.sizes));
      this.place();
      this.motion.enter(this.options, this.sizes, idle);
      return;
    }
    this.motion.enter(this.options, this.sizes, this.options);
    this.drawnKey = "";
    this.wake();
  }

  private fit() {
    const width = cardWidth(this.sizes.host, this.options.maxWidth);
    this.elements.answer.style.width = `${width}px`;
  }

  private advance() {
    const { phase } = this.options;
    const now = performance.now();
    const elapsed = this.last === 0 ? 1 / 120 : (now - this.last) / 1000;
    const seconds = Math.min(elapsed, SIRI_MAX_STEP);
    const reduced = reducedMotionQuery?.matches ?? false;
    this.last = now;
    const moving = this.motion.advance(reduced ? 10 : seconds);
    const speed = reduced ? SIRI_REDUCED_SPEED : 1;
    this.time += seconds * speed;
    this.dotsTime =
      this.motion.dots.value > 0 ? this.dotsTime + seconds * speed : 0;
    const heard =
      phase === "listening"
        ? (this.options.voice?.() ?? pretendVoice(this.time))
        : SILENCE;
    this.voice.low = follow(this.voice.low, heard.low, seconds);
    this.voice.mid = follow(this.voice.mid, heard.mid, seconds);
    this.voice.high = follow(this.voice.high, heard.high, seconds);
    const running =
      moving ||
      this.pull !== null ||
      phase === "listening" ||
      phase === "thinking";
    if (!running) {
      this.last = 0;
    }
    return running;
  }

  private bounds() {
    const { motion, voice } = this;
    const pull = motion.pull.value;
    const round = motion.round.value;
    const pulse = 0.008 * Math.sin(this.time * 2.6) + 0.03 * voice.low;
    const swell = 1 + SIRI_PRESS_SWELL * motion.press.value + pulse * round;
    const width = Math.max(motion.width.value - pull * 0.12, 8) * swell;
    const height = Math.max(motion.height.value + pull, 8) * swell;
    const top = motion.top.value - (motion.height.value * (swell - 1)) / 2;
    return { width, height, top };
  }

  private place() {
    const { body, label, answer } = this.elements;
    const { motion } = this;
    const { width, height, top } = this.bounds();
    const round = clamp01(motion.round.value);
    const corner = Math.min(motion.corner.value, width / 2, height / 2);
    const cornerX = lerp(corner, width / 2, round);
    const cornerY = lerp(corner, height / 2, round);
    body.style.width = `${width}px`;
    body.style.height = `${height}px`;
    body.style.transform = `translate(-50%, ${top}px)`;
    body.style.borderRadius = `${cornerX}px / ${cornerY}px`;
    body.style.visibility = top + height > 0 ? "" : "hidden";
    const card = cardWidth(this.sizes.host, this.options.maxWidth);
    reveal(label, motion.label.value, "translateY(-50%)");
    reveal(
      answer,
      motion.answer.value,
      "translateX(-50%)",
      card > 0 ? width / card : 1,
    );
  }

  private draw(frame: IGlassLayerFrame, running: boolean) {
    const { host, canvas, body } = this.elements;
    const { motion, voice, options } = this;
    const backdrop = this.backdrop();
    const source = backdrop ? frame.source(backdrop) : null;
    const rect = host.getBoundingClientRect();
    const m = SIRI_MARGIN;
    const { width, height, top } = this.bounds();
    const idle = options.phase === "idle" && !running;
    const needed = Math.ceil((top + height + m) / SIRI_CANVAS_STEP);
    const tall = Math.max(needed, 1) * SIRI_CANVAS_STEP;
    this.canvasHeight = idle ? tall : Math.max(this.canvasHeight, tall);
    const d = Math.min(window.devicePixelRatio || 1, SIRI_MAX_DENSITY);
    const painted = Math.max(this.canvasHeight, canvas.height / d - m);
    if (
      !source ||
      !this.ctx ||
      rect.width < 1 ||
      rect.top - m > window.innerHeight ||
      rect.top + painted < 0
    ) {
      return;
    }
    const key = [rect.left, rect.top, rect.width, source.version, d].join();
    if (!running && key === this.drawnKey) {
      return;
    }
    this.drawnKey = running ? "" : key;

    const across = cardWidth(rect.width, options.maxWidth) + 2 * m;
    const w = Math.round(across * d);
    const h = Math.round((this.canvasHeight + m) * d);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${w / d}px`;
      canvas.style.height = `${h / d}px`;
      canvas.style.top = `${-m}px`;
    }

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + top + height / 2;
    const round = clamp01(motion.round.value);
    const corner = Math.min(motion.corner.value, width / 2, height / 2);
    const cornerX = Math.max(lerp(corner, width / 2, round), 1);
    const cornerY = Math.max(lerp(corner, height / 2, round), 1);
    const capsule = clamp01((height / 2 - corner) / 12);
    const oval = clamp01((width / height - 1) / 0.3);
    const power = lerp(2 + 0.45 * capsule, 2 + 0.25 * oval, round);
    const radius = Math.min(width, height) / 2;
    const gone = idle && top + height <= 0;
    const tail = options.island ? 0 : Math.max(motion.tail.value, 0) * round;
    const column = clamp01((tail - top) / SIRI_TIP_SPAN);
    const melt = clamp01(1 - tail / SIRI_TIP_MELT) ** 2;
    const tip = lerp(
      Math.min(SIRI_TIP, radius),
      radius,
      Math.max(column, melt),
    );

    const { gl } = frame;
    const { program, vao } = rendererFor(gl);
    const u = (name: string) => program.u(name);
    frame.target(w, h);
    gl.viewport(0, 0, w, h);
    gl.bindVertexArray(vao);
    gl.useProgram(program.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    gl.uniform1i(u("uPage"), 0);
    const { box } = source;
    gl.uniform4f(u("uPageBox"), box.x, box.y, box.w, box.h);
    gl.uniform1f(u("uPageTexels"), source.width / box.w / d);
    gl.uniform1f(u("uPageMaxLod"), source.maxLod);
    gl.uniform2f(
      u("uSurfaceOrigin"),
      (centerX - w / d / 2) * d,
      (rect.top - m) * d,
    );
    gl.uniform2f(u("uSurfaceSize"), w, h);
    gl.uniform1f(u("uDensity"), d);
    gl.uniform2f(u("uCenter"), centerX * d, centerY * d);
    gl.uniform2f(u("uHalf"), (width / 2) * d, (height / 2) * d);
    gl.uniform2f(u("uCorner"), cornerX * d, cornerY * d);
    gl.uniform1f(u("uPower"), power);
    gl.uniform1f(u("uEdge"), rect.top * d);
    gl.uniform1f(u("uClip"), options.island ? 0 : 1);
    gl.uniform1f(
      u("uNeck"),
      options.island || gone ? 0 : SIRI_NECK * d * clamp01(motion.neck.value),
    );
    gl.uniform3f(
      u("uTail"),
      tail > 0.05 ? (height / 2 + tail - tip) * d : 0,
      radius * d,
      tip * d,
    );
    gl.uniform1f(u("uGlass"), clamp01(motion.glass.value));
    gl.uniform1f(u("uRound"), round);
    gl.uniform2f(
      u("uFade"),
      Math.max(motion.fadeFrom.value, motion.fadeTo.value + 1) * d,
      motion.fadeTo.value * d,
    );
    gl.uniform1f(u("uTint"), clamp01(motion.tint.value));
    gl.uniform1f(u("uBend"), motion.bend.value * d);
    gl.uniform1f(u("uReach"), Math.max(motion.reach.value, 1) * d);
    gl.uniform1f(u("uTime"), this.time);
    gl.uniform3f(u("uVoice"), voice.low, voice.mid, voice.high);
    gl.uniform1f(u("uWave"), clamp01(motion.wave.value));
    gl.uniform2f(u("uLight"), motion.lightX.value * d, motion.lightY.value * d);
    gl.uniform1f(u("uDots"), clamp01(motion.dots.value));
    gl.uniform1f(u("uOpen"), motion.open.value);
    gl.uniform1f(u("uDotsTime"), this.dotsTime);
    gl.uniform1f(u("uGlow"), clamp01(motion.glow.value));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    frame.present(this.ctx, w, h);
    if (body.dataset.glassMode !== "gl") {
      body.dataset.glassMode = "gl";
    }
  }

  private listen() {
    const { body } = this.elements;
    const stop = new AbortController();
    const { signal } = stop;
    let dragged = false;
    body.addEventListener(
      "pointerdown",
      (event) => {
        if (
          this.pull ||
          (event.pointerType === "mouse" && event.button !== 0)
        ) {
          return;
        }
        dragged = false;
        this.pull = {
          id: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          moved: false,
        };
        this.motion.press.target(1, SIRI_PRESS);
        this.wake();
      },
      { signal },
    );
    window.addEventListener(
      "pointermove",
      (event) => {
        const { pull } = this;
        if (!pull || pull.id !== event.pointerId) {
          return;
        }
        const x = event.clientX - pull.startX;
        const y = event.clientY - pull.startY;
        if (!pull.moved) {
          if (
            this.options.phase === "idle" ||
            Math.abs(y) < SIRI_PULL_SLOP ||
            Math.abs(x) > Math.abs(y)
          ) {
            return;
          }
          pull.moved = true;
          dragged = true;
          capturePointer(body, event.pointerId);
        }
        this.motion.pull.target(rubberBand(y, SIRI_PULL_EXTENT), SIRI_TRACK);
        this.wake();
      },
      { signal, passive: true },
    );
    const end = (event: PointerEvent) => {
      const { pull } = this;
      if (!pull || pull.id !== event.pointerId) {
        return;
      }
      this.pull = null;
      this.motion.press.target(0, SIRI_PRESS);
      this.motion.settlePull();
      this.wake();
      const travel = rubberBand(event.clientY - pull.startY, SIRI_PULL_EXTENT);
      if (
        pull.moved &&
        event.type === "pointerup" &&
        travel < SIRI_PULL_DISMISS
      ) {
        this.options.onDismiss();
      }
    };
    window.addEventListener("pointerup", end, { signal });
    window.addEventListener("pointercancel", end, { signal });
    body.addEventListener(
      "click",
      (event) => {
        if (dragged) {
          dragged = false;
          event.preventDefault();
          event.stopPropagation();
        }
      },
      { signal, capture: true },
    );
    return () => stop.abort();
  }
}

function reveal(
  element: HTMLElement,
  amount: number,
  transform: string,
  scale = 0.96 + 0.04 * clamp01(amount),
) {
  const shown = clamp01(amount);
  element.style.opacity = `${shown}`;
  element.style.filter = shown > 0.995 ? "" : `blur(${(1 - shown) * 8}px)`;
  element.style.transform = `${transform} scale(${scale.toFixed(4)})`;
  element.style.willChange =
    shown > 0 && shown < 1 ? "transform, filter, opacity" : "";
  element.style.visibility = shown > 0.002 ? "" : "hidden";
}

export { GlassSiri };
