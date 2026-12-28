uniform vec2 uCenter;
uniform vec2 uHalf;
uniform vec2 uCorner;
uniform float uPower;
uniform float uEdge;
uniform float uNeck;
uniform vec3 uTail;

float bodyDistance(vec2 p) {
  vec2 q = (abs(p) - uHalf) / uCorner + 1.0;
  vec2 z = max(q, 0.0001);
  float sum = pow(z.x, uPower) + pow(z.y, uPower);
  float len = pow(sum, 1.0 / uPower);
  vec2 slope = pow(z / len, vec2(uPower - 1.0)) / uCorner;
  float inner = min(max(q.x, q.y), 0.0);
  return (len + inner - 1.0) / max(length(slope), 0.000001);
}

float tailDistance(vec2 p) {
  vec2 q = vec2(abs(p.x), -p.y);
  float b = (uTail.y - uTail.z) / uTail.x;
  float a = sqrt(max(1.0 - b * b, 0.0));
  float along = dot(q, vec2(-b, a));
  if (along < 0.0) {
    return length(q) - uTail.y;
  }
  if (along > a * uTail.x) {
    return length(q - vec2(0.0, uTail.x)) - uTail.z;
  }
  return dot(q, vec2(a, b)) - uTail.y;
}

float smoothUnion(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float siriDistance(vec2 p) {
  float d = bodyDistance(p);
  if (uTail.x > 0.0) {
    d = min(d, tailDistance(p));
  }
  return uNeck > 0.5 ? smoothUnion(d, p.y + uCenter.y - uEdge, uNeck) : d;
}

vec3 siriField(vec2 p) {
  vec2 e = vec2(0.75 * uDensity, 0.0);
  vec2 slope = vec2(
    siriDistance(p + e.xy) - siriDistance(p - e.xy),
    siriDistance(p + e.yx) - siriDistance(p - e.yx)
  );
  return vec3(siriDistance(p), slope / max(length(slope), 0.000001));
}
