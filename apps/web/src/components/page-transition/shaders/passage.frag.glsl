#version 300 es
precision highp float;

uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec2 uSize;
uniform float uDensity;
uniform vec2 uFocus;
uniform vec3 uFromLens;
uniform vec3 uToLens;
uniform float uRing;
uniform float uBand;
uniform float uEdge;
uniform float uJelly;
uniform float uReveal;
uniform float uBurn;
uniform float uFade;
uniform float uSeconds;
uniform float uDark;
out vec4 outColor;

const int RAYS = 26;

float grain(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

vec3 spectrum(float t) {
  float k = mix(1.0 - t, t, uDark);
  return clamp(1.5 - abs(4.0 * k - vec3(1.0, 2.0, 3.0)), 0.0, 1.0);
}

vec3 vivid(vec3 c, float amount) {
  float grey = dot(c, vec3(0.299, 0.587, 0.114));
  return max(mix(vec3(grey), c, 1.0 + amount), 0.0);
}

vec2 turned(vec2 p, float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

vec3 ink(vec3 c) {
  return mix(1.0 - c, c, uDark);
}

vec3 dive(sampler2D page, vec2 p, vec3 lens, float noise) {
  float away = length(p) / length(uSize);
  float swirl = lens.z * exp(-away * 2.4);
  float travel = length(p) * lens.x * (lens.y + abs(swirl) * 0.35);
  float rays = clamp(ceil(travel * uDensity / 6.0), 1.0, float(RAYS));
  float split = smoothstep(2.0, 24.0, travel);
  float lod = log2(max(travel * uDensity / rays * 0.6, 1.0));
  vec3 sum = vec3(0.0);
  vec3 total = vec3(0.0);
  for (int i = 0; i < RAYS; i++) {
    if (float(i) >= rays) {
      break;
    }
    float k = (float(i) + mix(0.5, noise, split)) / rays;
    float along = k - 0.5 * (1.0 - split);
    vec2 q = turned(p, swirl * (1.0 + 0.35 * along));
    q *= lens.x * (1.0 - lens.y * k);
    vec3 weight = mix(vec3(1.0), spectrum(k) + 0.02, split);
    sum += ink(textureLod(page, (q + uFocus) / uSize, lod).rgb) * weight;
    total += weight;
  }
  return sum / total;
}

void main() {
  vec2 at = vec2(gl_FragCoord.x / uDensity, uSize.y - gl_FragCoord.y / uDensity);
  vec2 p = at - uFocus;
  float near = exp(-max(length(p) / uRing - 1.0, 0.0) * 1.6);
  p *= 1.0 + uJelly * near * vec2(-1.0, 1.0);
  float r = length(p);
  vec2 n = p / max(r, 0.001);
  float noise = grain(gl_FragCoord.xy);

  float flow = sin(n.x * 2.3 + uSeconds * 2.1) + sin(n.y * 3.1 - uSeconds * 2.7)
    + 0.5 * sin((n.x + n.y) * 4.3 + uSeconds * 3.9);
  float d = (r - uRing * (1.0 + 0.03 * flow * uEdge)) / uBand;
  vec2 bent = p - n * uBand * 1.15 * d * exp(-d * d * 1.6) * uEdge;

  float inside = smoothstep(0.3, -0.3, d) * uReveal;
  vec3 colour = vec3(0.0);
  if (inside < 0.999) {
    float loose = smoothstep(0.98, 1.9, r / uRing);
    float burn = uBurn * loose;
    vec3 light = dive(uFrom, bent, uFromLens * vec3(1.0, loose, loose), noise);
    light = mix(light, max(light - 0.1, 0.0) / 0.9, burn);
    light = vivid(light, 0.7 * burn);
    light = mix(light, 1.0 - exp(-light * 1.7), burn) * mix(1.0, mix(0.72, 0.95, uDark), burn);
    colour = light * (1.0 - inside);
  }
  if (inside > 0.001) {
    colour += dive(uTo, bent, uToLens, noise) * inside;
  }

  vec3 fringe = (d - vec3(-0.17, 0.0, 0.17)) / 0.15;
  float sweep = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(atan(n.y, n.x) * 2.0 + uSeconds * 2.6), 2.0);
  vec3 prism = exp(-fringe * fringe) * sweep;
  float spark = exp(-abs(d) * 26.0) * sweep;
  colour += (prism * mix(0.4, 0.7, uDark) + spark * mix(0.25, 1.0, uDark)) * uEdge * (1.0 - uFade);

  colour = clamp(colour, 0.0, 1.0);
  colour = mix(1.0 - colour, colour, uDark);
  float alpha = 1.0 - uFade;
  outColor = vec4(colour * alpha, alpha);
}
