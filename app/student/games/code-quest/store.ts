import { create } from 'zustand'

export type CommandType = 'up' | 'down' | 'left' | 'right' | 'jump' | 'collect' | 'repeat2' | 'repeat3'

export interface LevelData {
    id: string
    world: number
    level: number
    grid: number[][] // 0: empty, 1: obstacle, 2: finish, 3: star
    grid_size: number
    starsRequired: number
    startPos: { x: number, y: number }
    availableBlocks: CommandType[]
    maxBlocks: number
}

interface GameState {
    // Player state
    playerNickname: string
    avatarMetadata: { color: string, accessory: string }
    playerPos: { x: number, y: number }
    playerDir: 'up' | 'down' | 'left' | 'right'
    starsCollected: number
    collectedStars: string[] // Format: "x-y"

    // Sequence state
    sequence: CommandType[]
    isExecuting: boolean
    currentStep: number
    isCodeMode: boolean

    // UI State
    showHintModal: boolean
    showPauseModal: boolean

    // Level state
    currentLevel: LevelData | null
    gameState: 'idle' | 'running' | 'success' | 'fail'

    // Actions
    setNickname: (name: string) => void
    updateAvatar: (metadata: Partial<{ color: string, accessory: string }>) => void
    addToSequence: (command: CommandType) => void
    removeFromSequence: (index: number) => void
    setSequence: (sequence: CommandType[]) => void
    clearSequence: () => void
    runSequence: () => void
    resetLevel: () => void
    setPlayerPos: (pos: { x: number, y: number }) => void
    toggleCodeMode: () => void
    setShowHintModal: (show: boolean) => void
    setShowPauseModal: (show: boolean) => void
}

export const useGameStore = create<GameState>((set, get) => ({
    playerNickname: 'CODI',
    avatarMetadata: { color: '#8B5CF6', accessory: 'none' },
    playerPos: { x: 0, y: 0 },
    playerDir: 'right',
    starsCollected: 0,
    collectedStars: [],
    sequence: [],
    isExecuting: false,
    currentStep: -1,
    isCodeMode: false,
    showHintModal: false,
    showPauseModal: false,
    currentLevel: null,
    gameState: 'idle',

    setNickname: (name) => set({ playerNickname: name }),

    updateAvatar: (metadata) => set((state) => ({
        avatarMetadata: { ...state.avatarMetadata, ...metadata }
    })),

    addToSequence: (command) => set((state) => ({
        sequence: [...state.sequence, command]
    })),

    removeFromSequence: (index) => set((state) => ({
        sequence: state.sequence.filter((_, i) => i !== index)
    })),

    setSequence: (sequence) => set({ sequence }),

    clearSequence: () => set({ sequence: [] }),

    runSequence: () => set({ isExecuting: true, gameState: 'running' }),

    resetLevel: () => {
        const level = get().currentLevel
        if (level) {
            set({
                playerPos: level.startPos,
                playerDir: 'right',
                starsCollected: 0,
                collectedStars: [],
                isExecuting: false,
                currentStep: -1,
                gameState: 'idle',
                showHintModal: false,
                showPauseModal: false
            })
        }
    },

    setPlayerPos: (pos) => set({ playerPos: pos }),

    toggleCodeMode: () => set((state) => ({ isCodeMode: !state.isCodeMode })),

    setShowHintModal: (show) => set({ showHintModal: show }),

    setShowPauseModal: (show) => set({ showPauseModal: show })
}))
