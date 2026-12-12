/* Holo Card — ported from Vue Bits (https://vue-bits.dev/components/holo-card)
   Copyright (c) 2025 David Haz — MIT + Commons Clause v1.0.
   Vanilla port of the foil shader + tilt engine, plus the card face painter and
   a 1-bit dither subject with a cursor burn (Dither Veil behaviour). */
;(function () {
  'use strict'

  var VERTEX = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`

  var FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D uArt;
uniform sampler2D uMask;
uniform vec2 uSize;
uniform float uAspect;
uniform vec2 uTilt;
uniform vec2 uLight;
uniform float uDistance;
uniform int uPreset;
uniform float uIntensity;
uniform float uScale;
uniform float uEdge;
uniform float uFrame;
uniform float uRadius;
uniform float uGlare;
uniform vec3 uFoil;
uniform float uReady;

out vec4 outColor;

const float TAU = 6.28318530718;

struct Foil {
  float mask;
  float angle;
  float jitter;
  vec2 facet;
};

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

vec2 hash2(vec2 p) {
  return vec2(hash(p), hash(p + 17.31));
}

vec3 hue(float t) {
  t = abs(fract(t * 0.5) * 2.0 - 1.0);
  vec3 c = mix(vec3(0.1, 0.25, 1.0), vec3(0.0, 0.85, 1.0), smoothstep(0.0, 0.25, t));
  c = mix(c, vec3(0.25, 1.0, 0.2), smoothstep(0.25, 0.45, t));
  c = mix(c, vec3(1.0, 0.92, 0.05), smoothstep(0.45, 0.65, t));
  c = mix(c, vec3(1.0, 0.45, 0.05), smoothstep(0.65, 0.85, t));
  return mix(c, vec3(0.95, 0.12, 0.3), smoothstep(0.85, 1.0, t));
}

Foil bursts(vec2 p) {
  vec2 q = mat2(0.7071068, 0.7071068, -0.7071068, 0.7071068) * (p - vec2(0.5, 0.5 * uAspect)) / (0.283 / uScale);
  vec2 d = fract(q) - 0.5;
  float u = length(d) / 0.49;
  float angle = atan(d.y, d.x);
  if (u < 0.12) {
    float ring = min(floor(u / 0.045 + 0.5), 2.0);
    float count = max(1.0, ring * 6.0);
    float spot = (floor(angle / TAU * count) + 0.5) / count * TAU;
    vec2 dot = vec2(cos(spot), sin(spot)) * ring * 0.045;
    float m = smoothstep(0.024, 0.012, length(d / 0.49 - dot));
    return Foil(m, angle, 0.5, vec2(0.0));
  }
  bool inner = u < 0.66;
  float slot = angle / TAU * (inner ? 56.0 : 72.0);
  bool shifted = mod(floor(slot), 2.0) > 0.5;
  vec2 band = inner ? (shifted ? vec2(0.45, 0.61) : vec2(0.33, 0.49)) : (shifted ? vec2(0.84, 0.99) : vec2(0.7, 0.85));
  float across = abs(u - (band.x + band.y) * 0.5) / ((band.y - band.x) * 0.5);
  float along = abs(fract(slot) - 0.5) * 2.0;
  float width = inner ? 0.72 : 0.6;
  float m = smoothstep(1.0, 0.78, across) * smoothstep(width, width - 0.2, along);
  return Foil(m, angle, 0.5, vec2(0.0));
}

Foil stars(vec2 p) {
  Foil best = Foil(0.0, 0.0, 0.0, vec2(0.0));
  vec2 g = p / (0.08 / uScale);
  vec2 base = floor(g);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 id = base + vec2(float(i), float(j));
      float pick = hash(id + 1.3);
      vec2 d = g - (id + 0.5 + (hash2(id) - 0.5) * 0.55);
      float m = smoothstep(0.07, 0.035, length(d));
      if (pick < 0.62) {
        float size = mix(0.16, 0.5, pow(hash(id + 9.0), 1.8));
        float sector = TAU / (pick < 0.3 ? 4.0 : 5.0);
        float k = abs(fract((atan(d.y, d.x) + hash(id + 4.0) * TAU) / sector) - 0.5) * 2.0;
        float edge = size * mix(1.0, 0.36, pow(k, 0.6));
        m = smoothstep(edge, edge * 0.8, length(d));
      }
      if (m > best.mask) best = Foil(m, hash(id + 6.0) * TAU, hash(id + 8.0), (hash2(id + 2.0) - 0.5) * 0.6);
    }
  }
  return best;
}

Foil shards(vec2 p) {
  vec2 g = p * 19.0 * uScale;
  vec2 base = floor(g);
  float best = 9.0;
  float second = 9.0;
  vec2 id = base;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 cell = base + vec2(float(i), float(j));
      float d = length(cell + 0.08 + hash2(cell) * 0.84 - g);
      if (d < best) {
        second = best;
        best = d;
        id = cell;
      } else if (d < second) {
        second = d;
      }
    }
  }
  float crack = smoothstep(0.015, 0.07, second - best);
  float shine = 0.25 + 0.75 * pow(hash(id + 7.7), 2.0);
  return Foil((0.2 + 0.8 * crack) * shine, hash(id + 3.17) * TAU, hash(id + 11.73), (hash2(id + 5.0) - 0.5) * 0.5);
}

Foil cosmos(vec2 p) {
  Foil best = Foil(0.0, 0.0, 0.0, vec2(0.0));
  vec2 g = p / (0.16 / uScale);
  vec2 base = floor(g);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 id = base + vec2(float(i), float(j));
      vec2 d = g - (id + 0.5 + (hash2(id) - 0.5) * 0.7);
      float size = mix(0.16, 0.52, hash(id + 2.0));
      float r = length(d);
      float m = max(smoothstep(0.05, 0.0, abs(r - size)), smoothstep(size, size - 0.04, r) * 0.22);
      if (m > best.mask) best = Foil(m, hash(id + 6.0) * TAU + atan(d.y, d.x) * 0.5, hash(id + 1.0), (hash2(id + 4.0) - 0.5) * 0.5);
    }
  }
  vec2 fine = p / (0.035 / uScale);
  vec2 cell = floor(fine);
  float dots = smoothstep(0.2, 0.1, length(fine - cell - 0.5 - (hash2(cell + 9.0) - 0.5) * 0.6)) * step(0.55, hash(cell + 2.0));
  if (dots > best.mask) best = Foil(dots, hash(cell) * TAU, hash(cell + 3.0), (hash2(cell + 7.0) - 0.5) * 0.6);
  return best;
}

Foil rainbow(vec2 p) {
  return Foil(0.86 + 0.14 * hash(floor(p * 700.0 * uScale)), 0.2, 0.5, vec2(0.0));
}

Foil swirl(vec2 p) {
  vec2 d = p - vec2(0.5, 0.42 * uAspect);
  float angle = atan(d.y, d.x);
  float rays = 0.55 + 0.45 * smoothstep(0.3, 0.7, abs(fract(angle / TAU * 60.0 * uScale) - 0.5) * 2.0);
  return Foil(rays, angle, length(d), vec2(0.0));
}

Foil glitter(vec2 p) {
  vec2 g = p * 72.0 * uScale;
  vec2 cell = floor(g);
  float size = mix(0.18, 0.4, hash(cell + 3.0));
  float m = smoothstep(size, size * 0.55, length(fract(g) - 0.5 - (hash2(cell) - 0.5) * 0.5)) * step(0.25, hash(cell + 5.0));
  return Foil(m, hash(cell + 7.0) * TAU, hash(cell + 9.0), (hash2(cell + 11.0) - 0.5) * 0.9);
}

Foil gold(vec2 p) {
  Foil flake = glitter(p * 0.8);
  if (flake.mask > 0.5) return flake;
  float etch = 0.55 + 0.45 * smoothstep(0.2, 0.8, abs(fract((p.x * 0.6 + p.y) * 140.0 * uScale) - 0.5) * 2.0);
  return Foil(etch, 0.9, 0.4, vec2(0.0));
}

vec3 sparkles(vec2 p, vec3 halfway, vec2 sweep, float awake) {
  vec2 g = p * 62.0;
  vec2 cell = floor(g);
  vec2 d = fract(g) - 0.5 - (hash2(cell) - 0.5) * 0.36;
  float spin = hash(cell + 3.0) * TAU;
  d = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * d;
  vec2 a = abs(d);
  float hexagon = max(a.x * 0.866 + a.y * 0.5, a.y);
  float size = mix(0.22, 0.38, hash(cell + 2.0));
  float piece = smoothstep(size, size - 0.07, hexagon) * step(0.42, hash(cell + 4.0));
  vec3 facet = normalize(vec3((hash2(cell + 6.0) - 0.5) * 0.9, 1.0));
  float flash = pow(max(dot(facet, halfway), 0.0), 6.0);
  vec3 tint = hue(dot(sweep, vec2(cos(spin), sin(spin))) * 1.2 + dot(sweep, vec2(0.8, 0.6)) * 0.8 + hash(cell + 8.0) * 0.5);
  vec3 color = piece * tint * (0.3 + 1.6 * flash) * awake;
  vec2 fine = p * 210.0;
  vec2 speckCell = floor(fine);
  float speck = smoothstep(0.24, 0.0, length(fract(fine) - 0.5 - (hash2(speckCell) - 0.5) * 0.5)) * step(0.72, hash(speckCell + 1.0));
  float speckFlash = pow(max(dot(normalize(vec3((hash2(speckCell + 2.0) - 0.5) * 0.9, 1.0)), halfway), 0.0), 10.0);
  return color + vec3(1.2) * speck * speckFlash * (1.0 - piece);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uSize.x, 1.0 - gl_FragCoord.y / uSize.y);
  vec2 p = vec2(uv.x, uv.y * uAspect);
  vec2 center = vec2(0.5, 0.5 * uAspect);
  vec2 q = abs(p - center) - center + uRadius;
  float outside = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float pixel = 1.0 / uSize.x;
  float alpha = clamp(0.5 - outside / pixel, 0.0, 1.0);
  vec4 sampled = texture(uArt, uv);
  float subject = texture(uMask, uv).a;
  if (uReady > 0.5) alpha *= sampled.a;
  if (alpha <= 0.0) {
    outColor = vec4(0.0);
    return;
  }
  vec3 art = uReady > 0.5 ? pow(sampled.rgb, vec3(2.2)) : vec3(0.12);

  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(uTilt.x), sin(uTilt.x), 0.0, -sin(uTilt.x), cos(uTilt.x));
  mat3 ry = mat3(cos(uTilt.y), 0.0, -sin(uTilt.y), 0.0, 1.0, 0.0, sin(uTilt.y), 0.0, cos(uTilt.y));
  mat3 turn = rx * ry;
  vec3 world = turn * vec3(p - center, 0.0);
  vec3 view = normalize(transpose(turn) * (vec3(0.0, 0.0, uDistance) - world));
  vec3 lamp = vec3((uLight - 0.5) * vec2(1.1, 1.1 * uAspect), 0.9);
  vec3 light = normalize(transpose(turn) * (lamp - world));
  vec3 halfway = normalize(light + view);
  vec2 sweep = light.xy + view.xy;
  float sheen = pow(max(halfway.z, 0.0), 10.0);
  float shine = pow(max(halfway.z, 0.0), 80.0);
  float frame = 1.0 - smoothstep(uFrame - pixel, uFrame + pixel, -outside);

  Foil f;
  if (uPreset == 0) f = bursts(p);
  else if (uPreset == 1) f = stars(p);
  else if (uPreset == 2) f = shards(p);
  else if (uPreset == 3) f = cosmos(p);
  else if (uPreset == 4) f = rainbow(p);
  else if (uPreset == 5) f = swirl(p);
  else if (uPreset == 6) f = glitter(p);
  else f = gold(p);

  vec3 metal = uPreset == 7 ? vec3(1.0, 0.74, 0.38) * dot(uFoil, vec3(0.3333)) * 1.15 : uFoil;
  vec4 look = uPreset == 0 ? vec4(0.25, 1.9, 0.12, 1.0)
    : uPreset == 1 ? vec4(0.6, 1.4, 0.3, 1.0)
    : uPreset == 2 ? vec4(0.9, 0.9, 0.6, 0.5)
    : uPreset == 3 ? vec4(0.7, 1.2, 0.35, 0.85)
    : uPreset == 4 ? vec4(0.0, 2.2, 0.0, 0.45)
    : uPreset == 5 ? vec4(1.6, 0.3, 0.0, 0.4)
    : uPreset == 6 ? vec4(0.9, 1.0, 0.6, 1.0)
    : vec4(0.3, 1.0, 0.2, 0.95);
  vec2 dir = vec2(cos(f.angle), sin(f.angle));
  float phase = dot(sweep, dir) * look.x + dot(sweep, vec2(0.8, 0.6)) * look.y + f.jitter * look.z;
  float spoke = 1.0;
  if (uPreset == 5) {
    float facing = dot(normalize(sweep + 0.0001), dir);
    phase = f.jitter * 2.4 + facing * 0.6 + length(sweep) * 0.8;
    spoke = 0.3 + 0.7 * smoothstep(0.25, 0.95, abs(facing));
  }
  vec3 tint = hue(phase);
  if (uPreset == 7) tint = mix(tint, metal, 0.65);
  float glint = pow(max(dot(normalize(vec3(f.facet, 1.0)), halfway), 0.0), 24.0) * step(0.001, length(f.facet));
  bool layered = uPreset == 2 || uPreset == 4 || uPreset == 5 || uPreset == 7;
  vec3 foil = (layered ? tint : mix(tint, vec3(1.0), 0.12)) * (1.15 + 0.3 * sheen) + metal * glint * 1.2;
  float tilted = smoothstep(0.02, 0.21, length(sin(uTilt)));
  float awake = mix(0.2, 1.0, tilted);
  float strength = uIntensity * f.mask * (1.0 - frame) * awake * subject;
  float band = uPreset == 5 ? spoke : layered ? 0.25 + 0.75 * smoothstep(0.3, 0.95, 0.5 + 0.5 * cos(phase * TAU * 0.5 + 1.3)) : 1.0;
  vec3 color = layered
    ? 1.0 - (1.0 - art) * (1.0 - clamp(foil * look.w * band * strength, 0.0, 1.0))
    : mix(art, foil, clamp(strength * look.w, 0.0, 1.0));
  color += sparkles(p, halfway, sweep, mix(0.55, 1.0, tilted)) * uEdge * frame * subject;
  color += uFoil * sheen * 0.12 * frame * subject;
  color += vec3(sheen * 0.07 + shine * 0.3) * uGlare;
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(color * alpha, alpha);
}
`

  var PRESETS = ['bursts', 'stars', 'shards', 'cosmos', 'rainbow', 'swirl', 'glitter', 'gold']
  var PERSPECTIVE = 1100
  var CARD_RATIO = 63 / 88

  var clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)) }

  var parseColor = function (value) {
    var ctx = document.createElement('canvas').getContext('2d')
    if (!ctx || !value) return [0.78, 0.8, 0.84]
    ctx.fillStyle = '#000000'
    ctx.fillStyle = value
    var resolved = ctx.fillStyle
    if (typeof resolved !== 'string' || resolved.charAt(0) !== '#' || resolved.length !== 7) return [0.78, 0.8, 0.84]
    return [1, 3, 5].map(function (i) { return Math.pow(parseInt(resolved.slice(i, i + 2), 16) / 255, 2.2) })
  }

  var compile = function (gl, type, source) {
    var shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
    gl.deleteShader(shader)
    return null
  }

  var spring = function (value, velocity, target, stiffness, damping, dt) {
    var next = velocity + ((target - value) * stiffness - velocity * damping) * dt
    return [value + next * dt, next]
  }

  function createHoloCard(host, options) {
    var opts = {
      preset: 'bursts',
      intensity: 0.85,
      scale: 1,
      edgeSparkle: 0.8,
      frame: 4,
      glare: 0.5,
      foilColor: '#e2e6ec',
      width: 432,
      radius: 20,
      tiltMax: 14,
      hoverScale: 1.04,
      idle: true,
      shadow: true,
      source: null,
      mask: null,
      onTick: null,
      onPointer: null
    }
    if (options) for (var k in options) opts[k] = options[k]

    var settings = {
      preset: Math.max(0, PRESETS.indexOf(opts.preset)),
      intensity: clamp(opts.intensity, 0, 1),
      scale: clamp(opts.scale, 0.25, 4),
      edgeSparkle: clamp(opts.edgeSparkle, 0, 1),
      frame: clamp(opts.frame, 0, 20) / 100,
      glare: clamp(opts.glare, 0, 1),
      foil: parseColor(opts.foilColor),
      radius: Math.max(0, opts.radius),
      tiltMax: clamp(opts.tiltMax, 0, 45),
      hoverScale: clamp(opts.hoverScale, 0.8, 1.3),
      idle: opts.idle
    }

    host.classList.add('holo-card')
    host.style.setProperty('--hc-w', opts.width + 'px')
    host.style.setProperty('--hc-ratio', CARD_RATIO)
    host.style.setProperty('--hc-radius', opts.radius + 'px')

    var shadow = document.createElement('span')
    shadow.className = 'holo-card__shadow'
    shadow.setAttribute('aria-hidden', 'true')

    var rotor = document.createElement('div')
    rotor.className = 'holo-card__rotor'

    var face = document.createElement('div')
    face.className = 'holo-card__face holo-card__face--front'

    var canvas = document.createElement('canvas')
    face.appendChild(canvas)
    rotor.appendChild(face)
    host.appendChild(shadow)
    host.appendChild(rotor)

    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
    var gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
    var program = null
    var texture = null
    var buffer = null
    var uniforms = {}
    var textureReady = false
    var maskTexture = null

    if (gl) {
      var vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
      var fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
      if (vertex && fragment) {
        program = gl.createProgram()
        gl.attachShader(program, vertex)
        gl.attachShader(program, fragment)
        gl.bindAttribLocation(program, 0, 'position')
        gl.linkProgram(program)
        gl.deleteShader(vertex)
        gl.deleteShader(fragment)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.deleteProgram(program)
          program = null
        }
      }
      if (program) {
        buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        gl.enableVertexAttribArray(0)
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
        texture = gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]))
        maskTexture = gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D, maskTexture)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]))
        var names = ['uArt', 'uMask', 'uSize', 'uAspect', 'uTilt', 'uLight', 'uDistance', 'uPreset', 'uIntensity', 'uScale', 'uEdge', 'uFrame', 'uRadius', 'uGlare', 'uFoil', 'uReady']
        for (var n = 0; n < names.length; n++) uniforms[names[n]] = gl.getUniformLocation(program, names[n])
      }
    }

    var state = {
      tiltX: 0, tiltY: 0, tiltVX: 0, tiltVY: 0,
      lightX: 0.36, lightY: 0.26, lightVX: 0, lightVY: 0,
      lift: 1, liftV: 0, turn: 0, turnV: 0,
      clock: Math.random() * 40
    }
    var pointer = { x: 0.5, y: 0.5, inside: false }
    var raf = 0
    var last = 0
    var visible = true
    var alive = true
    var calm = 0
    var holdUntil = 0
    var sourceRatio = CARD_RATIO

    var draw = function () {
      if (!gl || !program) return
      var w = canvas.width
      var h = canvas.height
      if (!w || !h) return
      gl.viewport(0, 0, w, h)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(program)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.uniform1i(uniforms.uArt, 0)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, maskTexture)
      gl.uniform1i(uniforms.uMask, 1)
      gl.uniform2f(uniforms.uSize, w, h)
      gl.uniform1f(uniforms.uAspect, h / w)
      gl.uniform2f(uniforms.uTilt, (state.tiltX * Math.PI) / 180, ((state.tiltY + state.turn) * Math.PI) / 180)
      gl.uniform2f(uniforms.uLight, state.lightX, state.lightY)
      gl.uniform1f(uniforms.uDistance, PERSPECTIVE / Math.max(1, canvas.clientWidth))
      gl.uniform1i(uniforms.uPreset, settings.preset)
      gl.uniform1f(uniforms.uIntensity, settings.intensity)
      gl.uniform1f(uniforms.uScale, settings.scale)
      gl.uniform1f(uniforms.uEdge, settings.edgeSparkle)
      gl.uniform1f(uniforms.uFrame, settings.frame)
      gl.uniform1f(uniforms.uRadius, settings.radius / Math.max(1, canvas.clientWidth))
      gl.uniform1f(uniforms.uGlare, settings.glare)
      gl.uniform3f(uniforms.uFoil, settings.foil[0], settings.foil[1], settings.foil[2])
      gl.uniform1f(uniforms.uReady, textureReady ? 1 : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    var uploadMask = function () {
      if (!gl || !maskTexture || !opts.mask) return
      try {
        gl.bindTexture(gl.TEXTURE_2D, maskTexture)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, opts.mask)
      } catch (err) {}
    }

    var upload = function () {
      if (!gl || !texture || !opts.source) return
      try {
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, opts.source)
        textureReady = true
        host.setAttribute('data-ready', '')
        draw()
      } catch (err) {
        textureReady = false
      }
    }

    var tick = function (now) {
      raf = 0
      if (!alive) return
      var dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000))
      last = now
      var flip = false
      var targetX = 0
      var targetY = 0
      var lightX = 0.36
      var lightY = 0.26
      var lift = 1
      var drifting = settings.idle && !reduce && !pointer.inside
      if (pointer.inside && !reduce) {
        targetX = (0.5 - pointer.y) * 2 * settings.tiltMax
        targetY = (pointer.x - 0.5) * 2 * settings.tiltMax
        lightX = pointer.x
        lightY = pointer.y
        lift = settings.hoverScale
      } else if (drifting) {
        state.clock += dt
        var t = state.clock
        targetX = Math.sin(t * 0.7) * settings.tiltMax * 0.28
        targetY = Math.sin(t * 0.53 + 1.2) * settings.tiltMax * 0.4
        lightX = 0.5 + Math.sin(t * 0.41) * 0.42
        lightY = 0.38 + Math.sin(t * 0.33 + 0.6) * 0.3
      }
      var steps = Math.ceil(dt / (1 / 240))
      var h = dt / steps
      for (var i = 0; i < steps; i++) {
        var a = spring(state.tiltX, state.tiltVX, targetX, 150, 16, h)
        state.tiltX = a[0]; state.tiltVX = a[1]
        a = spring(state.tiltY, state.tiltVY, targetY, 150, 16, h)
        state.tiltY = a[0]; state.tiltVY = a[1]
        a = spring(state.lightX, state.lightVX, lightX, 220, 30, h)
        state.lightX = a[0]; state.lightVX = a[1]
        a = spring(state.lightY, state.lightVY, lightY, 220, 30, h)
        state.lightY = a[0]; state.lightVY = a[1]
        a = spring(state.lift, state.liftV, lift, 320, 30, h)
        state.lift = a[0]; state.liftV = a[1]
        a = spring(state.turn, state.turnV, flip ? 180 : 0, 170, 20, h)
        state.turn = a[0]; state.turnV = a[1]
      }
      rotor.style.transform = 'perspective(' + PERSPECTIVE + 'px) scale(' + state.lift + ') rotateX(' + state.tiltX + 'deg) rotateY(' + (state.tiltY + state.turn) + 'deg)'
      shadow.style.transform = 'translate(' + (-state.tiltY * 0.7) + 'px, ' + (state.tiltX * 0.7) + 'px) scale(' + (0.9 + (state.lift - 1) * 1.5) + ')'

      var changed = false
      if (opts.onTick) changed = opts.onTick(dt)
      if (changed) upload()
      if (Math.cos(((state.tiltY + state.turn) * Math.PI) / 180) > -0.05) draw()

      var motion =
        Math.abs(state.tiltVX) + Math.abs(state.tiltVY) +
        Math.abs(state.liftV) * 40 + Math.abs(state.turnV) +
        (Math.abs(state.lightVX) + Math.abs(state.lightVY)) * 60 +
        Math.abs(state.tiltX - targetX) + Math.abs(state.tiltY - targetY)
      calm = motion > 0.02 ? 0 : calm + dt
      if (!visible) return
      if (!drifting && !pointer.inside && calm > 0.3 && now > holdUntil) return
      raf = requestAnimationFrame(tick)
    }

    var wake = function () {
      if (raf || !alive) return
      calm = 0
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    var resize = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2)
      var w = Math.max(1, Math.round(canvas.clientWidth * dpr))
      var h = Math.max(1, Math.round(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      draw()
      wake()
    }

    var track = function (e) {
      if (e.pointerType === 'touch' && e.type === 'pointermove' && !e.buttons) return
      var rect = host.getBoundingClientRect()
      pointer.x = clamp((e.clientX - rect.left) / rect.width, 0, 1)
      pointer.y = clamp((e.clientY - rect.top) / rect.height, 0, 1)
      pointer.inside = true
      if (opts.onPointer) opts.onPointer(pointer.x, pointer.y, true)
      wake()
    }

    var leave = function () {
      pointer.inside = false
      holdUntil = performance.now() + 1000
      if (opts.onPointer) opts.onPointer(pointer.x, pointer.y, false)
      wake()
    }

    host.addEventListener('pointerenter', track)
    host.addEventListener('pointermove', track)
    host.addEventListener('pointerdown', track)
    host.addEventListener('pointerleave', leave)
    host.addEventListener('pointercancel', leave)

    var resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    var visibility = new IntersectionObserver(function (entries) {
      visible = entries.some(function (entry) { return entry.isIntersecting })
      if (visible) wake()
    })
    visibility.observe(host)

    if (opts.source) upload()
    uploadMask()
    resize()

    return {
      wake: wake,
      invalidate: function () {
        if (!alive) return
        uploadMask()
        upload()
        wake()
      },
      destroy: function () {
        alive = false
        cancelAnimationFrame(raf)
        resizeObserver.disconnect()
        visibility.disconnect()
        host.removeEventListener('pointerenter', track)
        host.removeEventListener('pointermove', track)
        host.removeEventListener('pointerdown', track)
        host.removeEventListener('pointerleave', leave)
        host.removeEventListener('pointercancel', leave)
        if (gl) {
          gl.deleteTexture(texture)
          gl.deleteBuffer(buffer)
          gl.deleteProgram(program)
        }
      }
    }
  }

  /* ---------- card face: typography + 1-bit dithered subject ---------- */
  var FACE_W = 630
  var FACE_H = 880

  function createCardFace(config) {
    var canvas = document.createElement('canvas')
    canvas.width = FACE_W
    canvas.height = FACE_H
    var ctx = canvas.getContext('2d')
    var base = document.createElement('canvas')
    base.width = FACE_W
    base.height = FACE_H
    var bctx = base.getContext('2d')

    var theme = config.theme === 'light' ? 'light' : 'dark'
    var ink = theme === 'light' ? '#202220' : '#fafaf8'
    var muted = theme === 'light' ? 'rgba(32,34,32,0.55)' : 'rgba(250,250,248,0.55)'
    var line = theme === 'light' ? 'rgba(32,34,32,0.16)' : 'rgba(250,250,248,0.16)'
    var accent = config.accent || '#2152e7'
    var rim = config.rim || '#a9d4ff'

    var art = { x: 118, y: 152, w: 394, h: 336 }
    var artX = art.x
    var artY = art.y
    var artW = art.w
    var artH = art.h

    var logo = new Image()
    var logoReady = false
    var logoAspect = config.aspect || 1
    var dots = null
    var cols = 168
    var rows = Math.round((cols * artH) / artW)

    var pointer = { x: 0.5, y: 0.5, inside: false }
    var dirty = true
    var time = 0
    var trail = []
    var revealRadius = 170
    var softness = 0.6
    var linger = 1
    var revealAcc = 0
    var strengthBuf = null
    var bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
    var maskCanvas = document.createElement('canvas')
    maskCanvas.width = FACE_W
    maskCanvas.height = FACE_H
    var maskCtx = maskCanvas.getContext('2d')
    var revealCanvas = document.createElement('canvas')
    revealCanvas.width = FACE_W
    revealCanvas.height = FACE_H
    var rctx = revealCanvas.getContext('2d')
    var gridCanvas = document.createElement('canvas')
    gridCanvas.width = cols
    gridCanvas.height = rows
    var gridCtx = gridCanvas.getContext('2d')

    var rounded = function (c, x, y, w, h, r) {
      c.beginPath()
      c.moveTo(x + r, y)
      c.arcTo(x + w, y, x + w, y + h, r)
      c.arcTo(x + w, y + h, x, y + h, r)
      c.arcTo(x, y + h, x, y, r)
      c.arcTo(x, y, x + w, y, r)
      c.closePath()
    }

    var spaced = function (c, text, x, y, gap) {
      var chars = text.split('')
      var total = 0
      var i
      for (i = 0; i < chars.length; i++) total += c.measureText(chars[i]).width + gap
      total -= gap
      var cx = x
      for (i = 0; i < chars.length; i++) {
        c.fillText(chars[i], cx, y)
        cx += c.measureText(chars[i]).width + gap
      }
      return total
    }

    var paintBase = function () {
      var g = bctx.createLinearGradient(0, 0, 0, FACE_H)
      if (theme === 'light') {
        g.addColorStop(0, '#f8f7f3')
        g.addColorStop(1, '#e7e7e1')
      } else {
        g.addColorStop(0, '#171a18')
        g.addColorStop(1, '#0b0d0c')
      }
      bctx.fillStyle = g
      bctx.fillRect(0, 0, FACE_W, FACE_H)

      var glow = bctx.createRadialGradient(FACE_W / 2, 120, 20, FACE_W / 2, 120, 460)
      glow.addColorStop(0, theme === 'light' ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.07)')
      glow.addColorStop(1, 'rgba(255,255,255,0)')
      bctx.fillStyle = glow
      bctx.fillRect(0, 0, FACE_W, FACE_H)

      bctx.strokeStyle = line
      bctx.lineWidth = 1.5
      rounded(bctx, 18, 18, FACE_W - 36, FACE_H - 36, 22)
      bctx.stroke()

      bctx.textAlign = 'center'
      bctx.fillStyle = ink
      bctx.font = '600 52px Georgia, "Songti SC", "STSong", serif'
      bctx.fillText(config.name, FACE_W / 2, 636)

      bctx.fillStyle = muted
      bctx.font = '400 22px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
      bctx.fillText(config.slogan, FACE_W / 2, 682)

    }

    var buildDots = function () {
      var off = document.createElement('canvas')
      off.width = cols
      off.height = rows
      var octx = off.getContext('2d')
      octx.clearRect(0, 0, cols, rows)
      var fit = Math.min(cols / logoAspect, rows / 1) * 0.94
      var w = logoAspect * fit
      var h = fit
      octx.drawImage(logo, (cols - w) / 2, (rows - h) / 2, w, h)
      var data = octx.getImageData(0, 0, cols, rows).data
      var lum = new Float32Array(cols * rows)
      for (var i = 0; i < cols * rows; i++) {
        var a = data[i * 4 + 3] / 255
        if (a < 0.12) { lum[i] = -1; continue }
        var l = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255
        l = Math.min(1, Math.max(0, (l - 0.5) * 1.15 + 0.5))
        lum[i] = Math.min(1, l * 0.85 + a * 0.15)
      }
      dots = new Uint8Array(cols * rows)
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var idx = y * cols + x
          var v = lum[idx]
          if (v < 0) continue
          var on = v > 0.5
          dots[idx] = on ? 1 : 0
          var err = v - (on ? 1 : 0)
          if (x + 1 < cols && lum[idx + 1] >= 0) lum[idx + 1] += (err * 7) / 16
          if (y + 1 < rows) {
            if (x > 0 && lum[idx + cols - 1] >= 0) lum[idx + cols - 1] += (err * 3) / 16
            if (lum[idx + cols] >= 0) lum[idx + cols] += (err * 5) / 16
            if (x + 1 < cols && lum[idx + cols + 1] >= 0) lum[idx + cols + 1] += (err * 1) / 16
          }
        }
      }
    }

    var drawDots = function () {
      if (!dots) return
      var cw = artW / cols
      var ch = artH / rows
      var size = Math.max(1, Math.min(cw, ch) * 0.82)
      ctx.fillStyle = ink
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          if (!dots[y * cols + x]) continue
          ctx.fillRect(artX + x * cw, artY + y * ch, size, size)
        }
      }
    }

    var logoRect = function () {
      var fit = Math.min(artW / logoAspect, artH / 1) * 0.94
      var w = logoAspect * fit
      var h = fit
      return { x: artX + (artW - w) / 2, y: artY + (artH - h) / 2, w: w, h: h }
    }

    var buildMask = function () {
      if (!logoReady) return
      var r = logoRect()
      maskCtx.clearRect(0, 0, FACE_W, FACE_H)
      maskCtx.drawImage(logo, r.x, r.y, r.w, r.h)
      maskCtx.globalCompositeOperation = 'source-in'
      maskCtx.fillStyle = '#ffffff'
      maskCtx.fillRect(0, 0, FACE_W, FACE_H)
      maskCtx.globalCompositeOperation = 'source-over'
    }

    var drawReveal = function () {
      if (!logoReady || !trail.length) return
      if (!strengthBuf) strengthBuf = new Float32Array(cols * rows)
      var buf = strengthBuf
      buf.fill(0)
      for (var i = 0; i < trail.length; i++) {
        var p = trail[i]
        var a = 1 - p.age / linger
        if (a <= 0) continue
        var r = revealRadius * (0.45 + 0.55 * a)
        var cx = ((p.x - artX) / artW) * cols
        var cy = ((p.y - artY) / artH) * rows
        var rx = (r / artW) * cols
        var ry = (r / artH) * rows
        var x0 = Math.max(0, Math.floor(cx - rx))
        var x1 = Math.min(cols - 1, Math.ceil(cx + rx))
        var y0 = Math.max(0, Math.floor(cy - ry))
        var y1 = Math.min(rows - 1, Math.ceil(cy + ry))
        for (var y = y0; y <= y1; y++) {
          for (var x = x0; x <= x1; x++) {
            var dx = (x - cx) / rx
            var dy = (y - cy) / ry
            var d2 = dx * dx + dy * dy
            if (d2 >= 1) continue
            var f = (1 - Math.sqrt(d2)) * a
            var idx = y * cols + x
            if (f > buf[idx]) buf[idx] = f
          }
        }
      }
      var img = gridCtx.createImageData(cols, rows)
      var data = img.data
      var any = false
      for (var yy = 0; yy < rows; yy++) {
        for (var xx = 0; xx < cols; xx++) {
          var sv = buf[yy * cols + xx]
          if (sv <= 0.02) continue
          var th = bayer[(yy % 4) * 4 + (xx % 4)] / 16
          var on = sv >= 0.72 ? true : sv / 0.72 > th
          if (!on) continue
          data[(yy * cols + xx) * 4 + 3] = 255
          any = true
        }
      }
      if (!any) return
      gridCtx.putImageData(img, 0, 0)

      var r = logoRect()
      rctx.clearRect(0, 0, FACE_W, FACE_H)
      rctx.drawImage(logo, r.x, r.y, r.w, r.h)
      rctx.globalCompositeOperation = 'destination-in'
      rctx.imageSmoothingEnabled = false
      rctx.drawImage(gridCanvas, artX, artY, artW, artH)
      rctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(revealCanvas, 0, 0)
    }

    var draw = function () {
      ctx.clearRect(0, 0, FACE_W, FACE_H)
      ctx.drawImage(base, 0, 0)
      drawDots()
      drawReveal()
    }

    var step = function (dt) {
      var changed = false
      var i
      for (i = 0; i < trail.length; i++) {
        trail[i].age += dt
        changed = true
      }
      while (trail.length && trail[0].age > linger) trail.shift()
      if (dirty) changed = true
      if (!changed) return false
      revealAcc += dt
      if (trail.length && revealAcc < 1 / 30) return false
      revealAcc = 0
      draw()
      dirty = false
      return true
    }

    var setPointer = function (nx, ny, inside) {
      pointer.inside = inside
      if (!inside) return
      pointer.x = nx
      pointer.y = ny
      var x = nx * FACE_W
      var y = ny * FACE_H
      var last = trail[trail.length - 1]
      if (last && Math.hypot(x - last.x, y - last.y) < 5) {
        last.age = 0
        return
      }
      trail.push({ x: x, y: y, age: 0 })
      if (trail.length > 36) trail.shift()
      dirty = true
    }

    logo.onload = function () {
      logoReady = true
      buildDots()
      buildMask()
      draw()
      if (config.onArt) config.onArt()
    }
    logo.src = config.logo

    paintBase()
    draw()

    return {
      canvas: canvas,
      mask: maskCanvas,
      setPointer: setPointer,
      step: step
    }
  }

  function mountCard(host) {
    var face = host.getAttribute('data-face')
    var cfg = face === 'goodjob'
      ? {
          theme: 'light',
          name: 'GoodJob',
          slogan: '求职的事，留在本机做。',
          logo: '/icons/goodjob-bee.svg',
          repo: 'https://github.com/ShaneLevs/GoodJob',
          repoLabel: '@ShaneLevs/GoodJob',
          site: '/GoodJob/',
          siteLabel: '产品站',
          accent: '#2152e7'
        }
      : {
          theme: 'dark',
          name: 'AgentDeck',
          slogan: '一个地方，管好所有 Agent。',
          logo: '/icons/agentdeck-logo.svg',
          repo: 'https://github.com/ShaneLevs/AgentDeck',
          repoLabel: '@ShaneLevs/AgentDeck',
          site: '/AgentDeck/',
          siteLabel: '产品站',
          accent: '#2152e7'
        }
    var holo = null
    cfg.onArt = function () { if (holo) holo.invalidate() }
    var cardFace = createCardFace(cfg)
    holo = createHoloCard(host, {
      source: cardFace.canvas,
      preset: 'bursts',
      intensity: face === 'goodjob' ? 0.7 : 0.38,
      scale: 1,
      edgeSparkle: 0.6,
      frame: 4,
      glare: 0.4,
      foilColor: '#e2e6ec',
      radius: 20,
      tiltMax: 14,
      hoverScale: 1.04,
      width: 432,
      idle: true,
      onTick: cardFace.step,
      onPointer: cardFace.setPointer
    })

    host.setAttribute('data-theme', cfg.theme)
    var faceEl = host.querySelector('.holo-card__face--front')
    if (faceEl) {
      var links = document.createElement('div')
      links.className = 'holo-card__links'

      var repo = document.createElement('a')
      repo.className = 'holo-card__link'
      repo.href = cfg.repo
      repo.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>'
      repo.appendChild(document.createTextNode(cfg.repoLabel))

      var site = document.createElement('a')
      site.className = 'holo-card__link holo-card__link--site'
      site.href = cfg.site
      site.innerHTML = '<span></span><span aria-hidden="true">→</span>'
      site.firstChild.textContent = cfg.siteLabel

      links.appendChild(repo)
      links.appendChild(site)
      faceEl.appendChild(links)
    }
  }

  function init() {
    var nodes = document.querySelectorAll('[data-holo-card]')
    for (var i = 0; i < nodes.length; i++) mountCard(nodes[i])
  }

  window.HoloCard = { create: createHoloCard, createCardFace: createCardFace }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init)
  } else {
    init()
  }
})()
