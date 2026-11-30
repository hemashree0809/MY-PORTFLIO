import React, { useEffect, useRef } from 'react'

/**
 * AtmosphericParticles
 * Ambient Upside Down floating embers and spores drifting upward.
 */
export default function AtmosphericParticles() {
    const canvasRef = useRef(null)

    useEffect(() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (reduce) return

        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d', { alpha: true })
        if (!ctx) return

        let width = 0
        let height = 0
        let dpr = 1
        let animId = null
        let running = true

    const isMobile = window.innerWidth <= 768
    const PARTICLE_COUNT = isMobile ? 12 : 30
    const particles = []

        const colors = [
            'rgba(255, 30, 45, ',   // Hawkins Red
            'rgba(242, 166, 75, ', // Amber Embers
            'rgba(220, 210, 235, ', // Ghostly Spores
            'rgba(180, 20, 30, '   // Deep Crimson
        ]

        const initParticles = () => {
            particles.length = 0
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    radius: Math.random() * 2 + 0.8,
                    speedY: -(Math.random() * 0.45 + 0.15),
                    speedX: (Math.random() - 0.5) * 0.35,
                    opacity: Math.random() * 0.5 + 0.2,
                    pulseOffset: Math.random() * Math.PI * 2,
                    color: colors[Math.floor(Math.random() * colors.length)]
                })
            }
        }

    const resize = () => {
      dpr = window.innerWidth <= 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (particles.length === 0) {
        initParticles()
      }
    }

        resize()

        let time = 0
        const render = () => {
            if (!running) return
            time += 0.015
            ctx.clearRect(0, 0, width, height)

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i]
                p.y += p.speedY
                p.x += p.speedX + Math.sin(time + p.pulseOffset) * 0.25

                if (p.y < -10) {
                    p.y = height + 10
                    p.x = Math.random() * width
                }
                if (p.x < -10) p.x = width + 10
                if (p.x > width + 10) p.x = -10

                const alpha = p.opacity * (0.7 + 0.3 * Math.sin(time * 3 + p.pulseOffset))

                ctx.beginPath()
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
                ctx.fillStyle = `${p.color}${alpha})`
                ctx.fill()
            }

            animId = requestAnimationFrame(render)
        }

        animId = requestAnimationFrame(render)

        const handleVisibility = () => {
            if (document.hidden) {
                running = false
                if (animId) cancelAnimationFrame(animId)
            } else {
                running = true
                animId = requestAnimationFrame(render)
            }
        }

        window.addEventListener('resize', resize)
        document.addEventListener('visibilitychange', handleVisibility)

        return () => {
            running = false
            if (animId) cancelAnimationFrame(animId)
            window.removeEventListener('resize', resize)
            document.removeEventListener('visibilitychange', handleVisibility)
        }
    }, [])

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 1,
                opacity: 0.75
            }}
            aria-hidden="true"
        />
    )
}

