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

const BASE_SPEED = 0.28
const DARK_BG    = '#07090f'
const LIGHT_BG   = '#f8fafc'

// nx = (lon + 18) / 70,  ny = (37.5 - lat) / 72.5
const AFRICA_OUTLINE: [number, number][] = [
  [0.181, 0.022],
  [0.249, 0.025],
  [0.301, 0.011],
  [0.403, 0.007],
  [0.544, 0.074],
  [0.684, 0.087],
  [0.721, 0.105],
  [0.769, 0.188],
  [0.789, 0.210],
  [0.821, 0.302],
  [0.873, 0.357],
  [0.990, 0.354],
  [0.904, 0.490],
  [0.824, 0.574],
  [0.819, 0.611],
  [0.754, 0.793],
  [0.723, 0.874],
  [0.700, 0.930],
  [0.623, 0.985],
  [0.543, 0.997],
  [0.521, 0.990],
  [0.500, 0.883],
  [0.446, 0.639],
  [0.424, 0.583],
  [0.381, 0.526],
  [0.396, 0.461],
  [0.371, 0.458],
  [0.296, 0.430],
  [0.254, 0.440],
  [0.147, 0.456],
  [0.100, 0.418],
  [0.067, 0.400],
  [0.043, 0.351],
  [0.007, 0.314],
  [0.014, 0.228],
]

const AFRICA_INTERIOR: [number, number][] = [
  [0.186, 0.070], [0.300, 0.110], [0.500, 0.140], [0.629, 0.153],
  [0.114, 0.250], [0.229, 0.264], [0.171, 0.389], [0.171, 0.417],
  [0.300, 0.278], [0.357, 0.292], [0.357, 0.389], [0.500, 0.292],
  [0.443, 0.444], [0.686, 0.306], [0.629, 0.264], [0.800, 0.389],
  [0.700, 0.417], [0.514, 0.500], [0.514, 0.569], [0.586, 0.556],
  [0.643, 0.528], [0.771, 0.500], [0.514, 0.681], [0.643, 0.694],
  [0.700, 0.625], [0.686, 0.778], [0.600, 0.833], [0.614, 0.917],
]

const AFRICA_POINTS = [...AFRICA_OUTLINE, ...AFRICA_INTERIOR]
const NODE_COUNT    = AFRICA_POINTS.length  // 63

// Ghana — Legon, Greater Accra: lon -0.187°, lat 5.65°
const GHANA_NX = 0.274
const GHANA_NY = 0.447

const FLOAT_DURATION = 20000
const FORM_DURATION  = 8000
const HOLD_DURATION  = 14000
const CYCLE          = FLOAT_DURATION + FORM_DURATION + HOLD_DURATION

const FLOAT_RADIUS = 2.2
const FORM_RADIUS  = 4.5

function hexToRgba(hex: string, a: number) {
  const r = parseInt(hex.slice(1,3),16)
  const g = parseInt(hex.slice(3,5),16)
  const b = parseInt(hex.slice(5,7),16)
  return `rgba(${r},${g},${b},${a})`
}
function lerp(a: number, b: number, t: number) { return a + (b - a) * t }
function easeSine(t: number) { return 0.5 - Math.cos(Math.PI * t) / 2 }
function easeOutCubic(t: number) { return 1 - Math.pow(1 - t, 3) }

function getTargets(w: number, h: number): { x: number; y: number }[] {
  const dim     = Math.min(w * 0.72, h * 0.72)
  const offsetX = (w - dim) / 2
  const offsetY = (h - dim) / 2
  return AFRICA_POINTS.map(([nx, ny]) => ({ x: offsetX + nx * dim, y: offsetY + ny * dim }))
}

function getGhanaPos(w: number, h: number) {
  const dim = Math.min(w * 0.72, h * 0.72)
  return { x: (w - dim) / 2 + GHANA_NX * dim, y: (h - dim) / 2 + GHANA_NY * dim }
}

function createNodes(w: number, h: number): Node[] {
  return Array.from({ length: NODE_COUNT }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * BASE_SPEED,
    vy: (Math.random() - 0.5) * BASE_SPEED,
    radius: FLOAT_RADIUS + Math.random() * 0.8,
    colorIdx: Math.floor(Math.random() * DARK_COLORS.length),
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: Math.random() * 0.018 + 0.008,
  }))
}

