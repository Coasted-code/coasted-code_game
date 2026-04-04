'use client'

import { AVATAR_OPTIONS } from '@/types/tug-of-war'

interface AvatarPickerProps {
  value: string
  onChange: (id: string) => void
  label?: string
}

export default function AvatarPicker({ value, onChange, label }: AvatarPickerProps) {
  return (
    <div>
      {label && (
        <p className="text-sm font-bold text-white/70 mb-2">{label}</p>
      )}
      <div className="grid grid-cols-5 gap-2">
        {AVATAR_OPTIONS.map(avatar => (
          <button
            key={avatar.id}
            type="button"
            onClick={() => onChange(avatar.id)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all ${
              value === avatar.id
                ? 'border-blue-500 bg-blue-500/20 scale-105'
                : 'border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10'
            }`}
            title={avatar.label}
          >
            <span className="text-2xl" role="img" aria-label={avatar.label}>
              {avatar.emoji}
            </span>
            <span className="text-[9px] font-bold text-white/50 uppercase tracking-wider truncate w-full text-center">
              {avatar.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
