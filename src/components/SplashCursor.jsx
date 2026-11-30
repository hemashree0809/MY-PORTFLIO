
import { useEffect, useRef } from 'react'
import '../styles/SplashCursor.css'

export default function SplashCursor() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const isTouchOrMobile =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768
    if (isTouchOrMobile) return

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: true })

    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let dpr = 1
    let animationFrame
    let lastSpawnTime = 0
    let lastX = null
    let lastY = null
    let running = true

    const particles = []
    const maxParticles = 65

    const colors = [
      [120, 0, 18],
      [175, 0, 28],
      [210, 12, 35],
      [95, 0, 12],
    ]

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const addParticle = (x, y, strength = 1) => {
      if (particles.length >= maxParticles) {
        particles.shift()
      }

      const color = colors[Math.floor(Math.random() * colors.length)]

      particles.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        size: (28 + Math.random() * 30) * strength,
        life: 0.5 + Math.random() * 0.2,
        decay: 0.012 + Math.random() * 0.008,
        color,
        rotation: Math.random() * Math.PI,
        rotationSpeed: (Math.random() - 0.5) * 0.015,
        stretchX: 0.8 + Math.random() * 0.7,
        stretchY: 0.8 + Math.random() * 0.7,
      })
    }

    const onPointerMove = (event) => {
      const x = event.clientX
      const y = event.clientY
      const now = performance.now()

      const moved =
        lastX === null ||
        Math.hypot(x - lastX, y - lastY) > 1

      if (moved && now - lastSpawnTime > 25) {
        addParticle(x, y, 1)
        addParticle(x + 3, y - 2, 0.75)
        lastSpawnTime = now
      }

      lastX = x
      lastY = y
    }

    const onPointerLeave = () => {
      lastX = null
      lastY = null
    }

    const onPointerDown = (event) => {
      for (let i = 0; i < 7; i++) {
        addParticle(
          event.clientX + (Math.random() - 0.5) * 20,
          event.clientY + (Math.random() - 0.5) * 20,
          0.9,
        )
      }
    }

    const drawParticle = (particle) => {
      const alpha = Math.max(0, particle.life) * 0.42
      const radius = particle.size * (1.15 - particle.life * 0.15)
      const [r, g, b] = particle.color

      ctx.save()
      ctx.translate(particle.x, particle.y)
      ctx.rotate(particle.rotation)
      ctx.scale(particle.stretchX, particle.stretchY)

      const gradient = ctx.createRadialGradient(
        0, 0, radius * 0.03,
        0, 0, radius,
      )

      gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`)
      gradient.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, ${alpha * 0.7})`)
      gradient.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, ${alpha * 0.25})`)
      gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)

      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    const animate = () => {
      if (!running) return

      ctx.clearRect(0, 0, width, height)

      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i]

        particle.x += particle.vx
        particle.y += particle.vy
        particle.vx *= 0.99
        particle.vy *= 0.99
        particle.rotation += particle.rotationSpeed
        particle.size += 0.08
        particle.life -= particle.decay

        if (particle.life <= 0) {
          particles.splice(i, 1)
          continue
        }

        drawParticle(particle)
      }

      animationFrame = requestAnimationFrame(animate)
    }

    resize()

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('blur', onPointerLeave)

    animationFrame = requestAnimationFrame(animate)

    return () => {
      running = false
      cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('blur', onPointerLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="splash-cursor"
      aria-hidden="true"
    />
  )
}
