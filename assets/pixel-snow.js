/* Pixel Snow — inspired by Vue Bits (https://vue-bits.dev/backgrounds/pixel-snow)
   Lightweight canvas-2D version: pixel-art flakes with depth, wind, sway,
   twinkle and cursor push. Transparent, so it layers over the page backdrop. */
;(function () {
  'use strict'

  var OPTIONS = {
    color: '#ffffff',
    density: 0.5,
    speed: 1,
    wind: 0.25,
    sway: 0.5,
    flakeSize: 1,
    pixelSize: 3,
    depth: 0.6,
    brightness: 1,
    glow: 0.8,
    twinkle: 0.35,
    opacity: 1,
    mouseInteraction: true,
    intro: true
  }

  function mount(canvas, options) {
    var opts = {}
    for (var k in OPTIONS) opts[k] = OPTIONS[k]
    if (options) for (var j in options) opts[j] = options[j]

    var ctx = canvas.getContext('2d')
    if (!ctx) return null

    var reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
    var dpr = Math.min(window.devicePixelRatio || 1, 2)
    var W = 1
    var H = 1
    var flakes = []
    var pointer = { x: -9999, y: -9999, active: false }
    var raf = 0
    var last = 0
    var started = performance.now()
    var alive = true

    var rand = function (min, max) { return min + Math.random() * (max - min) }

    var makeFlake = function (fromTop) {
      var depth = Math.pow(Math.random(), 1.4)
      var layer = 0.35 + depth
      return {
        x: Math.random() * W,
        y: fromTop ? -rand(0, H * 0.25) : Math.random() * H,
        depth: depth,
        scale: (0.6 + depth * 1.5) * opts.flakeSize,
        vy: (14 + depth * 46) * opts.speed,
        ox: 0,
        oy: 0,
        phase: rand(0, Math.PI * 2),
        twinklePhase: rand(0, Math.PI * 2),
        twinkleSpeed: rand(0.6, 1.8),
        shape: Math.random() < 0.42 ? 1 : 0,
        layer: layer
      }
    }

    var resize = function () {
      var rect = canvas.getBoundingClientRect()
      W = Math.max(1, rect.width)
      H = Math.max(1, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingEnabled = false
      var target = Math.round((W * H) / 4000 * opts.density)
      target = Math.max(30, Math.min(260, target))
      flakes.length = 0
      for (var i = 0; i < target; i++) flakes.push(makeFlake(false))
      draw(0)
    }

    var drawFlake = function (f) {
      var size = opts.pixelSize * f.scale
      var x = Math.round(f.x / opts.pixelSize) * opts.pixelSize + f.ox
      var y = Math.round(f.y / opts.pixelSize) * opts.pixelSize + f.oy
      var a = (0.35 + f.depth * 0.65) * opts.opacity * opts.brightness
      if (opts.twinkle > 0 && !reduced) {
        a *= 1 - opts.twinkle * (0.5 + 0.5 * Math.sin(f.twinklePhase))
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, a))
      ctx.fillStyle = opts.color
      var px = Math.max(1, Math.round(size / opts.pixelSize)) * opts.pixelSize
      if (f.shape === 1 && px >= 6) {
        var unit = opts.pixelSize
        var arm = Math.round(px / unit)
        for (var i = -arm; i <= arm; i++) {
          if (Math.abs(i) > arm - 1) continue
          ctx.fillRect(x + i * unit, y - unit / 2, unit, unit)
          ctx.fillRect(x - unit / 2, y + i * unit, unit, unit)
        }
        ctx.fillRect(x - unit / 2, y - unit / 2, unit, unit)
      } else {
        ctx.fillRect(x - px / 2, y - px / 2, px, px)
      }
      if (opts.glow > 0 && f.depth > 0.55) {
        ctx.globalAlpha = Math.max(0, Math.min(1, a * 0.12 * opts.glow))
        ctx.fillRect(x - px / 2 - px, y - px / 2 - px, px * 3, px * 3)
      }
    }

    var draw = function () {
      ctx.clearRect(0, 0, W, H)
      if (opts.intro && !reduced) {
        var t = Math.min(1, (performance.now() - started) / 1200)
        ctx.globalAlpha = t
      }
      for (var i = 0; i < flakes.length; i++) drawFlake(flakes[i])
      ctx.globalAlpha = 1
    }

    var step = function (dt) {
      var px = pointer.x
      var py = pointer.y
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i]
        f.phase += dt * (0.6 + f.depth)
        f.y += f.vy * dt
        f.x += (opts.wind * 34 * (0.4 + f.depth) + Math.sin(f.phase) * opts.sway * 14) * dt
        if (opts.mouseInteraction && pointer.active) {
          var dx = f.x - px
          var dy = f.y - py
          var d2 = dx * dx + dy * dy
          var r = 120
          if (d2 < r * r && d2 > 0.01) {
            var d = Math.sqrt(d2)
            var force = (1 - d / r) * 26
            f.ox += (dx / d) * force * dt * 12
            f.oy += (dy / d) * force * dt * 12
          }
        }
        f.ox *= Math.pow(0.02, dt)
        f.oy *= Math.pow(0.02, dt)
        if (f.y > H + 20) {
          f.y = -20
          f.x = Math.random() * W
        }
        if (f.x > W + 30) f.x = -30
        if (f.x < -30) f.x = W + 30
        f.twinklePhase += dt * f.twinkleSpeed
      }
    }

    var frame = function (now) {
      raf = 0
      if (!alive) return
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016)
      last = now
      step(dt)
      draw()
      raf = requestAnimationFrame(frame)
    }

    var start = function () {
      if (raf || reduced) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    var onPointer = function (e) {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
    }
    var onLeave = function () { pointer.active = false }
    var onVisibility = function () {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      } else if (!document.hidden) {
        start()
      }
    }

    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerleave', onLeave, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    var observer = new ResizeObserver(resize)
    observer.observe(canvas)

    resize()
    if (reduced) {
      draw()
    } else {
      start()
    }

    return {
      destroy: function () {
        alive = false
        cancelAnimationFrame(raf)
        observer.disconnect()
        window.removeEventListener('pointermove', onPointer)
        window.removeEventListener('pointerleave', onLeave)
        document.removeEventListener('visibilitychange', onVisibility)
      }
    }
  }

  function init() {
    var canvas = document.querySelector('[data-pixel-snow]')
    if (!canvas) return
    var d = canvas.dataset
    mount(canvas, {
      color: d.color || '#ffffff',
      density: d.density ? parseFloat(d.density) : 0.5,
      speed: d.speed ? parseFloat(d.speed) : 1,
      wind: d.wind ? parseFloat(d.wind) : 0.25,
      sway: d.sway ? parseFloat(d.sway) : 0.5,
      pixelSize: d.pixelSize ? parseFloat(d.pixelSize) : 3,
      glow: d.glow ? parseFloat(d.glow) : 0.8,
      twinkle: d.twinkle ? parseFloat(d.twinkle) : 0.35,
      opacity: d.opacity ? parseFloat(d.opacity) : 1
    })
  }

  window.PixelSnow = { mount: mount }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init)
  } else {
    init()
  }
})()
