/**
 * Aurora background — ported from dithercn's Aurora example (MIT, dither-core engine).
 * https://dithercn.dev/docs/backgrounds/aurora
 *
 * Dependency-free vanilla WebGL port for shanelevs.github.io. The field shader,
 * palette and dither step are the same as the registry component; only the
 * React wrapper is replaced with a small lifecycle loop.
 *
 * Settings from the reference screenshot:
 *   edge colour green, tip colour blue, curtains 5, height 0.16, spread 0.1,
 *   sway 0.5, turbulence 1.1, rays 9, ray length 0.5, edge glow 0.8, tilt 0°,
 *   drift -0.25, rays point down, mask none, matrix blue-noise, cell 2px,
 *   animate on.
 */

;(function () {
  'use strict';

  var BLUE_NOISE_64_BASE64 =
    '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';

  var FPS = 30;
  var CELL = 2;
  var MATRIX_SIZE = 64;
  var LEVELS = 256;

  // Uniform values (same clamping and defaults as the Aurora component).
  var UNIFORMS = {
    auroraCurtains: 5,
    auroraDrift: -0.25,
    auroraFlip: 1, // direction: "down"
    auroraGlow: 0.8,
    auroraHeight: 0.16,
    auroraIntensity: 0.95,
    auroraLength: 0.5,
    auroraMask: 0, // mask: "none"
    auroraRays: 9,
    auroraScale: 1,
    auroraShimmer: 0.2,
    auroraSpread: 0.1,
    auroraSway: 0.5,
    auroraTilt: 0,
    auroraTurbulence: 1.1,
  };

  var FIELD = [
    'float field(vec2 uv, vec2 res, float t) {',
    '  float aspect = res.x / res.y;',
    '  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);',
    '  if (auroraFlip > 0.5) {',
    '    p.y = -p.y;',
    '  }',
    '  float c = cos(auroraTilt);',
    '  float s = sin(auroraTilt);',
    '  p = vec2(c * p.x + s * p.y, -s * p.x + c * p.y) + vec2(0.0, 0.5);',
    '  float x = p.x * auroraScale + t * auroraDrift * 0.04;',
    '  float decayBase = mix(15.0, 2.2, auroraLength);',
    '  float light = 0.0;',
    '  for (int i = 0; i < 6; i++) {',
    '    float fi = float(i);',
    '    if (fi >= auroraCurtains) {',
    '      break;',
    '    }',
    '    float depth = fi / max(auroraCurtains - 1.0, 1.0);',
    '    float edge = auroraHeight + fi * auroraSpread',
    '      + auroraSway * 0.11 * snoise(vec2(x * 0.55 + fi * 3.1, t * 0.035 + fi * 1.7))',
    '      + auroraTurbulence * 0.05 * snoise(vec2(x * 2.1 - fi * 1.3, t * 0.07 + fi));',
    '    float above = p.y - edge;',
    '    float curtain = above > 0.0',
    '      ? exp(-above * decayBase * (1.0 + fi * 0.4))',
    '      : exp(above * 48.0);',
    '    float bend = snoise(vec2(x * 0.8, t * 0.03 + fi)) * (0.25 + 0.35 * auroraSway);',
    '    float rx = (x + bend) * auroraRays;',
    '    float rays = mix(0.2, 1.0, smoothstep(0.25, 0.75, fbm(vec2(rx + fi * 9.0, t * 0.045 + fi))));',
    '    rays *= 0.75 + 0.25 * snoise(vec2(rx * 3.2, fi * 4.0 + t * 0.02));',
    '    float patch = mix(0.3, 1.0, smoothstep(0.25, 0.7, fbm(vec2(x * 0.45 + fi * 5.0, t * 0.02 + fi * 2.0))));',
    '    float rim = exp(-abs(above) * 34.0) * auroraGlow;',
    '    float haze = above > 0.0 ? exp(-above * 5.0) * 0.09 : exp(above * 14.0) * 0.05;',
    '    light += (curtain * rays + rim * (0.5 + 0.5 * rays) + haze) * patch * mix(1.0, 0.5, depth);',
    '  }',
    '  float ripple = 0.5 + 0.5 * sin(t * 0.8 + p.x * 4.0 + 2.0 * snoise(vec2(p.x * 2.5, t * 0.15)));',
    '  float tone = (1.0 - exp(-light * 1.25)) * auroraIntensity * (1.0 - auroraShimmer * 0.45 * ripple);',
    '',
    '  float keep = 1.0;',
    '  if (auroraMask > 2.5) {',
    '    keep = smoothstep(0.0, 0.22, uv.x) * smoothstep(1.0, 0.78, uv.x);',
    '  } else if (auroraMask > 1.5) {',
    '    keep = smoothstep(0.02, 0.4, uv.y);',
    '  } else if (auroraMask > 0.5) {',
    '    keep = smoothstep(0.98, 0.6, uv.y);',
    '  }',
    '  return tone * keep;',
    '}',
  ].join('\n');

  var GLSL_HELPERS = [
    'float hash21(vec2 p) {',
    '  p = fract(p * vec2(123.34, 456.21));',
    '  p += dot(p, p + 45.32);',
    '  return fract(p.x * p.y);',
    '}',
    '',
    'vec3 dither_permute(vec3 x) {',
    '  return mod(((x * 34.0) + 1.0) * x, 289.0);',
    '}',
    '',
    'float snoise(vec2 v) {',
    '  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);',
    '  vec2 i = floor(v + dot(v, C.yy));',
    '  vec2 x0 = v - i + dot(i, C.xx);',
    '  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);',
    '  vec4 x12 = x0.xyxy + C.xxzz;',
    '  x12.xy -= i1;',
    '  i = mod(i, 289.0);',
    '  vec3 p = dither_permute(dither_permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));',
    '  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);',
    '  m = m * m;',
    '  m = m * m;',
    '  vec3 x = 2.0 * fract(p * C.www) - 1.0;',
    '  vec3 h = abs(x) - 0.5;',
    '  vec3 ox = floor(x + 0.5);',
    '  vec3 a0 = x - ox;',
    '  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);',
    '  vec3 g;',
    '  g.x = a0.x * x0.x + h.x * x0.y;',
    '  g.yz = a0.yz * x12.xz + h.yz * x12.yw;',
    '  return 130.0 * dot(m, g);',
    '}',
    '',
    'float fbm(vec2 p) {',
    '  float sum = 0.0;',
    '  float amp = 0.5;',
    '  mat2 rotate = mat2(0.8, -0.6, 0.6, 0.8);',
    '  for (int i = 0; i < 4; i++) {',
    '    sum += amp * snoise(p);',
    '    p = rotate * p * 2.02 + vec2(11.3, 4.7);',
    '    amp *= 0.5;',
    '  }',
    '  return clamp(0.5 + 0.5 * sum / 0.9375, 0.0, 1.0);',
    '}',
    '',
    'vec4 dither_paletteEntry(float index) {',
    '  return texture2D(u_palette, vec2((index + 0.5) / u_paletteSize, 0.5));',
    '}',
    '',
    'vec4 paletteColor(float x) {',
    '  float last = u_paletteSize - 1.0;',
    '  float scaled = clamp(x, 0.0, 1.0) * (last - 1.0);',
    '  float index = floor(scaled);',
    '  vec4 from = dither_paletteEntry(1.0 + index);',
    '  vec4 to = dither_paletteEntry(min(2.0 + index, last));',
    '  return mix(from, to, scaled - index);',
    '}',
    '',
    'vec4 dither_rgba(vec3 color) {',
    '  return vec4(color, 1.0);',
    '}',
    '',
    'vec4 dither_rgba(vec4 color) {',
    '  return color;',
    '}',
  ].join('\n');

  var VERTEX_SHADER = [
    'attribute vec2 a_position;',
    'void main() {',
    '  gl_Position = vec4(a_position, 0.0, 1.0);',
    '}',
  ].join('\n');

  var UNIFORM_TYPES = {
    auroraCurtains: 'float',
    auroraDrift: 'float',
    auroraFlip: 'float',
    auroraGlow: 'float',
    auroraHeight: 'float',
    auroraIntensity: 'float',
    auroraLength: 'float',
    auroraMask: 'float',
    auroraRays: 'float',
    auroraScale: 'float',
    auroraShimmer: 'float',
    auroraSpread: 'float',
    auroraSway: 'float',
    auroraTilt: 'float',
    auroraTurbulence: 'float',
  };

  var FRAGMENT_SHADER = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    '',
    'uniform vec2 u_resolution;',
    'uniform float u_time;',
    'uniform float u_levels;',
    'uniform sampler2D u_thresholds;',
    'uniform float u_matrixSize;',
    'uniform float u_rankStep;',
    'uniform sampler2D u_palette;',
    'uniform float u_paletteSize;',
    Object.keys(UNIFORM_TYPES)
      .map(function (name) {
        return 'uniform ' + UNIFORM_TYPES[name] + ' ' + name + ';';
      })
      .join('\n'),
    GLSL_HELPERS,
    FIELD,
    '',
    'void main() {',
    '  vec2 cell = floor(gl_FragCoord.xy);',
    '  vec2 uv = (cell + 0.5) / u_resolution;',
    '  float tone = clamp(field(uv, u_resolution, u_time), 0.0, 1.0);',
    '  float steps = u_levels - 1.0;',
    '  tone = floor(tone * steps + 0.5) / steps;',
    '',
    '  vec2 at = (mod(cell, u_matrixSize) + 0.5) / u_matrixSize;',
    '  float stored = floor(texture2D(u_thresholds, at).r * 255.0 + 0.5);',
    '  float threshold = (stored + 0.5 * u_rankStep) / 256.0;',
    '',
    '  float scaled = tone * (u_paletteSize - 1.0);',
    '  float index = floor(scaled);',
    '  index = min(index + step(threshold, scaled - index), u_paletteSize - 1.0);',
    '  vec4 color = dither_paletteEntry(index);',
    '  gl_FragColor = vec4(color.rgb * color.a, color.a);',
    '}',
  ].join('\n');

  var probe = null;

  function getProbe() {
    if (!probe) {
      var canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      probe = canvas.getContext('2d', { willReadFrequently: true });
    }
    return probe;
  }

  /** Resolve any CSS colour, including color-mix(), to sRGB in the host's context. */
  function resolveColor(value, host) {
    var span = document.createElement('span');
    span.style.color = value;
    span.style.display = 'none';
    host.appendChild(span);
    var color = getComputedStyle(span).color;
    span.remove();

    var context = getProbe();
    if (!context) {
      return [0, 0, 0, 1];
    }
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    var data = context.getImageData(0, 0, 1, 1).data;
    return [data[0] / 255, data[1] / 255, data[2] / 255, data[3] / 255];
  }

  function mix(color, share, base) {
    return (
      'color-mix(in oklch, ' +
      color +
      ' ' +
      share +
      '%, ' +
      base +
      ')'
    );
  }

  /** Paper, two tints of the tip colour, the edge colour, then its brightest. */
  function buildPalette() {
    var paper = 'var(--aurora-paper)';
    var tip = 'var(--aurora-tip)';
    var edge = 'var(--aurora-edge)';
    var bright = 'var(--aurora-bright)';
    return [
      paper,
      mix(tip, 30, paper),
      mix(tip, 70, paper),
      edge,
      mix(edge, 50, bright),
    ];
  }

  function decodeBlueNoise() {
    var binary = atob(BLUE_NOISE_64_BASE64);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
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
        console.error('[aurora] shader failed to compile', gl.getShaderInfoLog(shader) || '');
      }
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createTexture(gl) {
    var texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  function createRenderer(gl) {
    var vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    var fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    var program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      if (program) {
        gl.deleteProgram(program);
      }
      if (vertex) {
        gl.deleteShader(vertex);
      }
      if (fragment) {
        gl.deleteShader(fragment);
      }
      return null;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    gl.useProgram(program);

    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var position = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    var location = function (name) {
      return gl.getUniformLocation(program, name);
    };
    var uResolution = location('u_resolution');
    var uTime = location('u_time');
    var uLevels = location('u_levels');
    var uMatrixSize = location('u_matrixSize');
    var uRankStep = location('u_rankStep');
    var uPaletteSize = location('u_paletteSize');
    gl.uniform1i(location('u_thresholds'), 0);
    gl.uniform1i(location('u_palette'), 1);

    var custom = Object.keys(UNIFORMS).map(function (name) {
      return { name: name, location: location(name) };
    });

    var thresholds = createTexture(gl);
    var palette = createTexture(gl);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

    // Blue noise ranks are already one byte per cell; rankStep = 256 / 256 = 1.
    var rankStep = 256 / LEVELS;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, thresholds);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.LUMINANCE,
      MATRIX_SIZE,
      MATRIX_SIZE,
      0,
      gl.LUMINANCE,
      gl.UNSIGNED_BYTE,
      decodeBlueNoise()
    );
    gl.uniform1f(uMatrixSize, MATRIX_SIZE);
    gl.uniform1f(uRankStep, rankStep);

    var disposed = false;

    return {
      dispose: function () {
        if (disposed) {
          return;
        }
        disposed = true;
        gl.deleteTexture(thresholds);
        gl.deleteTexture(palette);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
      },
      setPalette: function (colors) {
        var bytes = new Uint8Array(colors.length * 4);
        for (var i = 0; i < colors.length; i += 1) {
          var color = colors[i];
          for (var channel = 0; channel < 4; channel += 1) {
            bytes[i * 4 + channel] = Math.round(color[channel] * 255);
          }
        }
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, palette);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          colors.length,
          1,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          bytes
        );
        gl.uniform1f(uPaletteSize, colors.length);
      },
      draw: function (columns, rows, time) {
        if (disposed) {
          return;
        }
        gl.viewport(0, 0, columns, rows);
        gl.uniform2f(uResolution, columns, rows);
        gl.uniform1f(uTime, time);
        gl.uniform1f(uLevels, LEVELS);
        for (var i = 0; i < custom.length; i += 1) {
          var spec = custom[i];
          gl.uniform1f(spec.location, UNIFORMS[spec.name]);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  }

  function mount(host) {
    if (!host || host.dataset.auroraMounted === '1') {
      return null;
    }
    host.dataset.auroraMounted = '1';

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    var gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
      premultipliedAlpha: true,
      stencil: false,
    });
    if (!gl) {
      return null;
    }
    host.appendChild(canvas);

    var renderer = null;
    var columns = 0;
    var rows = 0;
    var time = 0;
    var paletteKey = '';
    var palette = buildPalette();
    var frame = 0;
    var lastTick = 0;
    var lastDraw = -Infinity;
    var interval = 1000 / FPS;
    var visible = document.visibilityState !== 'hidden';
    var onScreen = true;
    var hasFrame = false;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function markReady(ready) {
      hasFrame = ready;
      canvas.classList.toggle('is-ready', ready);
    }

    function draw() {
      if (!renderer || columns === 0 || rows === 0) {
        return;
      }
      renderer.draw(columns, rows, time);
      if (!hasFrame) {
        markReady(true);
      }
    }

    function resize() {
      if (!renderer) {
        return;
      }
      var dpr = window.devicePixelRatio || 1;
      // Whole device pixels per dither cell, just like the dither-core engine.
      var deviceCell = Math.max(1, Math.round(CELL * dpr));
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
      draw();
    }

    function resolvePalette() {
      var out = [];
      for (var i = 0; i < palette.length; i += 1) {
        out.push(resolveColor(palette[i], host));
      }
      return out;
    }

    function build() {
      if (renderer) {
        renderer.dispose();
      }
      renderer = createRenderer(gl);
      if (!renderer) {
        return;
      }
      paletteKey = palette.join('|');
      renderer.setPalette(resolvePalette());
    }

    function stop() {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      var delta = Math.min((now - lastTick) / 1000, 0.1);
      lastTick = now;
      time += delta;
      if (now - lastDraw >= interval - 2) {
        lastDraw = now;
        draw();
      }
    }

    function start() {
      if (reduced || !visible || !onScreen || frame || !renderer) {
        return;
      }
      lastTick = performance.now();
      lastDraw = -Infinity;
      frame = requestAnimationFrame(tick);
    }

    function syncLoop() {
      if (reduced) {
        stop();
        time = 0;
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
      markReady(false);
    }

    function onContextRestored() {
      build();
      resize();
      syncLoop();
    }

    build();
    resize();

    var resizeObserver = new ResizeObserver(resize);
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

    syncLoop();

    return function cleanup() {
      stop();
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
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }

  function init() {
    var hosts = document.querySelectorAll('[data-aurora]');
    for (var i = 0; i < hosts.length; i += 1) {
      mount(hosts[i]);
    }
  }

  window.AuroraBackground = { mount: mount };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