export default function Global3DBackground() {
  const canvasRef    = useRef<HTMLCanvasElement>(null)
  const nodesRef     = useRef<Node[]>([])
  const targetsRef   = useRef<{ x: number; y: number }[]>([])
  const formStartRef = useRef<{ x: number; y: number }[]>([])
  const mouseRef     = useRef({ x: -9999, y: -9999 })
  const animRef      = useRef<number>(0)
  const isDarkRef    = useRef(false)
  const epochRef     = useRef(0)
  const prevPhaseRef = useRef<'float' | 'forming' | 'holding'>('float')
  const [, forceRender] = useState(0)

  useEffect(() => {
    const check = () => {
      isDarkRef.current = document.documentElement.classList.contains('dark')
      forceRender(n => n + 1)
    }
    check()
    const obs = new MutationObserver(check)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
      nodesRef.current   = createNodes(canvas.width, canvas.height)
      targetsRef.current = getTargets(canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const onMouseMove  = (e: MouseEvent) => { mouseRef.current = { x: e.clientX, y: e.clientY } }
    const onMouseLeave = ()              => { mouseRef.current = { x: -9999, y: -9999 } }
    window.addEventListener('mousemove',  onMouseMove)
    window.addEventListener('mouseleave', onMouseLeave)

    epochRef.current = performance.now()

    const draw = (now: number) => {
      const elapsed = now - epochRef.current

      if (elapsed >= CYCLE) {
        epochRef.current = now
        prevPhaseRef.current = 'float'
        for (const n of nodesRef.current) {
          n.vx = (Math.random() - 0.5) * BASE_SPEED * 5
          n.vy = (Math.random() - 0.5) * BASE_SPEED * 5
        }
        animRef.current = requestAnimationFrame(draw)
        return
      }

      let phase: 'float' | 'forming' | 'holding'
      let phaseProgress: number

      if (elapsed < FLOAT_DURATION) {
        phase = 'float';   phaseProgress = elapsed / FLOAT_DURATION
      } else if (elapsed < FLOAT_DURATION + FORM_DURATION) {
        phase = 'forming'; phaseProgress = (elapsed - FLOAT_DURATION) / FORM_DURATION
      } else {
        phase = 'holding'; phaseProgress = (elapsed - FLOAT_DURATION - FORM_DURATION) / HOLD_DURATION
      }

      if (prevPhaseRef.current === 'float' && phase === 'forming') {
        formStartRef.current = nodesRef.current.map(n => ({ x: n.x, y: n.y }))
      }
      prevPhaseRef.current = phase

      const radiusT = phase === 'float' ? 0
        : phase === 'forming' ? easeOutCubic(phaseProgress)
        : 1

      // ── Background ────────────────────────────────────────────────────────
      const dark   = isDarkRef.current
      const colors = dark ? DARK_COLORS : LIGHT_COLORS
      const bgHex  = dark ? DARK_BG : LIGHT_BG
      const w = canvas.width
      const h = canvas.height

      ctx.fillStyle = bgHex
      ctx.fillRect(0, 0, w, h)

      const topRight = ctx.createRadialGradient(w * 0.85, 0, 0, w * 0.85, 0, w * 0.7)
      topRight.addColorStop(0, dark ? 'rgba(37,99,235,0.12)' : 'rgba(37,99,235,0.07)')
      topRight.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = topRight
      ctx.fillRect(0, 0, w, h)

      const btmLeft = ctx.createRadialGradient(w * 0.15, h, 0, w * 0.15, h, w * 0.6)
      btmLeft.addColorStop(0, dark ? 'rgba(139,92,246,0.10)' : 'rgba(139,92,246,0.06)')
      btmLeft.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = btmLeft
      ctx.fillRect(0, 0, w, h)

      // ── Update nodes ──────────────────────────────────────────────────────
      const nodes   = nodesRef.current
      const targets = targetsRef.current
      const starts  = formStartRef.current
      const mouse   = mouseRef.current

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        n.pulse += n.pulseSpeed

        if (phase === 'float') {
          const mdx = mouse.x - n.x, mdy = mouse.y - n.y
          const md  = Math.sqrt(mdx * mdx + mdy * mdy)
          if (md < 220 && md > 0) {
            const f = (220 - md) / 220 * 0.014
            n.vx += (mdx / md) * f; n.vy += (mdy / md) * f
          }
          const sp = Math.sqrt(n.vx * n.vx + n.vy * n.vy)
          if (sp > BASE_SPEED * 2.5) { n.vx = n.vx / sp * BASE_SPEED * 2.5; n.vy = n.vy / sp * BASE_SPEED * 2.5 }
          n.x += n.vx; n.y += n.vy
          if (n.x < 0) { n.vx =  Math.abs(n.vx); n.x = 0 }
          if (n.x > w) { n.vx = -Math.abs(n.vx); n.x = w }
          if (n.y < 0) { n.vy =  Math.abs(n.vy); n.y = 0 }
          if (n.y > h) { n.vy = -Math.abs(n.vy); n.y = h }

        } else if (phase === 'forming') {
          const t = targets[i], s = starts[i] ?? { x: n.x, y: n.y }
          const p = easeSine(phaseProgress)
          n.x = s.x + (t.x - s.x) * p
          n.y = s.y + (t.y - s.y) * p

        } else {
          const t = targets[i]
          n.x = t.x + Math.sin(n.pulse * 0.5 + i * 0.3) * 1.2
          n.y = t.y + Math.cos(n.pulse * 0.5 + i * 0.5) * 1.2
        }
      }

      // ── Africa outline — thin, drawn from exact target positions ──────────
      if (phase === 'forming' || phase === 'holding') {
        const alpha = phase === 'forming' ? easeSine(phaseProgress) : 1
        const count = AFRICA_OUTLINE.length

        ctx.save()
        ctx.beginPath()
        ctx.moveTo(targets[0].x, targets[0].y)
        for (let i = 1; i < count; i++) ctx.lineTo(targets[i].x, targets[i].y)
        ctx.closePath()

        // Subtle outer glow — thin halo only
        ctx.shadowBlur  = 12
        ctx.shadowColor = dark ? `rgba(139,92,246,${alpha * 0.7})` : `rgba(67,56,202,${alpha * 0.6})`
        ctx.strokeStyle = dark ? `rgba(139,92,246,${alpha * 0.25})` : `rgba(67,56,202,${alpha * 0.20})`
        ctx.lineWidth   = 3
        ctx.stroke()

        // The actual visible line — single thin stroke
        ctx.shadowBlur  = 5
        ctx.shadowColor = dark ? `rgba(199,210,254,${alpha * 0.9})` : `rgba(79,70,229,${alpha * 0.9})`
        ctx.strokeStyle = dark ? `rgba(224,231,255,${alpha * 0.92})` : `rgba(55,48,163,${alpha * 0.88})`
        ctx.lineWidth   = 1
        ctx.stroke()

        ctx.restore()
      }

      // ── Connections ───────────────────────────────────────────────────────
      const connDist = phase === 'float' ? 160 : 95

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist >= connDist) continue
          const proximity = 1 - dist / connDist
          const midX = (nodes[i].x + nodes[j].x) / 2
          const midY = (nodes[i].y + nodes[j].y) / 2
          const mmd  = Math.sqrt((mouse.x - midX) ** 2 + (mouse.y - midY) ** 2)
          const mb   = mmd < 250 ? (1 - mmd / 250) * 0.35 : 0
          const alpha = proximity * (dark ? 0.55 : 0.40) + mb
          const grad  = ctx.createLinearGradient(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y)
          grad.addColorStop(0, hexToRgba(colors[nodes[i].colorIdx], alpha))
          grad.addColorStop(1, hexToRgba(colors[nodes[j].colorIdx], alpha))
          ctx.beginPath()
          ctx.moveTo(nodes[i].x, nodes[i].y)
          ctx.lineTo(nodes[j].x, nodes[j].y)
          ctx.strokeStyle = grad
          ctx.lineWidth   = proximity * 1.5
          ctx.stroke()
        }
      }

      // ── Nodes ─────────────────────────────────────────────────────────────
      for (let i = 0; i < nodes.length; i++) {
        const n     = nodes[i]
        const baseR = lerp(n.radius, FORM_RADIUS + (n.radius - FLOAT_RADIUS), radiusT)
        const r     = baseR * (1 + Math.sin(n.pulse) * 0.18)
        const color = colors[n.colorIdx]

        const haloR = r * 5
        const halo  = ctx.createRadialGradient(n.x, n.y, r * 0.4, n.x, n.y, haloR)
        halo.addColorStop(0,   hexToRgba(color, dark ? 0.55 : 0.35))
        halo.addColorStop(0.4, hexToRgba(color, dark ? 0.18 : 0.12))
        halo.addColorStop(1,   hexToRgba(color, 0))
        ctx.beginPath()
        ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2)
        ctx.fillStyle = halo
        ctx.fill()

        const core = ctx.createRadialGradient(n.x - r * 0.3, n.y - r * 0.3, 0, n.x, n.y, r)
        core.addColorStop(0,   hexToRgba('#ffffff', dark ? 1.0 : 0.9))
        core.addColorStop(0.4, hexToRgba(color,    dark ? 0.95 : 0.90))
        core.addColorStop(1,   hexToRgba(color,    dark ? 0.70 : 0.65))
        ctx.beginPath()
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2)
        ctx.fillStyle = core
        ctx.fill()
      }

      // ── Ghana marker ──────────────────────────────────────────────────────
      if (phase === 'forming' || phase === 'holding') {
        const alpha = phase === 'forming' ? easeSine(phaseProgress) : 1
        const { x: gx, y: gy } = getGhanaPos(w, h)
        const beat = Math.sin(now * 0.0025) * 0.5 + 0.5
        const pinR = 6 + beat * 3

        ctx.save()
        ctx.globalAlpha = alpha * (0.30 + beat * 0.20)
        ctx.beginPath(); ctx.arc(gx, gy, pinR * 2.8, 0, Math.PI * 2)
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1; ctx.stroke()
        ctx.restore()

        ctx.save()
        ctx.globalAlpha = alpha * (0.50 + beat * 0.18)
        ctx.beginPath(); ctx.arc(gx, gy, pinR * 1.7, 0, Math.PI * 2)
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.2; ctx.stroke()
        ctx.restore()

        ctx.save()
        ctx.shadowBlur  = 16
        ctx.shadowColor = `rgba(251,191,36,${alpha * 0.85})`
        ctx.globalAlpha = alpha
        const dotG = ctx.createRadialGradient(gx - pinR * 0.3, gy - pinR * 0.3, 0, gx, gy, pinR)
        dotG.addColorStop(0, '#fef9c3'); dotG.addColorStop(0.4, '#fbbf24'); dotG.addColorStop(1, '#d97706')
        ctx.beginPath(); ctx.arc(gx, gy, pinR, 0, Math.PI * 2)
        ctx.fillStyle = dotG; ctx.fill()
        ctx.restore()

        ctx.save()
        ctx.globalAlpha  = alpha
        ctx.font         = `bold ${Math.round(11 + beat)}px "Plus Jakarta Sans", system-ui, sans-serif`
        ctx.textAlign    = 'center'
        ctx.textBaseline = 'bottom'
        const labelY = gy - pinR - 6
        const textW  = ctx.measureText('Ghana').width
        const pillW  = textW + 16, pillH = 18
        ctx.fillStyle   = dark ? 'rgba(15,23,42,0.75)' : 'rgba(255,255,255,0.82)'
        ctx.shadowBlur  = 8
        ctx.shadowColor = dark ? 'rgba(251,191,36,0.4)' : 'rgba(217,119,6,0.3)'
        roundRect(ctx, gx - pillW / 2, labelY - pillH, pillW, pillH, 5)
        ctx.fill()
        ctx.shadowBlur  = 5
        ctx.shadowColor = dark ? 'rgba(251,191,36,0.9)' : 'rgba(180,83,9,0.7)'
        ctx.fillStyle   = dark ? '#fde68a' : '#92400e'
        ctx.fillText('Ghana', gx, labelY)
        ctx.restore()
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

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}
