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
    { h: 0.0,  colors: ['#060f1c', '#081826', '#0b2230', '#0e3034', '#134036', '#1e543a', '#3a7045', '#a9c7ba'], pow: 0.42, shadow: 0.55, glint: 0.85, scrim: [4, 10, 22] },
    { h: 5.0,  colors: ['#091522', '#0c202b', '#122b32', '#183a36', '#224c38', '#33623c', '#5d7d4c', '#c8c79a'], pow: 0.50, shadow: 0.70, glint: 0.90, scrim: [6, 14, 24] },
    { h: 6.5,  colors: ['#101a24', '#16242c', '#22322f', '#30422f', '#465430', '#6a6a38', '#a78c4a', '#f2d38f'], pow: 0.72, shadow: 0.95, glint: 1.00, scrim: [18, 14, 20] },
    { h: 9.0,  colors: ['#13251a', '#1a361e', '#244c20', '#306324', '#42802a', '#5f9c32', '#98c14a', '#f0e88e'], pow: 0.95, shadow: 1.00, glint: 1.00, scrim: [8, 22, 16] },
    { h: 13.0, colors: ['#102417', '#183a1c', '#235220', '#306b25', '#44842a', '#5f9d30', '#93be40', '#e2e884'], pow: 1.00, shadow: 1.00, glint: 1.00, scrim: [8, 24, 14] },
    { h: 16.0, colors: ['#162414', '#203417', '#2c451a', '#3d561d', '#566a22', '#7a8530', '#b2a445', '#f4df86'], pow: 0.95, shadow: 1.00, glint: 1.00, scrim: [16, 22, 14] },
    { h: 18.0, colors: ['#22180f', '#352416', '#4d3418', '#6b4a1c', '#8d6524', '#b38432', '#d6ab4c', '#fae49a'], pow: 0.84, shadow: 1.00, glint: 1.00, scrim: [26, 16, 16] },
    { h: 19.75, colors: ['#0a1a2c', '#0e2733', '#123836', '#194e36', '#256a36', '#438b3f', '#8fb34d', '#eadb8b'], pow: 0.58, shadow: 0.80, glint: 0.95, scrim: [5, 14, 38] },
    { h: 21.0, colors: ['#081424', '#0a1e2c', '#0e2a33', '#123836', '#1a4838', '#2a5f3e', '#447a4d', '#b9cfbc'], pow: 0.46, shadow: 0.60, glint: 0.90, scrim: [4, 10, 26] }
  ];

  var FPS = 30;
  var CELL = 2;
  var CELL_DEGRADED = 3;
  var LIGHT_REFRESH_HOURS = 0.02;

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
    'uniform float u_pass;',     // 0 = ground under the cards, 1 = blades drawn over the card edges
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
    'void main() {',
    '  vec2 frag = gl_FragCoord.xy;',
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
    '    // only blades that lean over a card edge are drawn here; everything else stays clear',
    '    if (dCard > 0.0) { gl_FragColor = vec4(0.0); return; }',
    '    float into = max(0.0, -dot(cardN, d1));',
    '    float reach = u_reach.y * (0.30 + 0.70 * into) * (0.38 + 0.62 * windRaw);',
    '    vec2 sc2 = (p - leanOff * 2.6) * u_res.y;',
    '    float bladeA = gnoise(vec2(dot(sc2, perp) * 0.30, dot(sc2, d1) * 0.05) + vec2(1.7, 4.2));',
    '    float bladeB = gnoise(sc2 * 0.06 + vec2(3.1, 5.7));',
    '    float blade = bladeA * 0.62 + bladeB * 0.38;',
    '    float limit = reach * smoothstep(0.42, 0.66, blade);',
    '    float cover = step(-dCard + (bn - 0.5) * 0.010, limit);',
    '    gl_FragColor = vec4(col * cover, cover);',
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
    // Sun / moon azimuth: 06:00 east (+x), 12:00 south (+y), 18:00 west (-x), 00:00 north (-y).
    var ang = (hour - 6) / 24 * Math.PI * 2;
    return {
      colors: colors,
      hex: [toHex(colors[0]), toHex(colors[3]), toHex(colors[6]), toHex(colors[1])],
      scrim: scrim,
      light: [Math.cos(ang), Math.sin(ang) * 0.9],
      pow: mix(a.pow, b.pow, t),
      shadow: mix(a.shadow, b.shadow, t),
      glint: mix(a.glint, b.glint, t)
    };
  }

  function localHour() {
    var d = new Date();
    return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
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

    gl.useProgram(program);
    gl.uniform1i(gl.getUniformLocation(program, 'u_noise'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'u_palette'), 1);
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

    var lightState = { light: [0, 1], pow: 1, shadow: 1, glint: 1 };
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
        draw();
        return;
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
      getState: function () {
        return {
          hour: currentHour(),
          manual: manualHour !== null,
          columns: columns,
          rows: rows,
          cell: cell,
          degraded: degraded,
          reduced: reduced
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
