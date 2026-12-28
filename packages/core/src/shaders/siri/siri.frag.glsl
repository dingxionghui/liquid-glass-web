#version 300 es
#include "../shared/prelude.glsl"
#include "../shared/page.glsl"
#include "./shape.glsl"
#include "./ribbon.glsl"
#include "./dots.glsl"

uniform float uClip;
uniform float uGlass;
uniform float uRound;
uniform vec2 uFade;
uniform float uTint;
uniform float uBend;
uniform float uReach;
uniform float uTime;
uniform vec3 uVoice;
uniform float uWave;
uniform vec2 uLight;
uniform float uDots;
uniform float uOpen;
uniform float uDotsTime;
uniform float uGlow;

float lobe(float x, float center, float width) {
  float v = (x - center) / width;
  return exp(-v * v);
}

vec3 rimColour(float x) {
  float spread = mix(0.12, 1.0, uGlow);
  float t = uTime;
  vec3 light = vec3(0.62, 0.5, 1.0) * 0.16 * lobe(x, 0.0, 0.9 * spread);
  light += vec3(1.0, 0.56, 0.24) * lobe(x, 0.55 * spread * sin(t * 0.6), 0.4 * spread);
  light += vec3(0.28, 0.62, 1.0) * lobe(x, 0.6 * spread * sin(t * 0.47 + 2.1), 0.45 * spread);
  light += vec3(1.0, 0.95, 0.92) * 0.8 * lobe(x, 0.4 * spread * sin(t * 0.7 + 4.2), 0.3 * spread);
  return light;
}

vec3 refracted(vec2 p, vec3 f, float depth, float dark) {
  float u = clamp(depth / uReach, 0.0, 1.0);
  float profile = 1.0 - sqrt(max(1.0 - (1.0 - u) * (1.0 - u), 0.0));
  vec2 shift = -f.yz * uBend * profile;
  vec2 split = shift * 0.03 * profile;
  float sigma = (12.0 * dark * dark + mix(3.0, 0.0, uRound) + 0.8 * smoothstep(0.5, 1.0, profile)) * uDensity;
  vec2 at = p + uCenter + shift;
  return vec3(page(at - split, sigma).r, page(at, sigma).g, page(at + split, sigma).b);
}

void main() {
  vec2 point = surfacePoint();
  vec2 p = point - uCenter;
  vec3 f = siriField(p);
  float d = uDensity;
  float edge = uClip > 0.5 ? clamp(point.y - uEdge + 0.5, 0.0, 1.0) : 1.0;
  if (f.x > 34.0 * d || edge <= 0.0) {
    outColor = vec4(0.0);
    return;
  }

  float cover = clamp(0.5 - f.x, 0.0, 1.0) * edge;
  float depth = max(-f.x, 0.0);
  float down = f.z * (uClip > 0.5 ? smoothstep(6.0, 30.0, (point.y - uEdge) / d) : 1.0);
  float side = p.x / uHalf.x;
  vec3 colour = vec3(0.0);

  if (cover > 0.0) {
    float rise = uHalf.y - p.y;
    float veil = smoothstep(uFade.y, uFade.x, rise);
    float dark = mix(1.0, mix(uTint, 1.0, veil), uGlass);
    if (dark < 0.999) {
      vec3 seen = refracted(p, f, depth, dark);
      colour = seen * (1.0 - dark) * (1.0 - 0.14 * uRound * exp(-depth / (5.0 * d)));
    }

    float lit = 1.0 - veil;
    float line = exp(-depth / (0.7 * d));
    float band = exp(-depth / (3.4 * d));
    float bowl = smoothstep(-0.35, 0.9, down);
    colour += uGlass * vec3(0.93, 0.95, 1.0) * (line * (0.05 + mix(0.34, 0.6, uRound) * bowl) + band * mix(0.06, 0.1, uRound) * bowl * lit);

    if (uWave > 0.001) {
      vec2 lens = f.yz * uBend * 0.16 * exp(-depth / (9.0 * d));
      vec2 w = (p - uLight - lens) / uHalf;
      float power = smoothstep(0.0, 0.14, uWave);
      vec3 light = ribbon(w, uTime, uVoice, uWave) * power;
      colour = colour * (1.0 - 0.75 * clamp(max(light.r, max(light.g, light.b)), 0.0, 1.0)) + light;
      float level = exp(-pow((p.y - uLight.y) / (0.24 * uHalf.y), 2.0)) * smoothstep(0.45, 0.95, abs(side));
      vec3 spill = side < 0.0 ? vec3(1.0, 0.83, 0.74) : vec3(0.76, 0.86, 1.0);
      colour += spill * level * (line * 0.75 + band * 0.32) * power * uRound * (0.5 + 0.5 * uVoice.x);
    }

    if (uDots > 0.001) {
      vec2 q = (p - uLight) / (74.0 * d);
      if (dot(q, q) < 0.2) {
        colour += dots(q, uDotsTime, uOpen) * uDots;
      }
    }

    if (uGlow > 0.001) {
      float bottom = smoothstep(0.0, 0.95, down);
      colour += rimColour(side) * bottom * uGlow
        * (line * 0.8 + 0.34 * exp(-depth / (9.0 * d)));
    }
  }

  float outside = max(f.x, 0.0) / d;
  float shade = uGlass * 0.2 * exp(-outside / 9.0) * smoothstep(34.0, 14.0, outside) * smoothstep(-0.6, 0.9, down);
  float below = smoothstep(0.1, 1.0, down) * uGlow;
  vec3 halo = rimColour(side) * exp(-outside / 7.0) * below * 0.3;
  float haze = max(halo.r, max(halo.g, halo.b));
  float around = max(shade * (1.0 - haze), haze) * (1.0 - cover) * edge;
  outColor = vec4(min(colour, 1.0) * cover + halo * (1.0 - cover) * edge, cover + around);
}
