const int SPECTRUM = 12;

vec3 spectrum(float s) {
  vec3 hue = clamp(vec3(
    1.0 - abs(s - 0.12) * 2.4 + 0.4 * smoothstep(0.8, 1.0, s),
    1.0 - abs(s - 0.46) * 2.4,
    1.0 - abs(s - 0.84) * 2.4
  ), 0.0, 1.0);
  return mix(hue, vec3(1.0), 0.12);
}

vec3 ribbon(vec2 p, float time, vec3 voice, float open) {
  if (abs(p.y) > 1.0) return vec3(0.0);
  float spread = mix(0.1, 1.0, open);
  float x = p.x / spread;
  float reach = clamp(1.0 - pow(abs(x) / 0.97, 2.0), 0.0, 1.0);
  float envelope = reach * reach * (3.0 - 2.0 * reach);
  float loud = 0.4 + 0.6 * voice.x + 0.35 * voice.y;
  float swell = 0.25 * loud * open * envelope;
  float ripple = 0.05 * voice.z * open * envelope;
  float drift = time * 2.1;
  float split = (0.32 + 0.24 * voice.y) * open;
  float soft = 0.02 + 0.012 * (1.0 - open) + 0.03 * smoothstep(0.5, 1.0, abs(x));

  vec3 light = vec3(0.0);
  vec3 total = vec3(0.0);
  for (int i = 0; i < SPECTRUM; i++) {
    float s = float(i) / float(SPECTRUM - 1);
    float shift = (s - 0.5) * split * 2.0;
    vec3 hue = spectrum(s);
    float above = -swell * (0.85 * cos(x * 1.55 + 0.7 * sin(drift * 0.43) + shift)
      + 0.3 * sin(x * 3.1 - drift + shift * 1.6)) + ripple * sin(x * 9.0 + drift * 2.3);
    float below = swell * (0.92 * cos(x * 1.45 + 0.8 * sin(drift * 0.37 + 2.0) - shift)
      + 0.28 * sin(x * 2.9 + drift * 0.9 - shift * 1.6)) + ripple * sin(x * 8.0 - drift * 2.0);
    float among = 0.7 * swell * sin(x * 2.5 - drift * 0.7 + 1.1 + shift * 2.2);
    float top = min(above, below);
    float bottom = max(above, below);
    float fill = smoothstep(top - soft, top + soft, p.y)
      * (1.0 - smoothstep(bottom - soft, bottom + soft, p.y));
    float body = mix(0.16, 0.62, pow(clamp((p.y - top) / max(bottom - top, 0.01), 0.0, 1.0), 1.6));
    float fold = 0.6 + 0.4 * smoothstep(-soft, soft * 4.0, p.y - among);
    float middle = soft / (abs(p.y - among) + soft);
    float upper = soft / (abs(p.y - above) + soft);
    float lower = soft / (abs(p.y - below) + soft) * exp(-abs(p.y - below) / (0.4 * spread));
    light += hue * (fill * body * fold + 0.34 * upper * upper + 0.24 * middle * middle * fill + 0.7 * lower);
    total += hue;
  }
  light /= total;

  float core = exp(-pow(x * 1.3, 2.0));
  float under = exp(-max(p.y, 0.0) / (spread * (0.2 + 0.12 * voice.x))) * smoothstep(-0.06, 0.12, p.y);
  float over = exp(min(p.y, 0.0) / (0.16 * spread)) * (1.0 - smoothstep(-0.02, 0.1, p.y));
  light *= 0.3 + 1.05 * core;
  light += core * open * (vec3(0.80, 0.86, 1.0) * under * 0.34 + vec3(0.62, 0.55, 0.95) * over * 0.2)
    * (0.55 + 0.6 * voice.x);
  return light * reach;
}
