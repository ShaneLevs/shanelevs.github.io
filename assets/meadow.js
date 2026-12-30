/**
 * Meadow background — top-down pixel grass with drifting gust patches and
 * time-of-day lighting. Dependency-free WebGL1 port for shanelevs.github.io.
 *
 * Rendering model:
 *   - One full-screen triangle, one draw call, 1 fragment shader.
 *   - Low-resolution canvas (2 CSS px per cell, 3 px in the degraded tier)
 *     upscaled with image-rendering: pixelated.
 *   - Wind is a two-octave value-noise "gust field" that drifts along the main
 *     wind direction; lighting is sampled again offset by the sun direction so
 *     lit / shaded edges of each patch move with the local clock.
 *   - The local clock drives an 8-colour palette between 9 keyframes over 24h,
 *     plus sun azimuth, ambient power, shadow strength and glint density.
 *   - 64x64 blue-noise dither and 8x1 palette texture; no images, no fonts.
 *
 * Performance guards (same lifecycle as the old aurora.js):
 *   30fps cap, pause when hidden / offscreen, one static frame under
 *   prefers-reduced-motion, degrade 2px -> 3px cells on slow frames, CSS
 *   gradient fallback before WebGL paints or without WebGL, context loss
 *   recovery.
 */

;(function () {
  'use strict';

  var BLUE_NOISE_64_BASE64 =
    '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';

  // 24h keyframes: 8 colours dark -> bright, ambient power, shadow, glint, scrim RGB.
  var TIME_KEYS = [
    { h: 0.0,  colors: ['#060f1c', '#081826', '#0b2230', '#0e3034', '#134036', '#1e543a', '#3a7045', '#a9c7ba'], pow: 0.42, shadow: 0.55, glint: 0.85, scrim: [4, 10, 22], cloud: ['#8f9dbc', '#5d6b86', '#3a4661', '#28324a'] },
    { h: 5.0,  colors: ['#091522', '#0c202b', '#122b32', '#183a36', '#224c38', '#33623c', '#5d7d4c', '#c8c79a'], pow: 0.50, shadow: 0.70, glint: 0.90, scrim: [6, 14, 24], cloud: ['#c9b2ab', '#8d7b82', '#585269', '#403c50'] },
    { h: 6.5,  colors: ['#101a24', '#16242c', '#22322f', '#30422f', '#465430', '#6a6a38', '#a78c4a', '#f2d38f'], pow: 0.72, shadow: 0.95, glint: 1.00, scrim: [18, 14, 20], cloud: ['#ffe2ad', '#f0b483', '#c08a7c', '#946e6c'] },
    { h: 9.0,  colors: ['#13251a', '#1a361e', '#244c20', '#306324', '#42802a', '#5f9c32', '#98c14a', '#f0e88e'], pow: 0.95, shadow: 1.00, glint: 1.00, scrim: [8, 22, 16], cloud: ['#fff9ea', '#eee9d4', '#bcc2ac', '#939d92'] },
    { h: 13.0, colors: ['#102417', '#183a1c', '#235220', '#306b25', '#44842a', '#5f9d30', '#93be40', '#e2e884'], pow: 1.00, shadow: 1.00, glint: 1.00, scrim: [8, 24, 14], cloud: ['#fffdf5', '#ecefe4', '#b8c4b6', '#929e97'] },
    { h: 16.0, colors: ['#162414', '#203417', '#2c451a', '#3d561d', '#566a22', '#7a8530', '#b2a445', '#f4df86'], pow: 0.95, shadow: 1.00, glint: 1.00, scrim: [16, 22, 14], cloud: ['#fff6df', '#ecdfbd', '#bbb098', '#958c7a'] },
    { h: 18.0, colors: ['#22180f', '#352416', '#4d3418', '#6b4a1c', '#8d6524', '#b38432', '#d6ab4c', '#fae49a'], pow: 0.84, shadow: 1.00, glint: 1.00, scrim: [26, 16, 16], cloud: ['#ffd896', '#f0a973', '#c38474', '#956460'] },
    { h: 19.75, colors: ['#0a1a2c', '#0e2733', '#123836', '#194e36', '#256a36', '#438b3f', '#8fb34d', '#eadb8b'], pow: 0.58, shadow: 0.80, glint: 0.95, scrim: [5, 14, 38], cloud: ['#dbb9aa', '#a891a3', '#787a95', '#575a7a'] },
    { h: 21.0, colors: ['#081424', '#0a1e2c', '#0e2a33', '#123836', '#1a4838', '#2a5f3e', '#447a4d', '#b9cfbc'], pow: 0.46, shadow: 0.60, glint: 0.90, scrim: [4, 10, 26], cloud: ['#8f9dba', '#5d6b86', '#3a4661', '#28324a'] }
  ];

  var FPS = 30;
  var CELL = 2;
  var CELL_DEGRADED = 3;
  var LIGHT_REFRESH_HOURS = 0.02;

  // Pixel clouds: one 128x64 cell grid per cloud slot, baked on spawn.
  //   R = density (0..CLOUD_DENSITY_MAX), G/B = packed height-field slope.
  // Kinds: 0 thin wispy, 1 medium puff, 2 thick cumulus.
  var CLOUD_TEX_W = 128;
  var CLOUD_TEX_H = 64;
  var CLOUD_MAX = 4;
  var CLOUD_SLOPE = 3.0;
  var CLOUD_DENSITY_MAX = 1.7;
  // lobes / w,h are ranges in rows; peak scales the normalized core thickness
  // (thin never gets a big dense ridge, thick does); noise cuts fbm holes.
  var CLOUD_KINDS = [
    { lobes: [2.6, 4.4], cont: 0.80, w: [0.17, 0.29], maxH: 0.062, flat: 0.52, peak: 1.00, noise: 0.66, nfreq: 0.165, speed: [0.040, 0.058], weight: 0.40 },
    { lobes: [4.0, 6.0], cont: 0.65, w: [0.16, 0.25], maxH: 0.100, flat: 0.95, peak: 1.30, noise: 0.56, nfreq: 0.150, speed: [0.031, 0.045], weight: 0.34 },
    { lobes: [5.0, 7.2], cont: 0.65, w: [0.18, 0.28], maxH: 0.130, flat: 1.00, peak: 1.55, noise: 0.46, nfreq: 0.140, speed: [0.025, 0.036], weight: 0.26 }
  ];

  var VERT = [
    'attribute vec2 a_pos;',
    'void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }'
  ].join('\n');

  var FRAG = [
    'precision highp float;',
    'uniform vec2 u_res;',
    'uniform float u_time;',
    'uniform float u_levels;',
    'uniform vec2 u_light;',
    'uniform float u_lightPow;',
    'uniform float u_shadow;',
    'uniform float u_glint;',
    'uniform vec3 u_ptr;',       // pointer: xy in p-space, z = strength 0..1
    'uniform vec4 u_ringA;',     // click gust ring: xy origin, z age, w amplitude
    'uniform vec4 u_ringB;',
    'uniform vec4 u_cardA;',     // card rect: centre.xy, half-size.xy in p-space
    'uniform vec4 u_cardB;',
    'uniform vec2 u_cardShape;', // x: corner radius in p-space
    'uniform vec2 u_reach;',     // x: pressed band width, y: how far blades lean over a card edge
    'uniform float u_pass;',     // 0 = ground under the cards, 1 = top pass over cards and chrome
    'uniform sampler2D u_cloudTexA;',    // cloud grids A-D: r density, gb packed slope
    'uniform sampler2D u_cloudTexB;',
    'uniform sampler2D u_cloudTexC;',
    'uniform sampler2D u_cloudTexD;',
    'uniform vec4 u_cloudA;',            // origin.xy (cells from bottom-left), size.zw; z = 0 off
    'uniform vec4 u_cloudB;',
    'uniform vec4 u_cloudC;',
    'uniform vec4 u_cloudD;',
    'uniform float u_sunAlt;',           // sun/moon elevation 0 horizon .. 1 overhead
    'uniform float u_shadowLen;',        // cloud shadow throw in p-space
    'uniform vec3 u_cloudLit;',
    'uniform vec3 u_cloudMid;',
    'uniform vec3 u_cloudShade;',
    'uniform vec3 u_cloudDeep;',
    'uniform sampler2D u_noise;',
    'uniform sampler2D u_palette;',
    'float cardSdf(vec2 p, vec4 c, float r) {',
    '  vec2 q = abs(p - c.xy) - c.zw + r;',
    '  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;',
    '}',
    'vec2 cardNormal(vec2 p, vec4 c, float r) {',
    '  vec2 s = vec2(p.x >= c.x ? 1.0 : -1.0, p.y >= c.y ? 1.0 : -1.0);',
    '  vec2 q = abs(p - c.xy) - c.zw + r;',
    '  vec2 g = max(q, 0.0);',
    '  float l = length(g);',
    '  if (l > 1e-5) return s * (g / l);',
    '  return s * (q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));',
    '}',
    'float hash21(vec2 p) {',
    '  p = fract(p * vec2(123.34, 456.21));',
    '  p += dot(p, p + 45.32);',
    '  return fract(p.x * p.y);',
    '}',
    'vec2 hash22(vec2 p) {',
    '  vec3 p3 = fract(vec3(p.x, p.y, p.x) * vec3(0.1031, 0.1030, 0.0973));',
    '  p3 += dot(p3, p3.yzx + 33.33);',
    '  return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;',
    '}',
    '// gradient (Perlin) noise: no value-noise lattice ridges that read as bands',
    'float gnoise(vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);',
    '  float a = dot(hash22(i), f);',
    '  float b = dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));',
    '  float c = dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));',
    '  float d = dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));',
    '  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 0.5 + 0.5;',
    '}',
    'float gustField(vec2 w, float t) {',
    '  // two rotated octaves: no lattice edges aligned with the wind axes',
    '  vec2 rA = vec2(w.x * 0.8 - w.y * 0.6, w.x * 0.6 + w.y * 0.8);',
    '  vec2 rB = vec2(w.x * 0.6 + w.y * 0.8, -w.x * 0.8 + w.y * 0.6);',
    '  float nA = gnoise(rA * 5.2 + vec2(3.1, 7.3));',
    '  float nB = gnoise(rB * 9.6 + vec2(-4.2, 1.7) + vec2(t * 0.022, -t * 0.016));',
    '  return nA * 0.62 + nB * 0.38;',
    '}',
    'vec3 sampleCloud(sampler2D tex, vec4 rect, vec2 lc) {',
    '  if (rect.z <= 0.5 || lc.x < 0.0 || lc.y < 0.0 || lc.x >= rect.z || lc.y >= rect.w) return vec3(0.0);',
    '  return texture2D(tex, (lc + 0.5) / vec2(128.0, 64.0)).rgb;',
    '}',
    'void main() {',
    '  vec2 frag = gl_FragCoord.xy;',
    '  vec2 cell = floor(frag);',
    '  vec2 p = (frag - 0.5 * u_res) / u_res.y;',
    '  float t = u_time;',
    '  vec2 L = normalize(u_light + vec2(1e-5, 0.0));',
    '  vec2 d1 = normalize(vec2(1.0, 0.42));',
    '  vec2 perp = vec2(-d1.y, d1.x);',
    '  // cards lying on the grass: distance to the nearest card edge and its outward normal',
    '  float cardR = u_cardShape.x;',
    '  float dA = cardSdf(p, u_cardA, cardR);',
    '  float dB = cardSdf(p, u_cardB, cardR);',
    '  float dCard = min(dA, dB);',
    '  vec2 cardN = dA < dB ? cardNormal(p, u_cardA, cardR) : cardNormal(p, u_cardB, cardR);',
    '  float ground = 1.0 - u_pass;',
    '  // grass is flattened around and under a card; the card also shades the side away from the sun',
    '  float press = (1.0 - smoothstep(0.0, u_reach.x, dCard)) * ground;',
    '  float dSh = min(cardSdf(p + L * 0.022, u_cardA, cardR), cardSdf(p + L * 0.022, u_cardB, cardR));',
    '  float shade = (1.0 - smoothstep(0.0, 0.05, dSh)) * ground;',
    '  // gust patches drift along the wind direction (~16-18s per screen)',
    '  vec2 w = p - d1 * t * 0.055;',
    '  // low-frequency domain warp bends iso-contours into soft irregular patches',
    '  vec2 warp = vec2(gnoise(w * 1.6 + vec2(2.3, 8.1)), gnoise(w * 1.6 + vec2(9.2, 3.4))) - 0.5;',
    '  vec2 ww = w + warp * 0.42;',
    '  float field = gustField(ww, t);',
    '  // interactive wind: pointer parts the grass locally, click rings ripple outward',
    '  float pRad = 0.20;',
    '  vec2 pdp = p - u_ptr.xy;',
    '  float push = u_ptr.z * exp(-dot(pdp, pdp) / (pRad * pRad));',
    '  vec2 rdpA = p - u_ringA.xy;',
    '  float rdistA = length(rdpA);',
    '  float ringA = u_ringA.w * exp(-u_ringA.z * 1.1) * exp(-pow((rdistA - u_ringA.z * 0.42) / 0.075, 2.0));',
    '  vec2 rdpB = p - u_ringB.xy;',
    '  float rdistB = length(rdpB);',
    '  float ringB = u_ringB.w * exp(-u_ringB.z * 1.1) * exp(-pow((rdistB - u_ringB.z * 0.42) / 0.075, 2.0));',
    '  float interact = push + ringA + ringB;',
    '  field += 0.20 * interact;',
    '  float windRaw = smoothstep(0.34, 0.66, field);',
    '  float wind = windRaw * (1.0 - 0.55 * press);',
    '  // soft directional light from the smooth field slope toward the sun:',
    '  // an offset sample of the continuous field, NOT a difference of thresholded masks',
    '  float eps = 0.045;',
    '  float fL = gustField(ww + L * eps, t);',
    '  float slopeTowardLight = (fL - field) / eps;',
    '  float biasRaw = slopeTowardLight * 0.12;',
    '  // soft saturation (no hard clamp edge): asymptotic limit 0.22',
    '  float dirBias = (biasRaw / (1.0 + abs(biasRaw) / 0.22)) * u_shadow * (0.40 + 0.60 * wind);',
    '  // large soft light / shade pools, weaker at night',
    '  float pool = gnoise((p - d1 * t * 0.012) * 1.5 + vec2(1.3, 4.4));',
    '  pool = smoothstep(0.22, 0.86, pool);',
    '  // static grass grain, combed as a gust passes; pointer and rings push it outward',
    '  vec2 pushDir = (pdp / max(0.05, pRad) * push) + (rdpA / max(0.05, rdistA) * ringA) + (rdpB / max(0.05, rdistB) * ringB);',
    '  vec2 leanOff = d1 * (wind * 0.016 + dirBias * 0.012) - pushDir * 0.035 + cardN * press * 0.022;',
    '  vec2 q = p - leanOff;',
    '  float along = dot(q, d1);',
    '  float across = dot(q, perp);',
    '  // short combed strands along the wind + isotropic fine speckle: reads as grass, not line stripes',
    '  // grain in CELL space with frequencies well under Nyquist (<=0.2 cycles/cell):',
    '  // avoids aliasing / moire lines on coarse cell grids',
    '  vec2 sc = q * u_res.y;',
    '  float sa = dot(sc, d1);',
    '  float sx = dot(sc, perp);',
    '  // grainA/B are elongated along the wind (low freq along sa, higher across sx);',
    '  // lit gusts comb the strands harder so gusts read as combed ears, not moss speckle.',
    '  float comb = 0.45 + 0.55 * wind;',
    '  float grainA = gnoise(vec2(sx * 0.22 + (field - 0.5) * 3.2 * comb, sa * 0.055 - t * 0.11));',
    '  float grainB = gnoise(vec2(sx * 0.14 + (field - 0.5) * 2.0, sa * 0.07 - t * 0.07) + vec2(7.1, 3.3));',
    '  float grainC = gnoise(vec2(sx * 0.06, sa * 0.06) + vec2(2.7, 9.4));',
    '  float grain = grainA * 0.48 + grainB * 0.34 + grainC * 0.18;',
    '  float tuft = gnoise(sc * 0.03 + vec2(4.0, 1.0));',
    '  float tone = 0.42',
    '    + 0.14 * (pool - 0.5) * u_lightPow',
    '    + 0.32 * wind',
    '    + (0.34 + 0.14 * wind) * (1.0 - 0.35 * press) * (grain - 0.5)',
    '    + 0.08 * (tuft - 0.5) * (1.0 - 0.5 * press)',
    '    + dirBias',
    '    - 0.10 * press',
    '    - 0.07 * shade * u_shadow;',
    '  // sparse golden (or moon-white) glints in the interior of lit gusts',
    '  float px = hash21(floor(frag));',
    '  float sparkGate = mix(0.975, 0.955, u_glint);',
    '  float lit = smoothstep(0.52, 0.95, wind + dirBias + 0.28 * interact);',
    '  float spark = step(sparkGate, px) * step(0.72, lit * (0.45 + 0.55 * grain)) * (1.0 - press);',
    '  tone = clamp(tone, 0.0, 1.0);',
    '  // blue-noise dither quantisation to the 8-colour palette',
    '  float scaled = tone * (u_levels - 1.0);',
    '  float fl = floor(scaled);',
    '  float frac = scaled - fl;',
    '  float bn = texture2D(u_noise, floor(frag) / 64.0).r;',
    '  float idx = fl + step(bn, frac);',
    '  idx = mix(idx, u_levels - 1.0, step(0.5, spark));',
    '  idx = clamp(idx, 0.0, u_levels - 1.0);',
    '  vec3 col = texture2D(u_palette, vec2((idx + 0.5) / u_levels, 0.5)).rgb;',
    '  if (u_pass > 0.5) {',
    '    // top pass sits above the cards and the page chrome: blades leaning over',
    '    // card edges, blocky cloud shadows, then the pixel clouds themselves.',
    '    float cover = 0.0;',
    '    if (dCard <= 0.0) {',
    '      float into = max(0.0, -dot(cardN, d1));',
    '      float reach = u_reach.y * (0.30 + 0.70 * into) * (0.38 + 0.62 * windRaw);',
    '      vec2 sc2 = (p - leanOff * 2.6) * u_res.y;',
    '      float bladeA = gnoise(vec2(dot(sc2, perp) * 0.30, dot(sc2, d1) * 0.05) + vec2(1.7, 4.2));',
    '      float bladeB = gnoise(sc2 * 0.06 + vec2(3.1, 5.7));',
    '      float blade = bladeA * 0.62 + bladeB * 0.38;',
    '      float limit = reach * smoothstep(0.42, 0.66, blade);',
    '      cover = step(-dCard + (bn - 0.5) * 0.010, limit);',
    '    }',
    '    vec3 outRgb = col * cover;',
    '    float outA = cover;',
    '    // cloud shadows: a cloud shades this cell when it covers the sunward sample',
    '    vec2 sOff = L * (u_shadowLen * u_res.y);',
    '    vec3 shA = sampleCloud(u_cloudTexA, u_cloudA, cell + sOff - u_cloudA.xy);',
    '    vec3 shB = sampleCloud(u_cloudTexB, u_cloudB, cell + sOff - u_cloudB.xy);',
    '    vec3 shC = sampleCloud(u_cloudTexC, u_cloudC, cell + sOff - u_cloudC.xy);',
    '    vec3 shD = sampleCloud(u_cloudTexD, u_cloudD, cell + sOff - u_cloudD.xy);',
    '    float shDens = max(max(shA.r, shB.r), max(shC.r, shD.r)) * 1.7;',
    '    float shK = shDens < 0.12 ? 0.0 : shDens < 0.26 ? 0.35 : shDens < 0.48 ? 0.62 : shDens < 0.78 ? 0.82 : 1.0;',
    '    float sa = 0.24 * shK * u_shadow;',
    '    if (sa > 0.0) {',
    '      vec3 shadowCol = vec3(0.025, 0.055, 0.11);',
    '      outRgb = shadowCol * sa + outRgb * (1.0 - sa);',
    '      outA = sa + outA * (1.0 - sa);',
    '    }',
    '    // pixel clouds: density in r, packed slope in gb, lit by the same sun',
    '    vec3 cA = sampleCloud(u_cloudTexA, u_cloudA, cell - u_cloudA.xy);',
    '    vec3 cB = sampleCloud(u_cloudTexB, u_cloudB, cell - u_cloudB.xy);',
    '    vec3 cC = sampleCloud(u_cloudTexC, u_cloudC, cell - u_cloudC.xy);',
    '    vec3 cD = sampleCloud(u_cloudTexD, u_cloudD, cell - u_cloudD.xy);',
    '    vec3 cinfo = cA;',
    '    if (cB.r > cinfo.r) cinfo = cB;',
    '    if (cC.r > cinfo.r) cinfo = cC;',
    '    if (cD.r > cinfo.r) cinfo = cD;',
    '    float cDens = cinfo.r * 1.7;',
    '    if (cDens >= 0.06 && cDens < 0.48) {',
    '      float ph = hash21(cell) * 6.2831853;',
    '      float amp = cDens < 0.44 ? 0.05 : 0.012;',
    '      cDens = max(0.0, cDens + sin(u_time * 1.4 - (cell.x + cell.y * 0.45) * 0.22 + ph) * amp);',
    '    }',
    '    float cLevel = cDens < 0.12 ? 0.0 : cDens < 0.26 ? 1.0 : cDens < 0.48 ? 2.0 : cDens < 0.78 ? 3.0 : cDens < 1.12 ? 4.0 : 5.0;',
    '    if (cLevel > 0.5) {',
    '      float cAlpha = cLevel < 1.5 ? 0.36 : cLevel < 2.5 ? 0.66 : cLevel < 3.5 ? 0.90 : cLevel < 4.5 ? 0.98 : 1.0;',
    '      vec2 sn = (cinfo.gb - 0.5) * 2.0;',
    '      vec3 cn = normalize(vec3(sn, 1.0));',
    '      vec3 cl = normalize(vec3(L.x, L.y, 0.75 + 0.45 * u_sunAlt));',
    '      float ndotl = max(0.0, dot(cn, cl));',
    '      float thick = min(1.0, cDens / 1.15);',
    '      float litv = ndotl * 0.62 + thick * 0.48;',
    '      if (cLevel < 1.5) litv = max(litv, 0.58);',
    '      vec3 ccol = litv >= 0.78 ? u_cloudLit : (litv >= 0.58 ? u_cloudMid : (litv >= 0.38 ? u_cloudShade : u_cloudDeep));',
    '      outRgb = ccol * cAlpha + outRgb * (1.0 - cAlpha);',
    '      outA = cAlpha + outA * (1.0 - cAlpha);',
    '    }',
    '    if (outA <= 0.001) { gl_FragColor = vec4(0.0); return; }',
    '    gl_FragColor = vec4(outRgb, outA);',
    '    return;',
    '  }',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function decodeBlueNoise() {
    var binary = atob(BLUE_NOISE_64_BASE64);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  function parseHex(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function toHex(c) {
    function p(v) {
      var s = Math.max(0, Math.min(255, Math.round(v * 255))).toString(16);
      return s.length < 2 ? '0' + s : s;
    }
    return '#' + p(c[0]) + p(c[1]) + p(c[2]);
  }

  function mix(a, b, t) {
    return a + (b - a) * t;
  }

  // Interpolate the 24h keyframes (wrapping 21:00 -> 00:00) for a local hour.
  function sampleLighting(hour) {
    hour = ((hour % 24) + 24) % 24;
    var i = TIME_KEYS.length - 1;
    for (var k = 0; k < TIME_KEYS.length; k += 1) {
      if (hour >= TIME_KEYS[k].h) {
        i = k;
      }
    }
    var a = TIME_KEYS[i];
    var b = TIME_KEYS[(i + 1) % TIME_KEYS.length];
    var bH = b.h > a.h ? b.h : b.h + 24;
    var t = Math.max(0, Math.min(1, (hour - a.h) / (bH - a.h)));
    var colors = [];
    for (var c = 0; c < 8; c += 1) {
      var ca = parseHex(a.colors[c]);
      var cb = parseHex(b.colors[c]);
      colors.push([mix(ca[0], cb[0], t), mix(ca[1], cb[1], t), mix(ca[2], cb[2], t)]);
    }
    var scrim = [
      Math.round(mix(a.scrim[0], b.scrim[0], t)),
      Math.round(mix(a.scrim[1], b.scrim[1], t)),
      Math.round(mix(a.scrim[2], b.scrim[2], t))
    ];
    var cloud = [];
    for (var k = 0; k < 4; k += 1) {
      var ka = parseHex(a.cloud[k]);
      var kb = parseHex(b.cloud[k]);
      cloud.push([mix(ka[0], kb[0], t), mix(ka[1], kb[1], t), mix(ka[2], kb[2], t)]);
    }
    // Sun / moon azimuth: 06:00 east (+x), 12:00 south (+y), 18:00 west (-x), 00:00 north (-y).
    var ang = (hour - 6) / 24 * Math.PI * 2;
    // Elevation: 0 on the horizon (06:00 / 18:00), 1 overhead (12:00 / 00:00).
    // Low sun / moon throws cloud shadows far across the meadow.
    var sunAlt = Math.abs(Math.sin(ang));
    return {
      colors: colors,
      hex: [toHex(colors[0]), toHex(colors[3]), toHex(colors[6]), toHex(colors[1])],
      scrim: scrim,
      light: [Math.cos(ang), Math.sin(ang) * 0.9],
      pow: mix(a.pow, b.pow, t),
      shadow: mix(a.shadow, b.shadow, t),
      glint: mix(a.glint, b.glint, t),
      sunAlt: sunAlt,
      shadowLen: 0.04 / Math.max(sunAlt, 0.24),
      cloud: cloud
    };
  }

  function localHour() {
    var d = new Date();
    return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  }

  // ---------- pixel cloud generator ----------
  // Ported from the top-down cloud study: a connected skeleton of random-walk
  // lobes (with bridge puffs, sub-puffs and loose outer wisps) is domain-warped
  // and summed as 360-degree metaballs. Soft saturation + fbm multiplicative
  // noise carve thin vapor holes and thick cores. The density grid is smoothed
  // (3x3 gaussian) into a height field whose slope drives sun-facing shading.
  // Grid packing: R = density / CLOUD_DENSITY_MAX, G/B = packed slope.

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function smoothstep01(edge0, edge1, x) {
    var t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function cloudRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function cloudHash2D(ix, iy, seed) {
    var n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) | 0;
    n = Math.imul(n, 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function cloudValueNoise(x, y, seed) {
    var ix = Math.floor(x);
    var iy = Math.floor(y);
    var fx = smoothstep01(0, 1, x - ix);
    var fy = smoothstep01(0, 1, y - iy);
    var v00 = cloudHash2D(ix, iy, seed);
    var v10 = cloudHash2D(ix + 1, iy, seed);
    var v01 = cloudHash2D(ix, iy + 1, seed);
    var v11 = cloudHash2D(ix + 1, iy + 1, seed);
    var nx0 = v00 + (v10 - v00) * fx;
    var nx1 = v01 + (v11 - v01) * fx;
    return nx0 + (nx1 - nx0) * fy;
  }

  function cloudFbm(x, y, seed) {
    seed = seed | 0;
    var n1 = cloudValueNoise(x, y, seed);
    var n2 = cloudValueNoise(x * 2.04 + 11.7, y * 2.04 + 5.3, seed + 17);
    var n3 = cloudValueNoise(x * 4.07 + 3.9, y * 4.07 + 19.1, seed + 43);
    return (n1 * 0.56 + n2 * 0.30 + n3 * 0.14) * 2 - 1;
  }

  function generateCloud(kindIndex, rows, columns, seed) {
    var kind = CLOUD_KINDS[kindIndex];
    var rng = cloudRng(seed);
    var rand = function (min, max) {
      return min + rng() * (max - min);
    };
    var gw = CLOUD_TEX_W;
    var gh = CLOUD_TEX_H;
    var base = Math.min(rows, columns * 1.2);
    var i, j;

    // A) connected skeleton: random-walk lobes + bridge puffs between them
    var lobeCount = Math.max(2, Math.floor(mix(kind.lobes[0], kind.lobes[1], rng())));
    var windAxis = rand(-0.45, 0.45);
    var lobes = [{ x: 0, y: 0, r: rand(9.5, 13.5) }];
    var puffs = [];
    for (i = 1; i < lobeCount; i += 1) {
      var parent = lobes[rng() < (kind.cont || 0.65) ? i - 1 : Math.floor(rng() * lobes.length)];
      var angle = windAxis + (rng() < 0.5 ? 0 : Math.PI) + rand(-1.35, 1.35);
      var r = rand(7.5, 13.0);
      var dist = (parent.r + r) * rand(0.62, 0.94);
      var lobe = {
        x: parent.x + Math.cos(angle) * dist,
        y: parent.y + Math.sin(angle) * dist,
        r: r
      };
      lobes.push(lobe);
      var bridges = dist > (parent.r + r) * 0.72 ? 2 : 1;
      for (j = 1; j <= bridges; j += 1) {
        var t = j / (bridges + 1);
        var br = Math.min(parent.r, r) * rand(0.55, 0.76);
        puffs.push({
          x: parent.x + (lobe.x - parent.x) * t + rand(-1.8, 1.8),
          y: parent.y + (lobe.y - parent.y) * t + rand(-1.8, 1.8),
          rx: br * rand(0.88, 1.18),
          ry: br * rand(0.82, 1.16),
          w: rand(0.42, 0.64)
        });
      }
    }

    // B) 2-3 offset sub-puffs inside every lobe: no clean circular paste-ups
    for (i = 0; i < lobes.length; i += 1) {
      var lb = lobes[i];
      var subCount = Math.floor(rand(2, 3.6));
      for (j = 0; j < subCount; j += 1) {
        var oa = rand(0, Math.PI * 2);
        var od = j === 0 ? rand(0, 1.5) : lb.r * rand(0.26, 0.56);
        puffs.push({
          x: lb.x + Math.cos(oa) * od,
          y: lb.y + Math.sin(oa) * od,
          rx: lb.r * rand(0.68, 1.08),
          ry: lb.r * rand(0.66, 1.06),
          w: j === 0 ? rand(0.88, 1.08) : rand(0.58, 0.85)
        });
      }
    }

    // C) 1-2 loose outer wisps
    var wispCount = Math.floor(rand(0.3, 1.8));
    for (i = 0; i < wispCount; i += 1) {
      var anchor = lobes[Math.floor(rng() * lobes.length)];
      var wa = rand(0, Math.PI * 2);
      var wd = anchor.r * rand(0.96, 1.24);
      var wr = rand(4.2, 6.5);
      puffs.push({
        x: anchor.x + Math.cos(wa) * wd,
        y: anchor.y + Math.sin(wa) * wd,
        rx: wr * rand(0.9, 1.35),
        ry: wr * rand(0.75, 1.12),
        w: rand(0.36, 0.52)
      });
    }

    // D) fit the puff bbox into this cloud's target box (cells), leaving room
    //    inside the 128x64 atlas for the domain warp to push edges around
    var minX = Infinity;
    var maxX = -Infinity;
    var minY = Infinity;
    var maxY = -Infinity;
    for (i = 0; i < puffs.length; i += 1) {
      var pf = puffs[i];
      if (pf.x - pf.rx < minX) minX = pf.x - pf.rx;
      if (pf.x + pf.rx > maxX) maxX = pf.x + pf.rx;
      if (pf.y - pf.ry < minY) minY = pf.y - pf.ry;
      if (pf.y + pf.ry > maxY) maxY = pf.y + pf.ry;
    }
    var rawW = Math.max(1, maxX - minX);
    var rawH = Math.max(1, maxY - minY);
    // Nearly uniform scale (skeleton aspect is kept); only thin clouds get a
    // limited vertical squash, and tall boxes are capped at maxH.
    var targetW = clamp(base * mix(kind.w[0], kind.w[1], rng()), 14, 106);
    var maxH = clamp(base * kind.maxH, 8, 46);
    var fit = targetW / rawW;
    var sx = fit;
    var sy = Math.min(fit * kind.flat, maxH / rawH);
    var spanW = rawW * sx;
    var spanH = rawH * sy;
    var pad = 9;
    var evalW = Math.min(gw, Math.ceil(spanW) + pad * 2);
    var evalH = Math.min(gh, Math.ceil(spanH) + pad * 2);
    var offX = (evalW - spanW) * 0.5;
    var offY = (evalH - spanH) * 0.5;
    for (i = 0; i < puffs.length; i += 1) {
      var q = puffs[i];
      q.x = offX + (q.x - minX) * sx;
      q.y = offY + (q.y - minY) * sy;
      q.rx *= sx;
      q.ry *= sy;
    }

    // E) domain warp + 360-degree metaballs, soft saturation
    var warpAmp = clamp(Math.min(spanW, spanH) * 0.11, 1.2, 4.2);
    var warpFreq = 0.06;
    var nfreq = kind.nfreq;
    var total = evalW * evalH;
    var field = new Float32Array(total);
    var maxSat = 0;
    var x, y, k;
    for (y = 0; y < evalH; y += 1) {
      for (x = 0; x < evalW; x += 1) {
        var px = x + 0.5;
        var py = y + 0.5;
        var wx = px + cloudFbm(px * warpFreq, py * warpFreq, seed + 101) * warpAmp;
        var wy = py + cloudFbm(px * warpFreq + 17.3, py * warpFreq + 9.1, seed + 211) * warpAmp;
        var raw = 0;
        for (k = 0; k < puffs.length; k += 1) {
          var pp = puffs[k];
          var ux = (wx - pp.x) / pp.rx;
          var uy = (wy - pp.y) / pp.ry;
          var d2 = ux * ux + uy * uy;
          if (d2 < 1) {
            var ww = 1 - d2;
            raw += ww * ww * pp.w;
          }
        }
        if (raw > 0) {
          var sat = raw / (1 + raw * 0.34);
          field[y * evalW + x] = sat;
          if (sat > maxSat) {
            maxSat = sat;
          }
        }
      }
    }
    var normFactor = kind.peak / Math.max(0.95, maxSat);

    // fbm multiplicative noise: thin holes + internal thickness variation
    var dens = new Float32Array(total);
    for (y = 0; y < evalH; y += 1) {
      for (x = 0; x < evalW; x += 1) {
        var idx = y * evalW + x;
        var baseD = field[idx] * normFactor;
        if (baseD <= 0) {
          continue;
        }
        var nx = x + 0.5;
        var ny = y + 0.5;
        var nb = cloudFbm(nx * nfreq + 3.1, ny * nfreq + 7.4, seed + 37);
        var dval = baseD * (1 + nb * kind.noise);
        if (dval > 0) {
          dens[idx] = dval > CLOUD_DENSITY_MAX ? CLOUD_DENSITY_MAX : dval;
        }
      }
    }

    // F) 3x3 gaussian height field -> normals
    var smoothH = new Float32Array(total);
    for (y = 0; y < evalH; y += 1) {
      for (x = 0; x < evalW; x += 1) {
        var acc = 0;
        var wSum = 0;
        for (var dy = -1; dy <= 1; dy += 1) {
          var yy = y + dy;
          if (yy < 0 || yy >= evalH) {
            continue;
          }
          for (var dx = -1; dx <= 1; dx += 1) {
            var xx = x + dx;
            if (xx < 0 || xx >= evalW) {
              continue;
            }
            var kk = dx === 0 && dy === 0 ? 4 : (dx === 0 || dy === 0 ? 2 : 1);
            var hh = dens[yy * evalW + xx];
            acc += (hh > 1.5 ? 1.5 : hh) * kk;
            wSum += kk;
          }
        }
        smoothH[y * evalW + x] = acc / wSum;
      }
    }

    // crop to occupied cells (density >= 0.12) and pack the 128x64 atlas
    var occMinX = evalW;
    var occMaxX = -1;
    var occMinY = evalH;
    var occMaxY = -1;
    for (y = 0; y < evalH; y += 1) {
      for (x = 0; x < evalW; x += 1) {
        if (dens[y * evalW + x] < 0.12) {
          continue;
        }
        if (x < occMinX) occMinX = x;
        if (x > occMaxX) occMaxX = x;
        if (y < occMinY) occMinY = y;
        if (y > occMaxY) occMaxY = y;
      }
    }
    if (occMaxX < occMinX) {
      return null;
    }
    var W = occMaxX - occMinX + 1;
    var H = occMaxY - occMinY + 1;
    if (W > gw) {
      W = gw;
    }
    if (H > gh) {
      H = gh;
    }
    var data = new Uint8Array(gw * gh * 4);
    for (y = occMinY; y <= occMaxY; y += 1) {
      for (x = occMinX; x <= occMaxX; x += 1) {
        var id = y * evalW + x;
        var d = dens[id];
        if (d < 0.12) {
          continue;
        }
        var lft = smoothH[y * evalW + Math.max(0, x - 1)];
        var rgt = smoothH[y * evalW + Math.min(evalW - 1, x + 1)];
        var dwn = smoothH[Math.max(0, y - 1) * evalW + x];
        var upp = smoothH[Math.min(evalH - 1, y + 1) * evalW + x];
        var slx = clamp(-(rgt - lft) * CLOUD_SLOPE, -0.92, 0.92);
        var sly = clamp(-(upp - dwn) * CLOUD_SLOPE, -0.92, 0.92);
        var o = ((y - occMinY) * gw + (x - occMinX)) * 4;
        data[o] = Math.round(clamp(d / CLOUD_DENSITY_MAX, 0, 1) * 255);
        data[o + 1] = Math.round((slx * 0.5 + 0.5) * 255);
        data[o + 2] = Math.round((sly * 0.5 + 0.5) * 255);
        data[o + 3] = 255;
      }
    }
    return { W: W, H: H, data: data };
  }

  function compile(gl, type, source) {
    var shader = gl.createShader(type);
    if (!shader) {
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      if (!gl.isContextLost()) {
        console.error('[meadow] shader failed to compile', gl.getShaderInfoLog(shader) || '');
      }
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createRenderer(gl) {
    var vertex = compile(gl, gl.VERTEX_SHADER, VERT);
    var fragment = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vertex || !fragment) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      return null;
    }
    var program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) {
        console.error('[meadow] program failed to link', gl.getProgramInfoLog(program) || '');
      }
      gl.deleteProgram(program);
      return null;
    }

    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(program, 'a_pos');

    // Blue-noise 64x64 (unit 0), same texture data the aurora background uses.
    var noise = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, noise);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 64, 64, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, decodeBlueNoise());

    // Palette 8x1 RGBA (unit 1).
    var palette = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, palette);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    // Cloud grids A-D: 128x64 RGBA each (units 2..5), blank until a cloud spawns.
    var cloudTex = [];
    var cloudBlank = new Uint8Array(CLOUD_TEX_W * CLOUD_TEX_H * 4);
    for (var ct = 0; ct < CLOUD_MAX; ct += 1) {
      var ctex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE2 + ct);
      gl.bindTexture(gl.TEXTURE_2D, ctex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, CLOUD_TEX_W, CLOUD_TEX_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, cloudBlank);
      cloudTex.push(ctex);
    }

    gl.useProgram(program);
    gl.uniform1i(gl.getUniformLocation(program, 'u_noise'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'u_palette'), 1);
    gl.uniform1i(gl.getUniformLocation(program, 'u_cloudTexA'), 2);
    gl.uniform1i(gl.getUniformLocation(program, 'u_cloudTexB'), 3);
    gl.uniform1i(gl.getUniformLocation(program, 'u_cloudTexC'), 4);
    gl.uniform1i(gl.getUniformLocation(program, 'u_cloudTexD'), 5);
    var uRes = gl.getUniformLocation(program, 'u_res');
    var uTime = gl.getUniformLocation(program, 'u_time');
    var uLevels = gl.getUniformLocation(program, 'u_levels');
    var uLight = gl.getUniformLocation(program, 'u_light');
    var uLightPow = gl.getUniformLocation(program, 'u_lightPow');
    var uShadow = gl.getUniformLocation(program, 'u_shadow');
    var uGlint = gl.getUniformLocation(program, 'u_glint');
    var uPtr = gl.getUniformLocation(program, 'u_ptr');
    var uRingA = gl.getUniformLocation(program, 'u_ringA');
    var uRingB = gl.getUniformLocation(program, 'u_ringB');
    var uCardA = gl.getUniformLocation(program, 'u_cardA');
    var uCardB = gl.getUniformLocation(program, 'u_cardB');
    var uCardShape = gl.getUniformLocation(program, 'u_cardShape');
    var uReach = gl.getUniformLocation(program, 'u_reach');
    var uPass = gl.getUniformLocation(program, 'u_pass');
    var uCloudA = gl.getUniformLocation(program, 'u_cloudA');
    var uCloudB = gl.getUniformLocation(program, 'u_cloudB');
    var uCloudC = gl.getUniformLocation(program, 'u_cloudC');
    var uCloudD = gl.getUniformLocation(program, 'u_cloudD');
    var uSunAlt = gl.getUniformLocation(program, 'u_sunAlt');
    var uShadowLen = gl.getUniformLocation(program, 'u_shadowLen');
    var uCloudLit = gl.getUniformLocation(program, 'u_cloudLit');
    var uCloudMid = gl.getUniformLocation(program, 'u_cloudMid');
    var uCloudShade = gl.getUniformLocation(program, 'u_cloudShade');
    var uCloudDeep = gl.getUniformLocation(program, 'u_cloudDeep');

    var white = [1, 1, 1];
    var black = [0, 0, 0];
    var lightState = { light: [0, 1], pow: 1, shadow: 1, glint: 1, sunAlt: 1, shadowLen: 0.04, cloud: [white, white, black, black] };
    var cloudRects = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    var interact = { ptr: [0, 0, 0], ringA: [0, 0, 9, 0], ringB: [0, 0, 9, 0] };
    // Cards start parked far off-screen until mount() measures the real ones.
    var cards = { a: [9, 9, 0, 0], b: [9, 9, 0, 0], radius: 0.02 };
    var reach = [0.055, 0.055];
    var pass = 0;
    var disposed = false;

    return {
      dispose: function () {
        if (disposed) {
          return;
        }
        disposed = true;
        gl.deleteTexture(noise);
        gl.deleteTexture(palette);
        for (var t = 0; t < cloudTex.length; t += 1) {
          gl.deleteTexture(cloudTex[t]);
        }
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
      },
      setLighting: function (state) {
        lightState = state;
        var bytes = new Uint8Array(state.colors.length * 4);
        for (var i = 0; i < state.colors.length; i += 1) {
          bytes[i * 4] = Math.round(state.colors[i][0] * 255);
          bytes[i * 4 + 1] = Math.round(state.colors[i][1] * 255);
          bytes[i * 4 + 2] = Math.round(state.colors[i][2] * 255);
          bytes[i * 4 + 3] = 255;
        }
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, palette);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, state.colors.length, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
        gl.uniform1f(uLevels, state.colors.length);
      },
      setInteraction: function (next) {
        interact = next;
      },
      setPass: function (value) {
        pass = value;
      },
      setCards: function (a, b, radius) {
        cards = { a: a, b: b, radius: radius };
      },
      setReach: function (pressed, over) {
        reach = [pressed, over];
      },
      setCloudData: function (slot, data) {
        if (disposed || slot < 0 || slot >= cloudTex.length || !data) {
          return;
        }
        gl.activeTexture(gl.TEXTURE2 + slot);
        gl.bindTexture(gl.TEXTURE_2D, cloudTex[slot]);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CLOUD_TEX_W, CLOUD_TEX_H, gl.RGBA, gl.UNSIGNED_BYTE, data);
      },
      setCloudRects: function (rects) {
        cloudRects = rects;
      },
      draw: function (columns, rows, time) {
        if (disposed) {
          return;
        }
        gl.viewport(0, 0, columns, rows);
        gl.useProgram(program);
        gl.uniform2f(uRes, columns, rows);
        gl.uniform1f(uTime, time);
        gl.uniform2f(uLight, lightState.light[0], lightState.light[1]);
        gl.uniform1f(uLightPow, lightState.pow);
        gl.uniform1f(uShadow, lightState.shadow);
        gl.uniform1f(uGlint, lightState.glint);
        gl.uniform3f(uPtr, interact.ptr[0], interact.ptr[1], interact.ptr[2]);
        gl.uniform4f(uRingA, interact.ringA[0], interact.ringA[1], interact.ringA[2], interact.ringA[3]);
        gl.uniform4f(uRingB, interact.ringB[0], interact.ringB[1], interact.ringB[2], interact.ringB[3]);
        gl.uniform4f(uCardA, cards.a[0], cards.a[1], cards.a[2], cards.a[3]);
        gl.uniform4f(uCardB, cards.b[0], cards.b[1], cards.b[2], cards.b[3]);
        gl.uniform2f(uCardShape, cards.radius, 0);
        gl.uniform2f(uReach, reach[0], reach[1]);
        gl.uniform1f(uPass, pass);
        gl.uniform4f(uCloudA, cloudRects[0][0], cloudRects[0][1], cloudRects[0][2], cloudRects[0][3]);
        gl.uniform4f(uCloudB, cloudRects[1][0], cloudRects[1][1], cloudRects[1][2], cloudRects[1][3]);
        gl.uniform4f(uCloudC, cloudRects[2][0], cloudRects[2][1], cloudRects[2][2], cloudRects[2][3]);
        gl.uniform4f(uCloudD, cloudRects[3][0], cloudRects[3][1], cloudRects[3][2], cloudRects[3][3]);
        gl.uniform1f(uSunAlt, lightState.sunAlt);
        gl.uniform1f(uShadowLen, lightState.shadowLen);
        var cl = lightState.cloud || [white, white, black, black];
        gl.uniform3f(uCloudLit, cl[0][0], cl[0][1], cl[0][2]);
        gl.uniform3f(uCloudMid, cl[1][0], cl[1][1], cl[1][2]);
        gl.uniform3f(uCloudShade, cl[2][0], cl[2][1], cl[2][2]);
        gl.uniform3f(uCloudDeep, cl[3][0], cl[3][1], cl[3][2]);
        gl.enableVertexAttribArray(aPos);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  function mount(host) {
    if (!host || host.dataset.meadowMounted === '1') {
      return null;
    }
    host.dataset.meadowMounted = '1';

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);

    // Second pass, painted above the cards: only the blades that lean over a card edge.
    var front = document.createElement('canvas');
    front.className = 'meadow-front';
    front.setAttribute('aria-hidden', 'true');
    var sceneEl = host.parentElement || host;
    sceneEl.appendChild(front);

    var gl = null;
    var renderer = null;
    var glFront = null;
    var rendererFront = null;
    var columns = 0;
    var rows = 0;
    var cell = CELL;
    var time = 0;
    var frame = 0;
    var lastTick = 0;
    var lastDraw = -Infinity;
    var interval = 1000 / FPS;
    var visible = document.visibilityState !== 'hidden';
    var onScreen = true;
    var hasFrame = false;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var lastAppliedHour = -Infinity;
    var manualHour = null;
    var disposed = false;

    // Pointer interaction state: smoothed pointer strength, two reusable click rings.
    var interactTarget = { x: 0, y: 0, on: 0 };
    var interactSmoothed = { x: 0, y: 0, on: 0 };
    var rings = [
      { x: 0, y: 0, age: 9, amp: 0 },
      { x: 0, y: 0, age: 9, amp: 0 }
    ];
    var ringNext = 0;
    var nextRing = [0, 0, 9, 0];

    // Degrade to 3px cells once if the average frame gap stays slow.
    var slowFrames = 0;
    var degraded = false;
    var lastFrameAt = 0;
    var drawCount = 0;

    // Pixel clouds: 3-4 drift across the screen at all times. Each active cloud
    // owns one grid texture slot; when one leaves on the right a fresh one
    // enters from the left after a short beat, so they stay spread out.
    var cloudSlots = [null, null, null, null];
    var cloudPending = [];
    var cloudTarget = 0;
    var cloudSeeded = false;
    var cloudPinned = false;
    var cloudLastKind = -1;
    var cloudStatic = false;
    var cloudSimCols = 0;
    var cloudSimRows = 0;
    var cloudSeed = 0x2f6e2b1;

    function uploadCloud(slot) {
      var c = cloudSlots[slot];
      if (!c) {
        return;
      }
      if (renderer) {
        renderer.setCloudData(slot, c.data);
      }
      if (rendererFront) {
        rendererFront.setCloudData(slot, c.data);
      }
    }

    function uploadAllClouds() {
      for (var i = 0; i < CLOUD_MAX; i += 1) {
        uploadCloud(i);
      }
    }

    function pickCloudKind(avoid) {
      for (var attempt = 0; attempt < 4; attempt += 1) {
        var r = Math.random();
        var k = r < CLOUD_KINDS[0].weight ? 0 : (r < CLOUD_KINDS[0].weight + CLOUD_KINDS[1].weight ? 1 : 2);
        if (k !== avoid) {
          return k;
        }
      }
      return (avoid + 1) % 3;
    }

    function pickCloudY(h) {
      // Anywhere from just above the bottom edge to just below the top, with
      // 65% of spawns falling in the upper half of the screen.
      var fy = Math.random() < 0.65 ? 0.5 + Math.random() * 0.5 : Math.random() * 0.5;
      var lo = h * 0.5 + 1;
      var hi = Math.max(lo, rows - h * 0.5 - 1);
      return lo + fy * (hi - lo);
    }

    function spawnCloud(kind, startVisible, seed, xAt, yAt) {
      var slot = -1;
      for (var i = 0; i < CLOUD_MAX; i += 1) {
        if (!cloudSlots[i]) {
          slot = i;
          break;
        }
      }
      if (slot < 0 || !rows) {
        return false;
      }
      cloudSeed = (Math.imul(cloudSeed, 1664525) + 1013904223 + Math.floor(Math.random() * 0xffff)) | 0;
      var grid = generateCloud(kind, rows, columns, (seed === undefined ? cloudSeed : seed) & 0x7fffffff);
      if (!grid) {
        return false;
      }
      var def = CLOUD_KINDS[kind];
      var baseY = yAt === undefined ? pickCloudY(grid.H) : yAt;
      var c = {
        kind: kind,
        W: grid.W,
        H: grid.H,
        data: grid.data,
        x: xAt === undefined ? (startVisible ? grid.W * 0.62 : -grid.W * 0.5 - 2) : xAt,
        baseY: baseY,
        y: baseY,
        vx: rows * mix(def.speed[0], def.speed[1], Math.random()),
        vy: rows * (0.0025 + Math.random() * 0.004), // always drifts upward
        bobAmp: rows * (0.0015 + Math.random() * 0.0025),
        bobFreq: 0.5 + Math.random() * 0.5,
        bobPhase: Math.random() * Math.PI * 2,
        age: 0
      };
      cloudLastKind = kind;
      cloudSlots[slot] = c;
      uploadCloud(slot);
      return true;
    }

    function seedClouds() {
      // Spread the initial population across the width so they never arrive as
      // a clump; afterwards each one is replaced when it leaves on the right.
      if (!rows || !columns) {
        return;
      }
      cloudSeeded = true;
      cloudTarget = Math.random() < 0.5 ? 3 : 4;
      for (var i = 0; i < cloudTarget; i += 1) {
        var kind = pickCloudKind(cloudLastKind);
        var fx = cloudTarget === 4 ? (0.10 + i * 0.265) : (0.14 + i * 0.36);
        fx = clamp(fx + (Math.random() - 0.5) * 0.07, 0.06, 0.94);
        spawnCloud(kind, false, undefined, columns * fx);
      }
    }

    function stepClouds(dt) {
      if (reduced) {
        return;
      }
      if (!cloudPinned && !cloudSeeded) {
        seedClouds();
      }
      for (var i = 0; i < CLOUD_MAX; i += 1) {
        var c = cloudSlots[i];
        if (!c) {
          continue;
        }
        c.age += dt;
        c.x += c.vx * dt;
        c.baseY += c.vy * dt;
        c.y = c.baseY + Math.sin(c.age * c.bobFreq + c.bobPhase) * c.bobAmp;
        if (c.x - c.W * 0.5 > columns + 2 || c.y - c.H * 0.5 > rows + 2) {
          cloudSlots[i] = null;
          if (!cloudPinned) {
            cloudPending.push({ kind: pickCloudKind(cloudLastKind), timer: 0.3 + Math.random() * 1.2 });
          }
        }
      }
      if (cloudPinned) {
        return;
      }
      for (var p = 0; p < cloudPending.length; p += 1) {
        cloudPending[p].timer -= dt;
        if (cloudPending[p].timer <= 0) {
          if (spawnCloud(cloudPending[p].kind, false)) {
            cloudPending.splice(p, 1);
            p -= 1;
          } else {
            cloudPending[p].timer = 0.4;
          }
        }
      }
      var live = 0;
      for (var q = 0; q < CLOUD_MAX; q += 1) {
        if (cloudSlots[q]) {
          live += 1;
        }
      }
      if (live + cloudPending.length < cloudTarget) {
        cloudPending.push({ kind: pickCloudKind(cloudLastKind), timer: 0.3 + Math.random() * 0.9 });
      }
    }

    function syncCloudRects() {
      var rects = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
      for (var i = 0; i < CLOUD_MAX; i += 1) {
        var c = cloudSlots[i];
        if (c) {
          rects[i] = [Math.round(c.x - c.W * 0.5), Math.round(c.y - c.H * 0.5), c.W, c.H];
        }
      }
      if (renderer) {
        renderer.setCloudRects(rects);
      }
      if (rendererFront) {
        rendererFront.setCloudRects(rects);
      }
    }

    function rescaleClouds(nextCols, nextRows) {
      if (cloudSimCols > 0 && cloudSimRows > 0 && (cloudSimCols !== nextCols || cloudSimRows !== nextRows)) {
        var kx = nextCols / cloudSimCols;
        var ky = nextRows / cloudSimRows;
        for (var i = 0; i < CLOUD_MAX; i += 1) {
          var c = cloudSlots[i];
          if (!c) {
            continue;
          }
          c.x *= kx;
          c.baseY *= ky;
          c.y = c.baseY + Math.sin(c.age * c.bobFreq + c.bobPhase) * c.bobAmp;
          c.vx *= ky;
          c.vy *= ky;
          c.bobAmp *= ky;
        }
      }
      cloudSimCols = nextCols;
      cloudSimRows = nextRows;
    }

    function setupStaticClouds() {
      // prefers-reduced-motion: a deterministic thin + thick pair, no drift.
      cloudStatic = true;
      cloudPinned = false;
      for (var s = 0; s < CLOUD_MAX; s += 1) {
        cloudSlots[s] = null;
      }
      if (!rows || !columns) {
        return;
      }
      // Landscape has free margins beside the cards; portrait (stacked cards)
      // puts the pair in the open band above them instead.
      var wide = columns > rows * 1.15;
      var plan = wide
        ? [
            { kind: 0, seed: 0x51ed270b, fx: 0.105, fy: 0.60 },
            { kind: 2, seed: 0x9c0ffee1, fx: 0.895, fy: 0.64 }
          ]
        : [
            { kind: 0, seed: 0x51ed270b, fx: 0.24, fy: 0.88 },
            { kind: 2, seed: 0x9c0ffee1, fx: 0.74, fy: 0.80 }
          ];
      for (var i = 0; i < plan.length; i += 1) {
        var p = plan[i];
        var grid = generateCloud(p.kind, rows, columns, p.seed);
        if (!grid) {
          cloudSlots[i] = null;
          continue;
        }
        cloudSlots[i] = {
          kind: p.kind,
          W: grid.W,
          H: grid.H,
          data: grid.data,
          x: columns * p.fx,
          baseY: rows * p.fy,
          y: rows * p.fy,
          vx: 0,
          vy: 0,
          bobAmp: 0,
          bobFreq: 0,
          bobPhase: 0,
          age: 0
        };
        uploadCloud(i);
      }
    }

    function clearClouds() {
      for (var i = 0; i < CLOUD_MAX; i += 1) {
        cloudSlots[i] = null;
      }
      cloudPending.length = 0;
      cloudSeeded = false;
      cloudPinned = false;
      cloudStatic = false;
    }

    function currentHour() {
      return manualHour === null ? localHour() : manualHour;
    }

    function markReady(ready) {
      hasFrame = ready;
      canvas.classList.toggle('is-ready', ready);
      front.classList.toggle('is-ready', ready);
    }

    function applyLighting(hour, force) {
      if (!force && Math.abs(hour - lastAppliedHour) <= LIGHT_REFRESH_HOURS) {
        return false;
      }
      var state = sampleLighting(hour);
      lastAppliedHour = hour;
      if (renderer) {
        renderer.setLighting(state);
      }
      if (rendererFront) {
        rendererFront.setLighting(state);
      }
      var scene = host.parentElement || host;
      scene.style.setProperty('--meadow-scrim', state.scrim.join(','));
      scene.style.setProperty('--meadow-0', state.hex[0]);
      scene.style.setProperty('--meadow-1', state.hex[1]);
      scene.style.setProperty('--meadow-2', state.hex[2]);
      scene.style.setProperty('--meadow-3', state.hex[3]);
      var theme = document.querySelector('meta[name="theme-color"]');
      if (theme) {
        theme.setAttribute('content', state.hex[0]);
      }
      return true;
    }

    // Cards are laid out by CSS, so measure them instead of hard-coding geometry.
    function collectCards() {
      var nodes = document.querySelectorAll('.holo-card');
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        return;
      }
      var aspect = rect.width / rect.height;
      var found = [];
      var radius = 0.02;
      for (var i = 0; i < nodes.length && found.length < 2; i += 1) {
        var r = nodes[i].getBoundingClientRect();
        if (!r.width || !r.height) {
          continue;
        }
        found.push([
          (r.left + r.width / 2 - rect.left) / rect.height - 0.5 * aspect,
          0.5 - (r.top + r.height / 2 - rect.top) / rect.height,
          (r.width / 2) / rect.height,
          (r.height / 2) / rect.height
        ]);
        var face = nodes[i].querySelector('.holo-card__face');
        var px = Number.parseFloat(face ? getComputedStyle(face).borderTopLeftRadius : '') || 14;
        radius = px / rect.height;
      }
      var off = [9, 9, 0, 0];
      var a = found[0] || off;
      var b = found[1] || off;
      if (renderer) {
        renderer.setCards(a, b, radius);
      }
      if (rendererFront) {
        rendererFront.setCards(a, b, radius);
      }
    }

    function draw() {
      if (!renderer || columns === 0 || rows === 0) {
        return;
      }
      syncCloudRects();
      renderer.draw(columns, rows, time);
      if (rendererFront) {
        rendererFront.draw(columns, rows, time);
      }
      if (!hasFrame) {
        markReady(true);
      }
    }

    function resize() {
      if (!renderer) {
        return;
      }
      var dpr = window.devicePixelRatio || 1;
      // Whole device pixels per pixel cell, like the dither-cell approach.
      var deviceCell = Math.max(1, Math.round(cell * dpr));
      var snapped = deviceCell / dpr;
      var style = getComputedStyle(host);
      var width = Number.parseFloat(style.width) || host.offsetWidth;
      var height = Number.parseFloat(style.height) || host.offsetHeight;
      columns = Math.max(1, Math.ceil(width / snapped));
      rows = Math.max(1, Math.ceil(height / snapped));
      rescaleClouds(columns, rows);
      canvas.width = columns;
      canvas.height = rows;
      canvas.style.width = columns * snapped + 'px';
      canvas.style.height = rows * snapped + 'px';
      front.width = columns;
      front.height = rows;
      front.style.width = columns * snapped + 'px';
      front.style.height = rows * snapped + 'px';
      collectCards();
      draw();
    }

    function build() {
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
      if (rendererFront) {
        rendererFront.dispose();
        rendererFront = null;
      }
      renderer = createRenderer(gl);
      if (glFront) {
        rendererFront = createRenderer(glFront);
        if (rendererFront) {
          rendererFront.setPass(1);
        }
      }
      if (renderer) {
        applyLighting(currentHour(), true);
      }
      // context loss / rebuild loses textures: re-upload active cloud grids
      uploadAllClouds();
    }

    function stop() {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    function toMeadowSpace(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        return [0, 0];
      }
      return [
        ((clientX - rect.left) / rect.height - 0.5 * (rect.width / rect.height)),
        (0.5 - (clientY - rect.top) / rect.height)
      ];
    }

    function stepInteraction(dt) {
      if (!renderer || !renderer.setInteraction) {
        return;
      }
      var k = Math.min(1, dt * 9);
      interactSmoothed.x += (interactTarget.x - interactSmoothed.x) * k;
      interactSmoothed.y += (interactTarget.y - interactSmoothed.y) * k;
      interactSmoothed.on += (interactTarget.on - interactSmoothed.on) * Math.min(1, dt * 6);
      for (var i = 0; i < rings.length; i += 1) {
        if (rings[i].amp > 0) {
          rings[i].age += dt;
          if (rings[i].age > 4) {
            rings[i].amp = 0;
          }
        }
      }
      renderer.setInteraction({
        ptr: [interactSmoothed.x, interactSmoothed.y, interactSmoothed.on],
        ringA: [rings[0].x, rings[0].y, rings[0].age, rings[0].amp],
        ringB: [rings[1].x, rings[1].y, rings[1].age, rings[1].amp]
      });
      if (rendererFront) {
        rendererFront.setInteraction({
          ptr: [interactSmoothed.x, interactSmoothed.y, interactSmoothed.on],
          ringA: [rings[0].x, rings[0].y, rings[0].age, rings[0].amp],
          ringB: [rings[1].x, rings[1].y, rings[1].age, rings[1].amp]
        });
      }
    }

    function onPointerMove(event) {
      if (reduced) {
        return;
      }
      if (event.pointerType === 'touch' && !event.buttons) {
        return;
      }
      var pt = toMeadowSpace(event.clientX, event.clientY);
      interactTarget.x = pt[0];
      interactTarget.y = pt[1];
      interactTarget.on = 1;
    }

    function onPointerLeave(event) {
      if (event && event.pointerType === 'touch') {
        return;
      }
      interactTarget.on = 0;
    }

    function onPointerDown(event) {
      if (reduced) {
        return;
      }
      var pt = toMeadowSpace(event.clientX, event.clientY);
      var ring = rings[ringNext];
      ring.x = pt[0];
      ring.y = pt[1];
      ring.age = 0;
      ring.amp = 1;
      ringNext = (ringNext + 1) % rings.length;
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (!lastTick) {
        lastTick = now;
      }
      var delta = Math.min((now - lastTick) / 1000, 0.1);
      lastTick = now;
      time += delta;
      if (now - lastDraw >= interval - 2) {
        lastDraw = now;
        var changed = applyLighting(currentHour(), false);
        stepInteraction(delta);
        stepClouds(delta);
        // cards mount after the meadow and resize with CSS; re-measure now and then
        drawCount += 1;
        if (drawCount % 20 === 0) {
          collectCards();
        }
        draw();
        if (!reduced && !degraded) {
          if (lastFrameAt) {
            if (now - lastFrameAt > 45) {
              slowFrames += 1;
            } else {
              slowFrames = Math.max(0, slowFrames - 1);
            }
            if (slowFrames > 45) {
              degraded = true;
              cell = CELL_DEGRADED;
              resize();
            }
          }
          lastFrameAt = now;
        }
      }
    }

    function start() {
      if (reduced || !visible || !onScreen || frame || !renderer) {
        return;
      }
      lastTick = performance.now();
      lastDraw = -Infinity;
      lastFrameAt = 0;
      frame = requestAnimationFrame(tick);
    }

    function syncLoop() {
      if (reduced) {
        stop();
        time = 3.4;
        applyLighting(currentHour(), true);
        collectCards();
        if (!cloudStatic) {
          setupStaticClouds();
        }
        draw();
        return;
      }
      if (cloudStatic) {
        clearClouds();
        cloudLastKind = -1;
      }
      if (visible && onScreen) {
        start();
      } else {
        stop();
      }
    }

    function onVisibilityChange() {
      visible = document.visibilityState !== 'hidden';
      if (visible) {
        // Refresh lighting immediately when coming back to the tab.
        applyLighting(currentHour(), true);
      }
      syncLoop();
    }

    function onMotionChange(event) {
      reduced = event.matches;
      syncLoop();
    }

    function onContextLost(event) {
      event.preventDefault();
      stop();
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
      if (rendererFront) {
        rendererFront.dispose();
        rendererFront = null;
      }
      markReady(false);
    }

    function onFrontContextLost(event) {
      event.preventDefault();
      if (rendererFront) {
        rendererFront.dispose();
        rendererFront = null;
      }
    }

    function onFrontContextRestored() {
      if (!glFront || disposed) {
        return;
      }
      rendererFront = createRenderer(glFront);
      if (rendererFront) {
        rendererFront.setPass(1);
        applyLighting(currentHour(), true);
        collectCards();
        for (var i = 0; i < CLOUD_MAX; i += 1) {
          if (cloudSlots[i]) {
            rendererFront.setCloudData(i, cloudSlots[i].data);
          }
        }
      }
    }

    function onContextRestored() {
      if (!gl || disposed) {
        return;
      }
      build();
      resize();
      syncLoop();
    }

    var resizeTimer = 0;
    function scheduleResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    }

    var opts = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    };
    try {
      gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    } catch (error) {
      gl = null;
    }

    var frontOpts = {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power'
    };
    try {
      glFront = front.getContext('webgl', frontOpts) || front.getContext('experimental-webgl', frontOpts);
    } catch (error) {
      glFront = null;
    }
    if (!glFront) {
      front.remove();
    }

    if (!gl) {
      // Leave the CSS gradient fallback in place; still update its colours by time.
      applyLighting(currentHour(), true);
      return null;
    }

    build();
    if (!renderer) {
      applyLighting(currentHour(), true);
      return null;
    }
    resize();

    var resizeObserver = new ResizeObserver(scheduleResize);
    resizeObserver.observe(host);

    var intersectionObserver = new IntersectionObserver(
      function (entries) {
        var entry = entries[0];
        onScreen = entry ? entry.isIntersecting : true;
        syncLoop();
      },
      { rootMargin: '120px' }
    );
    intersectionObserver.observe(host);

    document.addEventListener('visibilitychange', onVisibilityChange);
    var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', onMotionChange);
    } else if (motionQuery.addListener) {
      motionQuery.addListener(onMotionChange);
    }
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    if (glFront) {
      front.addEventListener('webglcontextlost', onFrontContextLost);
      front.addEventListener('webglcontextrestored', onFrontContextRestored);
    }
    if (!reduced) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);
    }

    syncLoop();

    function destroy() {
      if (disposed) {
        return;
      }
      disposed = true;
      stop();
      clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', onMotionChange);
      } else if (motionQuery.removeListener) {
        motionQuery.removeListener(onMotionChange);
      }
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      if (glFront) {
        front.removeEventListener('webglcontextlost', onFrontContextLost);
        front.removeEventListener('webglcontextrestored', onFrontContextRestored);
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerleave', onPointerLeave);
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
      if (rendererFront) {
        rendererFront.dispose();
        rendererFront = null;
      }
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) {
        lose.loseContext();
      }
      if (glFront) {
        var loseFront = glFront.getExtension('WEBGL_lose_context');
        if (loseFront) {
          loseFront.loseContext();
        }
      }
      canvas.remove();
      front.remove();
      delete host.dataset.meadowMounted;
    }

    return {
      destroy: destroy,
      // Manual hour (0-24) for testing / previews; pass null to follow the local clock.
      setHour: function (hour) {
        manualHour = hour === null || hour === undefined ? null : ((hour % 24) + 24) % 24;
        lastAppliedHour = -Infinity;
        applyLighting(currentHour(), true);
        draw();
      },
      // Previews/testing: pin up to four clouds at canvas fractions (fx, fy from
      // the bottom-left). Pass null to clear them and resume drifting waves.
      placeClouds: function (specs) {
        if (!renderer || !rows) {
          return false;
        }
        if (!specs) {
          if (reduced) {
            setupStaticClouds();
          } else {
            clearClouds();
          }
          draw();
          return true;
        }
        clearClouds();
        cloudPinned = true;
        for (var j = 0; j < specs.length && j < CLOUD_MAX; j += 1) {
          var sp = specs[j];
          var seed = sp.seed === undefined ? Math.floor(Math.random() * 0x7fffffff) : sp.seed;
          var grid = generateCloud(sp.kind, rows, columns, seed);
          if (!grid) {
            continue;
          }
          cloudSlots[j] = {
            kind: sp.kind,
            W: grid.W,
            H: grid.H,
            data: grid.data,
            x: columns * sp.fx,
            baseY: rows * sp.fy,
            y: rows * sp.fy,
            vx: rows * (sp.vx === undefined ? 0.03 : sp.vx),
            vy: 0,
            bobAmp: rows * 0.002,
            bobFreq: 0.6,
            bobPhase: 0,
            age: 0
          };
          uploadCloud(j);
        }
        draw();
        return true;
      },
      // Force a fresh spread of 3-4 clouds now (previews / testing).
      spawnWave: function () {
        if (reduced || !renderer) {
          return false;
        }
        clearClouds();
        seedClouds();
        draw();
        return true;
      },
      getState: function () {
        var clouds = [];
        for (var i = 0; i < CLOUD_MAX; i += 1) {
          var c = cloudSlots[i];
          clouds.push(c ? { kind: c.kind, x: Math.round(c.x), y: Math.round(c.y), W: c.W, H: c.H, vx: Math.round(c.vx * 100) / 100 } : null);
        }
        return {
          hour: currentHour(),
          manual: manualHour !== null,
          columns: columns,
          rows: rows,
          cell: cell,
          degraded: degraded,
          reduced: reduced,
          staticClouds: cloudStatic,
          target: cloudTarget,
          clouds: clouds
        };
      }
    };
  }

  function init() {
    var hosts = document.querySelectorAll('[data-meadow]');
    for (var i = 0; i < hosts.length; i += 1) {
      var controller = mount(hosts[i]);
      if (controller && i === 0) {
        window.__meadow = controller;
      }
    }
  }

  window.MeadowBackground = { mount: mount };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
