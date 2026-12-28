import vertexSource from "../../shaders/shared/fullscreen.vert.glsl";
import siriSource from "../../shaders/siri/siri.frag.glsl";
import { Program } from "../../primitives/program";
import type { ISiriRenderer } from "../interface";

const renderers = new WeakMap<WebGL2RenderingContext, ISiriRenderer>();

function rendererFor(gl: WebGL2RenderingContext) {
  const known = renderers.get(gl);
  if (known) {
    return known;
  }
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  if (!vertex) {
    throw new Error("createShader failed");
  }
  gl.shaderSource(vertex, vertexSource);
  gl.compileShader(vertex);
  const created: ISiriRenderer = {
    program: new Program(gl, vertex, siriSource),
    vao: gl.createVertexArray(),
  };
  gl.deleteShader(vertex);
  renderers.set(gl, created);
  return created;
}

export { rendererFor, renderers };
