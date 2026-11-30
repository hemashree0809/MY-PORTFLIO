import React, { useEffect, useRef } from 'react'

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;

  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_mouse;
  uniform float u_riftOpen;
  uniform float u_disturb;
  uniform float u_quality;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_res.x / max(1.0, u_res.y);
    vec2 p = (uv - 0.5) * vec2(max(aspect, 0.85), 1.0);

    // Subtle parallax response near the dimensional boundary
    vec2 mOffset = (u_mouse - 0.5) * vec2(aspect, 1.0);
    p -= mOffset * 0.02 * u_disturb;

    // Multi-layer drifting atmospheric fog across the full viewport
    float t = u_time * 0.11;
    vec2 warp = vec2(
      fbm(p * 1.65 + vec2(t * 0.8, -t * 0.5)),
      fbm(p * 1.85 + vec2(-t * 0.6, t * 0.45))
    );
    float fog = fbm(p * 2.1 + warp * 1.4 + vec2(0.0, -t * 0.7));
    float fineTex = fbm(p * 7.5 + warp * 1.8 + vec2(t * 0.25, -t * 0.2));

    // Irregular, jagged physical dimensional rift (not a soft vertical flame)
    float edgeJagged = (fbm(vec2(p.y * 5.2, t * 0.5)) - 0.5) * 0.14
                     + (fbm(vec2(p.y * 13.5, -t * 0.8)) - 0.5) * 0.045;
    float riftAxis = p.x - 0.045 * sin(p.y * 3.4 + 0.35) + edgeJagged;
    float yMask = smoothstep(0.45, 0.07, abs(p.y + 0.015));
    float riftDist = abs(riftAxis) / max(0.07, yMask);

    // Narrow luminous core + dark burgundy physical rim + realistic light falloff
    float coreWidth = mix(0.0015, 0.011 + 0.007 * u_disturb, u_riftOpen);
    float core = smoothstep(coreWidth, coreWidth * 0.12, riftDist) * yMask;
    float innerRim = smoothstep(coreWidth * 3.6, coreWidth * 0.6, riftDist) * yMask;

    // Physical light falloff into deep burgundy midtones
    float falloff = 1.0 / (1.0 + pow(riftDist * mix(22.0, 11.5 - 3.0 * u_disturb, u_riftOpen), 1.85));
    falloff *= yMask * (0.78 + 0.35 * fineTex);

    // Branching organic dimensional fractures radiating from the tear
    float fNoise1 = abs(fbm(p * vec2(5.2, 2.8) + warp * 2.1 + vec2(t * 0.2, 0.0)) - 0.5);
    float fNoise2 = abs(fbm(p * vec2(8.4, 4.1) - warp * 1.5) - 0.5);
    float branchMask = exp(-abs(p.x) * 3.8) * yMask * u_riftOpen;
    float fractures = (smoothstep(0.036, 0.0, fNoise1) * 0.75 + smoothstep(0.024, 0.0, fNoise2) * 0.45) * branchMask;
    fractures *= (0.7 + 0.7 * u_disturb);

    // Occasional subtle distant red lightning in deep fog (never harsh strobe)
    float lWave = sin(u_time * 0.42) * sin(u_time * 1.13 + 0.9) * sin(u_time * 2.19);
    float lightning = smoothstep(0.91, 0.995, lWave) * smoothstep(0.48, 0.86, fog) * 0.34 * u_quality;

    // Color Grading Palette:
    // Obsidian Black (#050508), Midnight Blue (#101522), Deep Burgundy (#350B19),
    // Blood Crimson (#A51C30), Ember Red (#FF414D), Burnt Amber (#D5A05C)
    vec3 obsidian = vec3(0.020, 0.020, 0.031);
    vec3 midnight = vec3(0.063, 0.082, 0.133);
    vec3 burgundy = vec3(0.208, 0.043, 0.098);
    vec3 crimson  = vec3(0.647, 0.110, 0.188);
    vec3 ember    = vec3(1.000, 0.255, 0.302);
    vec3 amber    = vec3(0.835, 0.627, 0.361);

    // Cool midnight-blue outer darkness grading into distant burgundy fog
    float centerProx = exp(-length(p * vec2(1.1, 0.9)) * 1.65);
    vec3 baseAtmos = mix(obsidian, midnight, smoothstep(0.22, 0.85, fog) * (0.85 - 0.35 * centerProx));
    baseAtmos += burgundy * fog * centerProx * (0.6 + 0.65 * u_riftOpen);

    // Subtle organic shadow rim immediately outside the tear
    float darkRim = smoothstep(coreWidth * 5.0, coreWidth * 1.4, riftDist) * (1.0 - innerRim) * yMask;
    vec3 col = mix(baseAtmos, obsidian, darkRim * 0.55);

    // Volumetric crimson/burgundy light falloff + branching fractures
    col += mix(burgundy, crimson, 0.72) * falloff * (0.95 + 0.45 * u_disturb);
    col += mix(crimson, ember, 0.35) * fractures * 0.95;

    // Narrow hot core: Blood Crimson -> Ember Red -> Burnt Amber center
    vec3 coreCol = mix(ember, amber, 0.38 + 0.25 * u_disturb);
    col += crimson * innerRim * 0.75;
    col += coreCol * core * (1.2 + 0.4 * u_disturb);

    // Distant sheet lightning
    col += mix(burgundy, crimson, 0.5) * lightning;

    // Deep natural outer vignette
    float vig = smoothstep(1.22, 0.28, length(p * vec2(0.88, 1.05)));
    col = mix(obsidian, col, mix(0.45, 1.0, vig));

    gl_FragColor = vec4(col, 1.0);
  }
