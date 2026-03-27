'use client'

import { useEffect, useRef, useState } from 'react'

interface Node {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  colorIdx: number
  pulse: number
  pulseSpeed: number
}

// Dark mode: vivid, bright nodes on dark bg
const DARK_COLORS = ['#3b82f6', '#0ea5e9', '#8b5cf6', '#6366f1', '#38bdf8', '#a78bfa']
// Light mode: deeper tones visible on white/slate bg
const LIGHT_COLORS = ['#2563eb', '#0284c7', '#4f46e5', '#7c3aed', '#0369a1', '#6d28d9']

const CONNECTION_DISTANCE = 160
const BASE_SPEED = 0.28

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

function createNodes(w: number, h: number, count: number): Node[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * BASE_SPEED,
    vy: (Math.random() - 0.5) * BASE_SPEED,
    radius: Math.random() * 2.5 + 1.5,
    colorIdx: Math.floor(Math.random() * DARK_COLORS.length),
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: Math.random() * 0.018 + 0.008,
  }))
}

export default function Global3DBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const nodesRef = useRef<Node[]>([])
  const mouseRef = useRef({ x: -9999, y: -9999 })
  const animRef = useRef<number>(0)
  const [isDark, setIsDark] = useState(false)

  // Watch for dark/light mode toggle
  useEffect(() => {
    const check = () => setIsDark(document.documentElement.classList.contains('dark'))
    check()
    const observer = new MutationObserver(check)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      // Fewer nodes on mobile for perf
      const count = window.innerWidth < 768 ? 45 : 75
      nodesRef.current = createNodes(canvas.width, canvas.height, count)
    }
    resize()
    window.addEventListener('resize', resize)

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('mousemove', onMouseMove)
    // Reset mouse on leave so nodes don't freeze-follow
    const onMouseLeave = () => { mouseRef.current = { x: -9999, y: -9999 } }
    window.addEventListener('mouseleave', onMouseLeave)

    const colors = isDark ? DARK_COLORS : LIGHT_COLORS

    const draw = () => {
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      const nodes = nodesRef.current
      const mouse = mouseRef.current

      // ── Update positions ──────────────────────────────────────────────────
      for (const n of nodes) {
        n.pulse += n.pulseSpeed

        // Soft mouse repulsion/attraction (attraction within 220px)
        const mdx = mouse.x - n.x
        const mdy = mouse.y - n.y
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy)
        if (mdist < 220 && mdist > 0) {
          const force = (220 - mdist) / 220 * 0.015
          n.vx += (mdx / mdist) * force
          n.vy += (mdy / mdist) * force
        }

        // Clamp to max speed
        const speed = Math.sqrt(n.vx * n.vx + n.vy * n.vy)
        const maxSpeed = BASE_SPEED * 2.5
        if (speed > maxSpeed) {
          n.vx = (n.vx / speed) * maxSpeed
          n.vy = (n.vy / speed) * maxSpeed
        }

        n.x += n.vx
        n.y += n.vy

        // Soft bounce off edges
        if (n.x < 0)  { n.vx = Math.abs(n.vx); n.x = 0 }
        if (n.x > w)  { n.vx = -Math.abs(n.vx); n.x = w }
        if (n.y < 0)  { n.vy = Math.abs(n.vy); n.y = 0 }
        if (n.y > h)  { n.vy = -Math.abs(n.vy); n.y = h }
      }

      // ── Draw connections ──────────────────────────────────────────────────
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < CONNECTION_DISTANCE) {
            const proximity = 1 - dist / CONNECTION_DISTANCE
            // Lines brighter near mouse
            const midX = (nodes[i].x + nodes[j].x) / 2
            const midY = (nodes[i].y + nodes[j].y) / 2
            const mdx2 = mouse.x - midX
            const mdy2 = mouse.y - midY
            const mouseDist = Math.sqrt(mdx2 * mdx2 + mdy2 * mdy2)
            const mouseBoost = mouseDist < 250 ? (1 - mouseDist / 250) * 0.4 : 0

            const alpha = proximity * (isDark ? 0.32 : 0.18) + mouseBoost

            const c1 = colors[nodes[i].colorIdx]
            const c2 = colors[nodes[j].colorIdx]
            const grad = ctx.createLinearGradient(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y)
            grad.addColorStop(0, hexToRgba(c1, alpha))
            grad.addColorStop(1, hexToRgba(c2, alpha))

            ctx.beginPath()
            ctx.moveTo(nodes[i].x, nodes[i].y)
            ctx.lineTo(nodes[j].x, nodes[j].y)
            ctx.strokeStyle = grad
            ctx.lineWidth = proximity * 1.2
            ctx.stroke()
          }
        }
      }

      // ── Draw nodes ────────────────────────────────────────────────────────
      for (const n of nodes) {
        const pulseScale = 1 + Math.sin(n.pulse) * 0.18
        const r = n.radius * pulseScale
        const color = colors[n.colorIdx]

        // Outer soft glow halo
        const haloR = r * 5
        const halo = ctx.createRadialGradient(n.x, n.y, r * 0.5, n.x, n.y, haloR)
        halo.addColorStop(0, hexToRgba(color, isDark ? 0.35 : 0.18))
        halo.addColorStop(0.5, hexToRgba(color, isDark ? 0.1 : 0.05))
        halo.addColorStop(1, hexToRgba(color, 0))
        ctx.beginPath()
        ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2)
        ctx.fillStyle = halo
        ctx.fill()

        // Inner bright core
        const core = ctx.createRadialGradient(n.x - r * 0.3, n.y - r * 0.3, 0, n.x, n.y, r)
        core.addColorStop(0, hexToRgba('#ffffff', isDark ? 0.95 : 0.8))
        core.addColorStop(0.4, hexToRgba(color, isDark ? 0.95 : 0.85))
        core.addColorStop(1, hexToRgba(color, isDark ? 0.6 : 0.5))
        ctx.beginPath()
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2)
        ctx.fillStyle = core
        ctx.fill()
      }

      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseleave', onMouseLeave)
    }
  }, [isDark])

  return (
    <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
      {/* Base background that switches with theme */}
      <div className="absolute inset-0 bg-slate-50 dark:bg-[#07090F] transition-colors duration-500" />

      {/* Radial depth glows — softer in light mode */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_top_right,rgba(37,99,235,0.07)_0%,transparent_65%)]
                       dark:bg-[radial-gradient(ellipse_80%_50%_at_top_right,rgba(37,99,235,0.14)_0%,transparent_65%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_bottom_left,rgba(139,92,246,0.06)_0%,transparent_65%)]
                       dark:bg-[radial-gradient(ellipse_70%_50%_at_bottom_left,rgba(139,92,246,0.12)_0%,transparent_65%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_center,rgba(14,165,233,0.04)_0%,transparent_70%)]
                       dark:bg-[radial-gradient(ellipse_50%_40%_at_center,rgba(14,165,233,0.08)_0%,transparent_70%)]" />

      {/* The neural network canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ mixBlendMode: isDark ? 'screen' : 'multiply' }}
      />
    </div>
  )
}
