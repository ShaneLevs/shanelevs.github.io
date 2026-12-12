/* Profile Card — ported from Vue Bits (https://vue-bits.dev/components/profile-card)
   Copyright (c) 2025 David Haz — MIT + Commons Clause v1.0.
   Vanilla port: the markup lives in index.html, this file only applies the theme
   variables and runs the cursor tilt / light engine. */
;(function () {
  'use strict'

  var THEMES = {
    dark: {
      '--pc-frame': 'rgba(36, 38, 36, 0.66)',
      '--pc-frame-edge': 'rgba(255, 255, 255, 0.08)',
      '--pc-frame-highlight': 'rgba(255, 255, 255, 0.07)',
      '--pc-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.8), 0 6px 16px -8px rgba(0, 0, 0, 0.5)',
      '--pc-tile': 'linear-gradient(180deg, #373a37 0%, #252825 100%)',
      '--pc-tile-edge': 'rgba(255, 255, 255, 0.07)',
      '--pc-tile-highlight': 'rgba(255, 255, 255, 0.12)',
      '--pc-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.7)',
      '--pc-ink': '#f4f5f4',
      '--pc-muted': 'rgba(244, 245, 244, 0.6)',
      '--pc-hover': 'brightness(1.12)',
      '--pc-press': 'brightness(0.8)',
      '--pc-shade': 'rgba(0, 0, 0, 0.4)'
    },
    light: {
      '--pc-frame': 'rgba(240, 242, 240, 0.8)',
      '--pc-frame-edge': 'rgba(22, 24, 22, 0.07)',
      '--pc-frame-highlight': 'rgba(255, 255, 255, 0.95)',
      '--pc-frame-shadow': '0 22px 44px -22px rgba(22, 24, 22, 0.3), 0 6px 16px -10px rgba(22, 24, 22, 0.16)',
      '--pc-tile': 'linear-gradient(180deg, #ffffff 0%, #f6f8f6 100%)',
      '--pc-tile-edge': 'rgba(22, 24, 22, 0.08)',
      '--pc-tile-highlight': 'rgba(255, 255, 255, 1)',
      '--pc-tile-shadow': '0 4px 10px -5px rgba(22, 24, 22, 0.25)',
      '--pc-ink': '#252825',
      '--pc-muted': 'rgba(37, 40, 37, 0.6)',
      '--pc-hover': 'brightness(0.97)',
      '--pc-press': 'brightness(0.92)',
      '--pc-shade': 'rgba(22, 24, 22, 0.14)'
    }
  }

  var FOILS = {
    dark: {
      '--pc-blend': 'color-dodge',
      '--pc-holo-filter': 'hue-rotate(0deg)',
      '--pc-sheen': 'rgba(255, 255, 255, 0.16)'
    },
    light: {
      '--pc-blend': 'multiply',
      '--pc-holo-filter': 'invert(1) hue-rotate(180deg)',
      '--pc-sheen': 'rgba(255, 255, 255, 0)'
    }
  }

  var GRAIN = 'url("data:image/svg+xml,' + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500'><filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>"
  ) + '")'

  var clamp = function (value, min, max) { return Math.min(max, Math.max(min, value)) }

  var isDark = function (color) {
    var match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(color).trim())
    if (!match) return null
    var hex = match[1].length === 3 ? match[1].replace(/./g, function (d) { return d + d }) : match[1]
    var rgb = [0, 2, 4].map(function (i) { return parseInt(hex.slice(i, i + 2), 16) / 255 })
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] < 0.5
  }

  var DEFAULTS = {
    theme: 'dark',
    backdropColor: '',
    radius: 16,
    holo: 0.8,
    glare: 0.5,
    enableTilt: true,
    tiltStrength: 12,
    parallax: 8,
    intro: true,
    statusColor: '#22c55e',
    iconUrl: ''
  }

  function mount(root, options) {
    var opts = {}
    for (var k in DEFAULTS) opts[k] = DEFAULTS[k]
    if (options) for (var j in options) opts[j] = options[j]

    var palette = opts.theme === 'light' ? 'light' : 'dark'
    var foil = opts.backdropColor
      ? ((isDark(opts.backdropColor) !== null ? isDark(opts.backdropColor) : palette === 'dark') ? 'dark' : 'light')
      : palette
    var style = root.style

    for (var key in THEMES[palette]) style.setProperty(key, THEMES[palette][key])
    for (var fkey in FOILS[foil]) style.setProperty(fkey, FOILS[foil][fkey])

    style.setProperty('--pc-radius', Math.max(0, opts.radius) + 'px')
    style.setProperty('--pc-backdrop', opts.backdropColor
      ? 'linear-gradient(180deg, color-mix(in srgb, ' + opts.backdropColor + ', #ffffff 12%) 0%, color-mix(in srgb, ' + opts.backdropColor + ', #000000 18%) 100%)'
      : 'var(--pc-tile)')
    style.setProperty('--pc-holo', clamp(opts.holo, 0, 1))
    style.setProperty('--pc-glare', clamp(opts.glare, 0, 1))
    style.setProperty('--pc-parallax', Math.max(0, opts.parallax) + 'px')
    style.setProperty('--pc-status', opts.statusColor)
    var iconUrl = opts.iconUrl || ''
    style.setProperty('--pc-grain', GRAIN)
    style.setProperty('--pc-pattern', iconUrl ? 'url("' + iconUrl + '")' : 'linear-gradient(#000, #000)')
    style.setProperty('--pc-pattern-size', iconUrl ? '180% auto' : '100% 100%')
    style.setProperty('--pc-holo-gain', iconUrl ? 1.25 : 0.75)
    style.setProperty('--pc-holo-detail', iconUrl && foil === 'dark' ? 1 : 0)

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    var size = { width: root.offsetWidth, height: root.offsetHeight }
    var x = { p: 0, v: 0, target: 0 }
    var y = { p: 0, v: 0, target: 0 }
    var light = { p: 0, target: 0 }
    var raf = 0
    var last = 0
    var slowUntil = 0
    var touchId = null
    var disposed = false

    var write = function () {
      var angle = opts.enableTilt && !reduced ? opts.tiltStrength : 0
      var depth = opts.parallax
      var tilt = Math.min(1, Math.hypot(x.p, y.p))
      style.setProperty('--pc-light-x', (((x.p + 1) * 0.5 * size.width).toFixed(1)) + 'px')
      style.setProperty('--pc-light-y', (((y.p + 1) * 0.5 * size.height).toFixed(1)) + 'px')
      style.setProperty('--pc-pointer-x', (((x.p + 1) * 50).toFixed(2)) + '%')
      style.setProperty('--pc-pointer-y', (((y.p + 1) * 50).toFixed(2)) + '%')
      style.setProperty('--pc-band-x', (50 + x.p * 15).toFixed(2) + '%')
      style.setProperty('--pc-band-y', (50 + y.p * 15).toFixed(2) + '%')
      style.setProperty('--pc-rotate-x', (y.p * angle).toFixed(3) + 'deg')
      style.setProperty('--pc-rotate-y', (-x.p * angle).toFixed(3) + 'deg')
      style.setProperty('--pc-shift-x', (x.p * (reduced ? 0 : depth)).toFixed(2) + 'px')
      style.setProperty('--pc-shift-y', (y.p * (reduced ? 0 : depth)).toFixed(2) + 'px')
      style.setProperty('--pc-reach', tilt.toFixed(4))
      style.setProperty('--pc-tilt', (tilt * light.p).toFixed(4))
      style.setProperty('--pc-active', light.p.toFixed(4))
    }

    var frame = function (now) {
      raf = 0
      if (disposed) return
      var dt = Math.min(0.05, (now - last) / 1000 || 0)
      last = now
      var slow = now < slowUntil
      var stiffness = slow ? 24 : 120
      var damping = slow ? 9 : 16
      var steps = Math.max(1, Math.ceil(dt / (1 / 120)))
      var h = dt / steps
      for (var i = 0; i < steps; i++) {
        var axes = [x, y]
        for (var a = 0; a < axes.length; a++) {
          var axis = axes[a]
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h
          axis.p += axis.v * h
        }
      }
      var tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau))
      write()
      var moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002
      if (moving) {
        raf = requestAnimationFrame(frame)
      } else {
        x.p = x.target
        y.p = y.target
        light.p = light.target
        write()
        raf = 0
      }
    }

    var wake = function () {
      if (raf || disposed) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    var aim = function (nx, ny, on) {
      x.target = clamp(nx, -1, 1)
      y.target = clamp(ny, -1, 1)
      light.target = on === false ? 0 : 1
      slowUntil = 0
      wake()
    }

    var aimAt = function (event) {
      var rect = root.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      aim(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        ((event.clientY - rect.top) / rect.height) * 2 - 1
      )
    }
    var release = function () { aim(0, 0, false) }

    var onEnter = function (event) { if (event.pointerType === 'mouse') aimAt(event) }
    var onMove = function (event) {
      if (event.pointerType === 'mouse' || event.pointerId === touchId) aimAt(event)
    }
    var onLeave = function (event) { if (event.pointerType === 'mouse') release() }
    var onDown = function (event) {
      if (event.pointerType === 'mouse') return
      touchId = event.pointerId
      aimAt(event)
    }
    var onUp = function (event) {
      if (event.pointerId !== touchId) return
      touchId = null
      release()
    }

    root.addEventListener('pointerenter', onEnter)
    root.addEventListener('pointermove', onMove)
    root.addEventListener('pointerleave', onLeave)
    root.addEventListener('pointerdown', onDown)
    root.addEventListener('pointerup', onUp)
    root.addEventListener('pointercancel', onUp)

    var observer = new ResizeObserver(function () {
      size.width = root.offsetWidth
      size.height = root.offsetHeight
      write()
    })
    observer.observe(root)

    if (opts.intro && !reduced) {
      x.p = 0.62
      y.p = -0.55
      light.p = 1
      slowUntil = performance.now() + 1400
      write()
      wake()
    } else {
      write()
    }

    return {
      destroy: function () {
        if (disposed) return
        disposed = true
        cancelAnimationFrame(raf)
        observer.disconnect()
        root.removeEventListener('pointerenter', onEnter)
        root.removeEventListener('pointermove', onMove)
        root.removeEventListener('pointerleave', onLeave)
        root.removeEventListener('pointerdown', onDown)
        root.removeEventListener('pointerup', onUp)
        root.removeEventListener('pointercancel', onUp)
      },
      aim: aim,
      release: release
    }
  }

  function init() {
    var nodes = document.querySelectorAll('[data-profile-card]')
    for (var i = 0; i < nodes.length; i++) {
      var root = nodes[i]
      var d = root.dataset
      window.ProfileCards.push(mount(root, {
        theme: d.theme === 'light' ? 'light' : 'dark',
        backdropColor: d.backdrop || '',
        radius: d.radius ? parseFloat(d.radius) : 16,
        holo: d.holo ? parseFloat(d.holo) : 0.8,
        glare: d.glare ? parseFloat(d.glare) : 0.5,
        tiltStrength: d.tilt ? parseFloat(d.tilt) : 12,
        parallax: d.parallax ? parseFloat(d.parallax) : 8,
        intro: d.intro !== 'false',
        statusColor: d.statusColor || '#22c55e',
        iconUrl: d.pattern || ''
      }))
    }
  }

  window.ProfileCard = { mount: mount }
  window.ProfileCards = []

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init)
  } else {
    init()
  }
})()
