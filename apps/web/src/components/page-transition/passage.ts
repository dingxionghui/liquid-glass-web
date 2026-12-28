import {
  PASSAGE_CALM_FRAMES,
  PASSAGE_CALM_STEP,
  PASSAGE_CANVAS_STYLE,
  PASSAGE_MAX_STEP,
  PASSAGE_MOVING_DENSITY,
  PASSAGE_MOVING_PIXELS,
  PASSAGE_PATIENCE,
  PASSAGE_SECONDS,
  PASSAGE_WAIT,
} from "@/constants/components/page-transition.const";
import { currentTheme } from "@/utils/theme.util";
import type {
  IPassageLens,
  IPassageRoute,
  IPassageRun,
  IPassageView,
  TPassageUniform,
} from "./interface";
import {
  arrivedRoot,
  capturePage,
  measureFocus,
  measureView,
} from "./utils/capture.util";
import { poseAt } from "./utils/pose.util";
import { buildProgram } from "./utils/program.util";

class Passage {
  private static instance: Passage | null | undefined;

  static get() {
    if (Passage.instance?.gl.isContextLost()) {
      Passage.instance.stop();
      Passage.instance = undefined;
    }
    if (Passage.instance === undefined) {
      try {
        Passage.instance = new Passage();
      } catch {
        Passage.instance = null;
      }
    }
    return Passage.instance;
  }

  private readonly canvas = document.createElement("canvas");
  private readonly gl: WebGL2RenderingContext;
  private readonly u: ReturnType<typeof buildProgram>;
  private readonly cancel = () => this.stop();
  private textures: Array<WebGLTexture> = [];
  private frame = 0;

  private constructor() {
    const gl = this.canvas.getContext("webgl2", {
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!gl) {
      throw new Error("WebGL2 unavailable");
    }
    this.gl = gl;
    this.u = buildProgram(gl);
    this.canvas.setAttribute("aria-hidden", "true");
  }

  play({ page, link, leave }: IPassageRoute) {
    this.stop();
    if (!page) {
      return false;
    }
    const view = measureView();
    const image = capturePage(page, view);
    if (!image) {
      return false;
    }
    const { canvas } = this;
    canvas.style.cssText = `${PASSAGE_CANVAS_STYLE};width:${view.width}px;height:${view.height}px`;
    this.resize(view, view.density);
    this.upload(image);
    const now = performance.now();
    const run: IPassageRun = {
      page,
      view,
      focus: measureFocus(page, link),
      dark: currentTheme() === "dark",
      began: now,
      last: now,
      calm: 0,
      captured: false,
      moving: false,
      time: 0,
    };
    this.draw(run);
    if (this.gl.getError() !== this.gl.NO_ERROR) {
      this.stop();
      return false;
    }
    document.body.append(canvas);
    window.addEventListener("resize", this.cancel);
    this.frame = requestAnimationFrame(() => this.tick(run));
    leave();
    return true;
  }

  private tick(run: IPassageRun) {
    const now = performance.now();
    const step = now - run.last;
    run.last = now;
    if (run.moving) {
      run.time += Math.min(step / 1000, PASSAGE_MAX_STEP);
      if (run.time >= PASSAGE_SECONDS || this.gl.isContextLost()) {
        this.stop();
        return;
      }
      this.draw(run);
    } else {
      const waited = now - run.began;
      const root = arrivedRoot(run.page);
      run.calm = root && step < PASSAGE_CALM_STEP ? run.calm + 1 : 0;
      if (root && (run.calm > PASSAGE_CALM_FRAMES || waited > PASSAGE_WAIT)) {
        run.moving = run.captured;
        this.arrive(run, root);
      } else if (waited > PASSAGE_PATIENCE) {
        this.stop();
        return;
      }
    }
    this.frame = requestAnimationFrame(() => this.tick(run));
  }

  private arrive(run: IPassageRun, root: HTMLElement) {
    const { view, captured } = run;
    const density = Math.min(
      view.density,
      PASSAGE_MOVING_DENSITY,
      Math.sqrt(PASSAGE_MOVING_PIXELS / (view.width * view.height)),
    );
    if (captured) {
      this.resize(view, density);
      this.draw(run);
      return;
    }
    const image = capturePage(root, { ...view, density });
    if (image) {
      this.upload(image);
      run.captured = true;
      run.calm = 0;
      run.last = performance.now();
    }
  }

  private resize({ width, height }: IPassageView, density: number) {
    this.canvas.width = Math.round(width * density);
    this.canvas.height = Math.round(height * density);
  }

  private upload(image: HTMLCanvasElement) {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + this.textures.length);
    this.textures.push(texture);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  private draw({ view, focus, dark, time }: IPassageRun) {
    const { gl, u, canvas } = this;
    const pose = poseAt(time, focus, view);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1i(u("uFrom"), 0);
    gl.uniform1i(u("uTo"), 1);
    gl.uniform2f(u("uSize"), view.width, view.height);
    gl.uniform1f(u("uDensity"), canvas.width / view.width);
    gl.uniform2f(u("uFocus"), focus.x, focus.y);
    this.lens("uFromLens", pose.from);
    this.lens("uToLens", pose.to);
    gl.uniform1f(u("uRing"), pose.ring);
    gl.uniform1f(u("uBand"), pose.band);
    gl.uniform1f(u("uEdge"), pose.edge);
    gl.uniform1f(u("uJelly"), pose.jelly);
    gl.uniform1f(u("uReveal"), pose.reveal);
    gl.uniform1f(u("uBurn"), pose.burn);
    gl.uniform1f(u("uFade"), pose.fade);
    gl.uniform1f(u("uSeconds"), time);
    gl.uniform1f(u("uDark"), dark ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private lens(name: TPassageUniform, { zoom, streak, twist }: IPassageLens) {
    this.gl.uniform3f(this.u(name), zoom, streak, twist);
  }

  private stop() {
    const { gl, canvas } = this;
    cancelAnimationFrame(this.frame);
    window.removeEventListener("resize", this.cancel);
    canvas.remove();
    canvas.width = 1;
    canvas.height = 1;
    for (const texture of this.textures) {
      gl.deleteTexture(texture);
    }
    this.textures = [];
  }
}

export { Passage };
