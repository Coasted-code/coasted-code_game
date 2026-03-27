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

const DARK_COLORS  = ['#3b82f6', '#0ea5e9', '#8b5cf6', '#6366f1', '#38bdf8', '#a78bfa']
const LIGHT_COLORS = ['#2563eb', '#0284c7', '#4f46e5', '#7c3aed', '#1d4ed8', '#6d28d9']

const CONNECTION_DISTANCE = 160
const BASE_SPEED = 0.28

// Dark / light background colours (match Tailwind bg-[#07090F] / bg-slate-50)
const DARK_BG  = '#07090f'
const LIGHT_BG = '#f8fafc'

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

function hexToRgb(hex: string) {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  }
}

function createNodes(w: number, h: number, count: number): Node[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * BASE_SPEED,
    vy: (Math.random() - 0.5) * BASE_SPEED,
    radius: Math.random() * 2.8 + 1.8,
    colorIdx: Math.floor(Math.random() * DARK_COLORS.length),
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: Math.random() * 0.018 + 0.008,
  }))
}

export default function Global3DBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const nodesRef  = useRef<Node[]>([])
  const mouseRef  = useRef({ x: -9999, y: -9999 })
  const animRef   = useRef<number>(0)
  const isDarkRef = useRef(false)
  const [, forceRender] = useState(0)

  // Watch for dark/light mode toggle
  useEffect(() => {
    const check = () => {
      isDarkRef.current = document.documentElement.classList.contains('dark')
      forceRender(n => n + 1)
    }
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
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
      const count = window.innerWidth < 768 ? 50 : 80
      nodesRef.current = createNodes(canvas.width, canvas.height, count)
    }
    resize()
    window.addEventListener('resize', resize)

    const onMouseMove  = (e: MouseEvent) => { mouseRef.current = { x: e.clientX, y: e.clientY } }
    const onMouseLeave = ()              => { mouseRef.current = { x: -9999, y: -9999 } }
    window.addEventListener('mousemove',  onMouseMove)
    window.addEventListener('mouseleave', onMouseLeave)

    const draw = () => {
      const dark   = isDarkRef.current
      const colors = dark ? DARK_COLORS : LIGHT_COLORS
      const bgHex  = dark ? DARK_BG : LIGHT_BG
      const bg     = hexToRgb(bgHex)

      const w = canvas.width
      const h = canvas.height

      // ── Solid background fill (canvas IS the background layer) ────────────
      ctx.fillStyle = bgHex
      ctx.fillRect(0, 0, w, h)

      // ── Subtle radial depth glows painted on background ───────────────────
      const topRight = ctx.createRadialGradient(w * 0.85, 0, 0, w * 0.85, 0, w * 0.7)
      topRight.addColorStop(0, dark ? 'rgba(37,99,235,0.12)' : 'rgba(37,99,235,0.07)')
      topRight.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = topRight
      ctx.fillRect(0, 0, w, h)

      const bottomLeft = ctx.createRadialGradient(w * 0.15, h, 0, w * 0.15, h, w * 0.6)
      bottomLeft.addColorStop(0, dark ? 'rgba(139,92,246,0.10)' : 'rgba(139,92,246,0.06)')
      bottomLeft.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = bottomLeft
      ctx.fillRect(0, 0, w, h)

      const nodes = nodesRef.current
      const mouse = mouseRef.current

      // ── Update positions ──────────────────────────────────────────────────
      for (const n of nodes) {
        n.pulse += n.pulseSpeed

        const mdx   = mouse.x - n.x
        const mdy   = mouse.y - n.y
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy)
        if (mdist < 220 && mdist > 0) {
          const force = (220 - mdist) / 220 * 0.014
          n.vx += (mdx / mdist) * force
          n.vy += (mdy / mdist) * force
        }

        const speed    = Math.sqrt(n.vx * n.vx + n.vy * n.vy)
        const maxSpeed = BASE_SPEED * 2.5
        if (speed > maxSpeed) {
          n.vx = (n.vx / speed) * maxSpeed
          n.vy = (n.vy / speed) * maxSpeed
        }

        n.x += n.vx
        n.y += n.vy

        if (n.x < 0)  { n.vx =  Math.abs(n.vx); n.x = 0 }
        if (n.x > w)  { n.vx = -Math.abs(n.vx); n.x = w }
        if (n.y < 0)  { n.vy =  Math.abs(n.vy); n.y = 0 }
        if (n.y > h)  { n.vy = -Math.abs(n.vy); n.y = h }
      }

      // ── Draw connections ──────────────────────────────────────────────────
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx   = nodes[i].x - nodes[j].x
          const dy   = nodes[i].y - nodes[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < CONNECTION_DISTANCE) {
            const proximity = 1 - dist / CONNECTION_DISTANCE

            const midX    = (nodes[i].x + nodes[j].x) / 2
            const midY    = (nodes[i].y + nodes[j].y) / 2
            const mmdx    = mouse.x - midX
            const mmdy    = mouse.y - midY
            const mouseDist  = Math.sqrt(mmdx * mmdx + mmdy * mmdy)
            const mouseBoost = mouseDist < 250 ? (1 - mouseDist / 250) * 0.35 : 0

            // Higher base alpha so lines are clearly visible
            const alpha = proximity * (dark ? 0.55 : 0.40) + mouseBoost

            const c1   = colors[nodes[i].colorIdx]
            const c2   = colors[nodes[j].colorIdx]
            const grad = ctx.createLinearGradient(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y)
            grad.addColorStop(0, hexToRgba(c1, alpha))
            grad.addColorStop(1, hexToRgba(c2, alpha))

            ctx.beginPath()
            ctx.moveTo(nodes[i].x, nodes[i].y)
            ctx.lineTo(nodes[j].x, nodes[j].y)
            ctx.strokeStyle = grad
            ctx.lineWidth   = proximity * 1.5
            ctx.stroke()
          }
        }
      }

      // ── Draw nodes ────────────────────────────────────────────────────────
      for (const n of nodes) {
        const pulseScale = 1 + Math.sin(n.pulse) * 0.2
        const r          = n.radius * pulseScale
        const color      = colors[n.colorIdx]

        // Soft glow halo
        const haloR = r * 6
        const halo  = ctx.createRadialGradient(n.x, n.y, r * 0.4, n.x, n.y, haloR)
        halo.addColorStop(0,   hexToRgba(color, dark ? 0.50 : 0.30))
        halo.addColorStop(0.4, hexToRgba(color, dark ? 0.15 : 0.10))
        halo.addColorStop(1,   hexToRgba(color, 0))
        ctx.beginPath()
        ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2)
        ctx.fillStyle = halo
        ctx.fill()

        // Bright core
        const core = ctx.createRadialGradient(n.x - r * 0.3, n.y - r * 0.3, 0, n.x, n.y, r)
        core.addColorStop(0, hexToRgba('#ffffff', dark ? 1.0 : 0.9))
        core.addColorStop(0.4, hexToRgba(color, dark ? 0.95 : 0.90))
        core.addColorStop(1, hexToRgba(color, dark ? 0.70 : 0.65))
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
      window.removeEventListener('mousemove',  onMouseMove)
      window.removeEventListener('mouseleave', onMouseLeave)
    }
  }, [])

  return (
    <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  )
}
