'use client'

import { useRef, useCallback, useState } from 'react'

// ─── Web Audio API sound generator ──────────────────────────────────────────

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    return new (window.AudioContext || (window as any).webkitAudioContext)()
  } catch {
    return null
  }
}

type WaveType = OscillatorType

function playTone(
  ctx: AudioContext,
  freq: number,
  type: WaveType,
  startTime: number,
  duration: number,
  gainStart: number,
  gainEnd: number
) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.type = type
  osc.frequency.setValueAtTime(freq, startTime)
  gain.gain.setValueAtTime(gainStart, startTime)
  gain.gain.linearRampToValueAtTime(gainEnd, startTime + duration)
  osc.start(startTime)
  osc.stop(startTime + duration)
}

// ─── Individual sound builders ───────────────────────────────────────────────

function soundCountdownTick(ctx: AudioContext, num: number) {
  // Higher pitch for lower countdown number
  const freq = 440 + (3 - num) * 110
  playTone(ctx, freq, 'sine', ctx.currentTime, 0.1, 0.4, 0)
}

function soundGo(ctx: AudioContext) {
  const t = ctx.currentTime
  ;[523, 659, 784].forEach((freq, i) => {
    playTone(ctx, freq, 'triangle', t + i * 0.08, 0.25, 0.5, 0)
  })
}

function soundBuzzIn(ctx: AudioContext) {
  const t = ctx.currentTime
  playTone(ctx, 180, 'square', t, 0.06, 0.7, 0.6)
  playTone(ctx, 160, 'square', t + 0.06, 0.06, 0.6, 0.5)
  playTone(ctx, 140, 'square', t + 0.12, 0.08, 0.5, 0)
}

function soundCorrect(ctx: AudioContext) {
  const t = ctx.currentTime
  ;[523, 659, 784, 1047].forEach((freq, i) => {
    playTone(ctx, freq, 'triangle', t + i * 0.07, 0.18, 0.4, 0)
  })
}

function soundWrong(ctx: AudioContext) {
  const t = ctx.currentTime
  playTone(ctx, 200, 'sawtooth', t, 0.08, 0.5, 0.4)
  playTone(ctx, 180, 'sawtooth', t + 0.08, 0.08, 0.4, 0.3)
  playTone(ctx, 160, 'sawtooth', t + 0.16, 0.15, 0.3, 0)
}

function soundSteal(ctx: AudioContext) {
  const t = ctx.currentTime
  ;[330, 440, 550, 660].forEach((freq, i) => {
    playTone(ctx, freq, 'sawtooth', t + i * 0.05, 0.12, 0.3, 0)
  })
}

function soundTimeUp(ctx: AudioContext) {
  const t = ctx.currentTime
  ;[400, 350, 300, 250].forEach((freq, i) => {
    playTone(ctx, freq, 'sine', t + i * 0.12, 0.14, 0.4, 0)
  })
}

function soundVictory(ctx: AudioContext) {
  const t = ctx.currentTime
  const melody = [523, 523, 659, 523, 784, 740]
  melody.forEach((freq, i) => {
    playTone(ctx, freq, 'triangle', t + i * 0.12, 0.15, 0.5, 0)
  })
}

function soundStreakBonus(ctx: AudioContext) {
  const t = ctx.currentTime
  ;[440, 550, 660, 880, 1100].forEach((freq, i) => {
    playTone(ctx, freq, 'triangle', t + i * 0.06, 0.1, 0.4, 0)
  })
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useSoundEffects() {
  const ctxRef = useRef<AudioContext | null>(null)
  const [muted, setMuted] = useState(false)

  const getAudioCtx = useCallback((): AudioContext | null => {
    if (!ctxRef.current) {
      ctxRef.current = getCtx()
    }
    if (ctxRef.current?.state === 'suspended') {
      ctxRef.current.resume()
    }
    return ctxRef.current
  }, [])

  const play = useCallback(
    (fn: (ctx: AudioContext) => void) => {
      if (muted) return
      const ctx = getAudioCtx()
      if (ctx) fn(ctx)
    },
    [muted, getAudioCtx]
  )

  const sounds = {
    tick:    (num: number) => play(ctx => soundCountdownTick(ctx, num)),
    go:      () => play(soundGo),
    buzzIn:  () => play(soundBuzzIn),
    correct: () => play(soundCorrect),
    wrong:   () => play(soundWrong),
    steal:   () => play(soundSteal),
    timeUp:  () => play(soundTimeUp),
    victory: () => play(soundVictory),
    streak:  () => play(soundStreakBonus),
  }

  return { sounds, muted, setMuted }
}