`

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

/**
 * Procedural Dimensional Rift + Depth-Layered Natural Spores.
 * Single adaptive RAF loop that pauses outside the viewport.
 */
export default function RiftAtmosphere({
  stage = 0,
  pointerRef: externalPointerRef = null,
  pointer = { x: 0.5, y: 0.5, active: false }
}) {
  const containerRef = useRef(null)
  const glCanvasRef = useRef(null)
  const sporeCanvasRef = useRef(null)
  const stateRef = useRef({ stage, pointer })

  useEffect(() => {
    stateRef.current.stage = stage
  }, [stage])

  useEffect(() => {
    if (!externalPointerRef) {
      stateRef.current.pointer = pointer
    }
  }, [pointer, externalPointerRef])

  useEffect(() => {
    const container = containerRef.current
    const glCanvas = glCanvasRef.current
    const sporeCanvas = sporeCanvasRef.current
    if (!container || !glCanvas || !sporeCanvas) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isMobile = window.innerWidth <= 768
    const lowCores = (navigator.hardwareConcurrency || 8) <= 4
    const lowPower = isMobile || lowCores

    const gl = glCanvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power'
    })

    let program = null
    let posBuffer = null
    let uTime = null
    let uRes = null
    let uMouse = null
    let uRiftOpen = null
    let uDisturb = null
    let uQuality = null

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
      if (vs && fs) {
        program = gl.createProgram()
        gl.attachShader(program, vs)
        gl.attachShader(program, fs)
        gl.linkProgram(program)
        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program)
          posBuffer = gl.createBuffer()
          gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer)
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW
          )
          const aPos = gl.getAttribLocation(program, 'a_pos')
          gl.enableVertexAttribArray(aPos)
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

          uTime = gl.getUniformLocation(program, 'u_time')
          uRes = gl.getUniformLocation(program, 'u_res')
          uMouse = gl.getUniformLocation(program, 'u_mouse')
          uRiftOpen = gl.getUniformLocation(program, 'u_riftOpen')
          uDisturb = gl.getUniformLocation(program, 'u_disturb')
          uQuality = gl.getUniformLocation(program, 'u_quality')
        } else {
          program = null
        }
      }
    }

    // Depth-layered atmospheric spores (far cool dust, midground spores, soft blurred foreground)
    const sporeCtx = sporeCanvas.getContext('2d', { alpha: true })
    const sporeCount = reduceMotion ? 8 : lowPower ? 12 : 26
    let width = 1
    let height = 1
    const spores = []

    const initSpores = () => {
      spores.length = 0
      for (let i = 0; i < sporeCount; i++) {
        // depth: 0 (far background) -> 1 (soft foreground)
        const depth = Math.random()
        const isForeground = depth > 0.78
        spores.push({
          x: Math.random() * width,
          y: Math.random() * height,
          depth,
          isForeground,
          r: isForeground ? Math.random() * 2.4 + 1.8 : Math.random() * 1.1 + 0.5,
          vx: (Math.random() - 0.5) * (0.12 + depth * 0.2),
          vy: -(0.08 + depth * 0.24),
          baseAlpha: isForeground ? 0.26 : 0.12 + depth * 0.18,
          phase: Math.random() * Math.PI * 2
        })
      }
    }

    const resize = () => {
      const rect = container.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)

      const glScale = lowPower ? 0.38 : 0.48
      glCanvas.width = Math.max(1, Math.round(width * glScale))
      glCanvas.height = Math.max(1, Math.round(height * glScale))
      if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height)

      const sporeDpr = Math.min(window.devicePixelRatio || 1, 1.5)
      sporeCanvas.width = Math.round(width * sporeDpr)
      sporeCanvas.height = Math.round(height * sporeDpr)
      if (sporeCtx) sporeCtx.setTransform(sporeDpr, 0, 0, sporeDpr, 0, 0)

      if (spores.length === 0) initSpores()
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    ro?.observe(container)

    let rafId = null
    let inView = false
    const startTime = performance.now()
    let riftOpenCur = 0.14
    let disturbCur = 0
    let mouseXCur = 0.5
    let mouseYCur = 0.5

    const drawFrame = (now) => {
      rafId = null
      const elapsed = (now - startTime) * 0.001
      const curStage = stateRef.current.stage
      const curPtr = externalPointerRef ? externalPointerRef.current : stateRef.current.pointer

      const targetOpen = curStage >= 2 ? 1.0 : curStage === 1 ? 0.24 : 0.12
      riftOpenCur += (targetOpen - riftOpenCur) * 0.04

      const dx = (curPtr.x ?? 0.5) - 0.5
      const dy = (curPtr.y ?? 0.5) - 0.5
      const distCenter = Math.hypot(dx, dy)
      const targetDisturb = curPtr.active ? Math.max(0, 1 - distCenter / 0.34) : 0
      disturbCur += (targetDisturb - disturbCur) * 0.06
      mouseXCur += ((curPtr.x ?? 0.5) - mouseXCur) * 0.08
      mouseYCur += ((1 - (curPtr.y ?? 0.5)) - mouseYCur) * 0.08

      if (gl && program) {
        gl.uniform1f(uTime, elapsed)
        gl.uniform2f(uRes, glCanvas.width, glCanvas.height)
        gl.uniform2f(uMouse, mouseXCur, mouseYCur)
        gl.uniform1f(uRiftOpen, riftOpenCur)
        gl.uniform1f(uDisturb, disturbCur)
        gl.uniform1f(uQuality, lowPower ? 0.5 : 1.0)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }

      if (sporeCtx) {
        sporeCtx.clearRect(0, 0, width, height)
        for (let i = 0; i < spores.length; i++) {
          const s = spores[i]
          if (!reduceMotion) {
            const sway = Math.sin(elapsed * 0.75 + s.phase) * (0.14 + s.depth * 0.15)
            const pull = disturbCur * (0.18 + s.depth * 0.32) * (s.x < width * 0.5 ? 1 : -1)
            s.x += s.vx + sway + pull
            s.y += s.vy * (1 + disturbCur * 0.55)

            if (s.y < -14) {
              s.y = height + 14
              s.x = Math.random() * width
            }
            if (s.x < -14) s.x = width + 14
            if (s.x > width + 14) s.x = -14
          }

          // Subtle warm highlight near the rift, cooler silver-blue farther away
          const riftProx = Math.max(0, 1 - Math.abs(s.x / width - 0.5) / 0.34)
          const alpha = Math.min(0.65, s.baseAlpha + riftProx * 0.14 + disturbCur * 0.1)

          if (s.isForeground) {
            // Softly blurred foreground particle via radial gradient
            const grad = sporeCtx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 2.2)
            const rgb = riftProx > 0.35 ? '213, 160, 92' : '155, 175, 205'
            grad.addColorStop(0, `rgba(${rgb}, ${alpha})`)
            grad.addColorStop(1, `rgba(${rgb}, 0)`)
            sporeCtx.beginPath()
            sporeCtx.arc(s.x, s.y, s.r * 2.2, 0, Math.PI * 2)
            sporeCtx.fillStyle = grad
            sporeCtx.fill()
          } else {
            const rgb =
              riftProx > 0.45
                ? '255, 110, 95'
                : riftProx > 0.2
                ? '213, 160, 92'
                : '150, 170, 205'
            sporeCtx.beginPath()
            sporeCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
            sporeCtx.fillStyle = `rgba(${rgb}, ${alpha})`
            sporeCtx.fill()
          }
        }
      }

      if (!reduceMotion && inView) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting)
        if (inView && !reduceMotion && !rafId) {
          rafId = requestAnimationFrame(drawFrame)
        } else if (!inView && rafId) {
          cancelAnimationFrame(rafId)
          rafId = null
        }
      },
      { threshold: 0.05 }
    )
    io.observe(container)

    if (reduceMotion) {
      riftOpenCur = 1.0
      drawFrame(performance.now())
    }

    return () => {
      io.disconnect()
      ro?.disconnect()
      window.removeEventListener('resize', resize)
      if (rafId) cancelAnimationFrame(rafId)
      if (gl) {
        if (posBuffer) gl.deleteBuffer(posBuffer)
        if (program) gl.deleteProgram(program)
      }
    }
  }, [])

  return (
    <div className="rift-atmosphere" ref={containerRef} aria-hidden="true">
      <canvas ref={glCanvasRef} className="rift-webgl-canvas" />
      <canvas ref={sporeCanvasRef} className="rift-spore-canvas" />
    </div>
  )
}
