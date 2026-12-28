import { PASSAGE_UNIFORMS } from "@/constants/components/page-transition.const";
import type { TPassageUniform } from "../interface";
import fragmentSource from "../shaders/passage.frag.glsl";
import vertexSource from "../shaders/passage.vert.glsl";

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error("createShader failed");
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function buildProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexSource));
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(
      `passage shader: ${gl.getShaderInfoLog(fragment) ?? "link failed"}`,
    );
  }
  gl.useProgram(program);
  const uniforms = new Map<TPassageUniform, WebGLUniformLocation | null>(
    PASSAGE_UNIFORMS.map((name) => [
      name,
      gl.getUniformLocation(program, name),
    ]),
  );
  return (name: TPassageUniform) => uniforms.get(name) ?? null;
}

export { buildProgram };
