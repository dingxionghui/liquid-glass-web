const float TURN = 6.28318530718;

float overshoot(float t, float speed, float damping) {
  return t <= 0.0 ? 0.0 : 1.0 - exp(-damping * t) * cos(speed * t);
}

vec3 dots(vec2 p, float time, float open) {
  const float PERIOD = 6.0;
  const float STAGGER = 0.33;
  float turn = floor(time / PERIOD);
  float t = mod(time, PERIOD);
  vec3 field = vec3(1000.0);
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    float seed = fract(sin(n * 127.1 + 311.7) * 43758.5453);
    float angle = n / 6.0 * TURN + time * 0.55;
    vec2 direction = vec2(cos(angle), sin(angle));
    float ring = 0.172 + 0.008 * sin(time * 1.3 + seed * TURN);
    float pair = mod(n, 3.0);
    float crosses = mod(turn + pair + (n < 2.5 ? 0.0 : 1.0), 2.0) < 0.5 ? 1.0 : 0.0;
    float leaves = 1.1 + pair * STAGGER;
    float crossing = overshoot(t - leaves, 4.6, 3.2)
      - overshoot(t - leaves - 3.0 * STAGGER, 4.6, 3.2);
    float along = mix(ring, -ring, crossing * crosses) * open;
    float radius = 0.034 + 0.009 * sin(time * 1.3 + seed * TURN);
    for (int c = 0; c < 3; c++) {
      float d = length(p - direction * (along + float(c) * 0.0045 * open)) - radius;
      field[c] = smoothUnion(field[c], d, 0.075);
    }
  }
  vec3 core = 1.0 - smoothstep(vec3(-0.008), vec3(0.012), field);
  vec3 halo = 0.3 * exp(-max(field, 0.0) / 0.045);
  return core + halo * (1.0 - core);
}
