#include "../shared/prelude.glsl"
#include "../shared/rounded-field.glsl"
#include "../shared/edge.glsl"

uniform float uDensity;

uniform sampler2D uBar;
uniform vec2 uBarAlloc;
uniform sampler2D uPage;
uniform vec4 uPageBox;

uniform sampler2D uRowNormal;
uniform sampler2D uRowSelected;
uniform vec2 uRowSize;
uniform vec2 uBarCenter;
uniform float uPuff;
uniform vec3 uTabs;
uniform float uSourceScale;
uniform float uSegmented;
uniform vec4 uAccent;
uniform vec4 uContent;
uniform float uActive;

uniform vec2 uLensCenter;
uniform vec2 uLensHalf;
uniform float uLensHeight;
uniform float uLift;
uniform float uMaterialOpacity;
uniform float uRest;
uniform float uDark;
uniform float uBelowAmount;
uniform vec2 uInner;
uniform vec2 uPortal;
uniform float uKeyThreshold;
uniform float uRingOpacity;
uniform vec4 uIdle0;
uniform vec4 uIdle1;
uniform vec4 uIdle2;

vec4 over(vec4 source, vec4 destination) {
  return source + destination * (1.0 - source.a);
}
vec3 straight(vec4 c) {
  return c.rgb / max(c.a, 0.000001);
}

vec4 surfaceTexture(sampler2D t, vec2 alloc, vec2 v) {
  vec2 local = v - uSurfaceOrigin;
  if (local.x < 0.0 || local.y < 0.0 || local.x > uSurfaceSize.x || local.y > uSurfaceSize.y) return vec4(0.0);
  return texture(t, vec2(local.x, uSurfaceSize.y - local.y) / alloc);
}
vec4 page(vec2 v) {
  return textureLod(uPage, (v / uDensity - uPageBox.xy) / uPageBox.zw, 0.0);
}

vec4 natural(vec2 v) {
  return over(surfaceTexture(uBar, uBarAlloc, v), page(v));
}

vec2 toLayout(vec2 v) {
  return uRowSize * 0.5 + (v - uBarCenter) / uPuff;
}
float tabAt(float x) {
  return clamp(floor((x - uTabs.x) / max(uTabs.y, 0.0001) + 0.5), 0.0, uTabs.z - 1.0);
}

float rowAt(sampler2D row, vec2 rowPoint) {
  vec2 uv = rowPoint / uRowSize;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 0.0;
  return textureLod(row, uv, 0.0).a;
}

vec3 vibrantTint(vec3 tint, vec3 body) {
  const mat3 LIGHT = mat3(0.868, -0.1, -0.034, 0.054, 1.134, -0.023, -0.058, -0.071, 0.894);
  const mat3 DARK = mat3(0.969, 0.045, 0.005, 0.267, 1.264, 0.072, 0.171, 0.074, 1.192);
  float luma = dot(body, vec3(0.2126, 0.7152, 0.0722));
  vec3 light = LIGHT * tint + vec3(0.355, 0.345, 0.353) * luma - vec3(0.301, 0.332, 0.288);
  vec3 dark = DARK * tint + vec3(0.53, 0.65, 0.566) * luma - vec3(0.204, 0.214, 0.063);
  float chroma = max(max(tint.r, tint.g), tint.b) - min(min(tint.r, tint.g), tint.b);
  vec3 vibrant = clamp(mix(light, dark, uDark), 0.0, 1.0);
  return mix(tint, vibrant, smoothstep(0.05, 0.35, chroma));
}

vec4 lifted(vec2 v, vec3 body) {
  vec2 rowPoint = toLayout(v);
  float tab = tabAt(rowPoint.x);
  vec2 c = vec2(uTabs.x + tab * uTabs.y, uRowSize.y * 0.5);
  if (uSegmented > 0.5 && abs(tab - uActive) > 0.5) {
    return vec4(uContent.rgb, 1.0) * uContent.a * rowAt(uRowNormal, rowPoint);
  }
  float m = rowAt(uRowSelected, c + (rowPoint - c) / uSourceScale);
  vec3 accent = uSegmented > 0.5 ? uAccent.rgb : vibrantTint(uAccent.rgb, body);
  return vec4(accent, 1.0) * uAccent.a * m;
}

vec3 lensField(vec2 v) {
  return roundedField(v - uLensCenter, uLensHalf, vec2(min(uLensHalf.x, uLensHalf.y)), 0.0);
}

vec4 displacementMap(vec3 f, float height) {
  float depth = -f.x;
  float aa = max(abs(f.y) + abs(f.z), 0.0001);
  float coverage = depth < -5.0 ? 0.0 : clamp(depth / aa + 0.5, 0.0, 1.0);
  float u = clamp(depth / height, 0.0, 1.0);
  float profile = sqrt(1.0 - (1.0 - u) * (1.0 - u));
  float edge = clamp((f.x + height) / aa + 0.5, 0.0, 1.0);
  return vec4(f.yz * (1.0 - profile) * edge, coverage, 1.0);
}
float glassDisplacement(float signedDistance, float inverseHeight, float signedAmount) {
  float u = clamp(-signedDistance * inverseHeight, 0.0, 1.0);
  return signedAmount * (1.0 - clamp(sqrt(u * (2.0 - u)), 0.0, 1.0));
}

vec4 idleBody(vec2 v) {
  vec4 s = vec4(straight(natural(v)), 1.0);
  return vec4(dot(uIdle0, s), dot(uIdle1, s), dot(uIdle2, s), 1.0);
}
