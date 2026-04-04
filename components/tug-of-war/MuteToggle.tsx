'use client'

import { Volume2, VolumeX } from 'lucide-react'

interface MuteToggleProps {
  muted: boolean
  onToggle: () => void
  className?: string
}

export default function MuteToggle({ muted, onToggle, className = '' }: MuteToggleProps) {
  return (
    <button
      onClick={onToggle}
      className={`p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white/70 hover:text-white transition-all ${className}`}
      title={muted ? 'Unmute sounds' : 'Mute sounds'}
    >
      {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
    </button>
  )
}
