#version 300 es
#include "./common.glsl"

uniform sampler2D uScene;
uniform vec2 uSceneAlloc;
uniform float uLensVisible;
uniform float uHighlight;
uniform vec2 uAberration;

vec4 icons(vec2 v) {
  vec2 rowPoint = toLayout(v);
  float tab = tabAt(rowPoint.x);
  if (uSegmented > 0.5 && abs(tab - uActive) < 0.5) return lifted(v, vec3(0.0));
  return vec4(uContent.rgb, 1.0) * uContent.a * rowAt(uRowNormal, rowPoint);
}

vec4 spectral(vec2 p, vec3 f) {
  float band = uLensHeight / 5.0;
  float attenuation = clamp((f.x + band) / band, 0.0, 1.0);
  if (attenuation <= 0.0) return vec4(0.0);
  float coverage = shapeCoverage(f);
  if (coverage <= 0.0) return vec4(0.0);
  vec2 g = f.yz;
  vec2 direction = vec2(0.9659258262890683, -0.2588190451025207);
  vec2 turned = vec2(dot(vec2(direction.x, -direction.y), g), dot(direction.yx, g));
  float amount = -f.x < uAberration.y ? uAberration.x : 0.0;
  vec2 delta = turned.yx * amount;
  vec3 color = vec3(0.0);
  float alpha = 0.0;
  for (int i = 0; i < 7; i++) {
    float offset = (3.0 - float(i)) * (1.0 / 3.0);
    vec4 s = surfaceTexture(uScene, uSceneAlloc, p + delta * offset);
    vec3 c = straight(s);
    float rw = max(1.0 - float(i) * (1.0 / 3.0), 0.0) * 0.5;
    float gw = max(1.0 - abs(float(i) - 3.0) * (1.0 / 3.0), 0.0) * (1.0 / 3.0);
    float bw = max(1.0 - float(6 - i) * (1.0 / 3.0), 0.0) * 0.5;
    color += vec3(c.r * rw, c.g * gw, c.b * bw);
    alpha += s.a;
  }
  alpha = alpha / 7.0 * coverage;
  return vec4(color * alpha, alpha) * attenuation;
}

vec4 vibrant(float mask, vec4 backdrop) {
  return vec4(sheen(straight(backdrop)), 1.0) * mask;
}

float lensShadow(vec2 v) {
  float d = lensField(v - vec2(0.0, 8.0 * uDensity)).x / uDensity + 2.5;
  return 0.05 * exp(-d * d / 18.0) * uLift;
}
float lensKey(vec3 f) {
  float aa = max(abs(f.y) + abs(f.z), 0.0001);
  float strip = highlightStrip((2.0 / 3.0) * uDensity - f.x, uDensity, 0.75, aa);
  return strip * uMaterialOpacity
    * (highlightAngular(f.y, uKeyThreshold) + highlightAngular(-f.y, uKeyThreshold));
}
float lensOutline(vec3 f) {
  float aa = max(abs(f.y) + abs(f.z), 0.0001);
  float line = clamp((uDensity / 3.0 - abs(f.x)) / aa + 0.5, 0.0, 1.0);
  return line * mix(0.22, 0.48, uDark) * uMaterialOpacity;
}
vec3 lensShine(vec3 color, float amount) {
  float y = dot(color, vec3(0.2126, 0.7152, 0.0722));
  return color + amount * (1.0 - 0.55 * y + 1.4 * (color - y));
}
void main() {
  vec2 v = surfacePoint();
  vec4 base = over(icons(v), surfaceTexture(uBar, uBarAlloc, v));
  vec4 lens = vec4(0.0);
  float outline = 0.0;
  if (uLensVisible > 0.5) {
    vec3 f = lensField(v);
    if (uLift > 0.0 && f.x > -uDensity) {
      base = over(vec4(0.0, 0.0, 0.0, lensShadow(v)), base);
      if (uSegmented < 0.5) outline = lensOutline(f);
      float key = uSegmented > 0.5 ? lensKey(f) : 0.0;
      if (key > 0.0) {
        vec3 seen = straight(over(base, page(v)));
        base = vec4(seen * max(1.0 - 0.3 * key * (3.0 - 2.0 * seen), 0.0), 1.0);
      }
    }
    if (f.x < 2.0 * uDensity) {
      float coverage = shapeCoverage(f);
      if (uLift <= 0.0) {
        if (coverage > 0.0) {
          vec4 body = idleBody(v);
          lens = over(lifted(v, body.rgb), body) * coverage;
        }
      } else {
        vec4 actual = surfaceTexture(uScene, uSceneAlloc, v);
        actual = over(spectral(v, f), actual);
        lens = actual * coverage;
        float height = (uSegmented > 0.5 ? 7.0 / 6.0 : 2.0) * uDensity;
        float mask = edgeHighlight(f.x, f.yz, height, 0.0, 1.0) * EDGE_LIGHT * uHighlight;
        if (mask > 0.0) {
          if (uSegmented > 0.5) lens.rgb = min(lensShine(actual.rgb, mask * 0.33), 1.0) * coverage;
          else lens = over(vibrant(mask, actual), lens);
        }
      }
    }
  }
  outColor = over(vec4(0.0, 0.0, 0.0, outline), over(lens, base));
}
