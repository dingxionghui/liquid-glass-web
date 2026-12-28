#version 300 es
#include "../shared/prelude.glsl"
#include "../shared/page.glsl"

uniform sampler2D uLayer;

void main() {
  vec2 at = gl_FragCoord.xy;
  vec4 layer = texelFetch(uLayer, ivec2(at.x, uSurfaceSize.y - at.y), 0);
  outColor = vec4(page(uSurfaceOrigin + at, 0.0) * (1.0 - layer.a) + layer.rgb, 1.0);
}
