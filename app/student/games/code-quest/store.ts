import { create } from 'zustand'

export type CommandType = 'up' | 'down' | 'left' | 'right' | 'jump' | 'collect' | 'repeat2' | 'repeat3'

export interface LevelData {
    id: string
    world: number
    level: number
    grid: number[][] // 0: empty, 1: obstacle, 2: finish, 3: star
    grid_size: number
    startPos: { x: number, y: number }
    availableBlocks: CommandType[]
    maxBlocks: number
}

interface GameState {
    // Player state
    playerPos: { x: number, y: number }
    playerDir: 'up' | 'down' | 'left' | 'right'
    starsCollected: number
    collectedStars: string[] // Format: "x-y"

    // Sequence state
    sequence: CommandType[]
    isExecuting: boolean
    currentStep: number

    // Level state
    currentLevel: LevelData | null
    gameState: 'idle' | 'running' | 'success' | 'fail'

    // Actions
    addToSequence: (command: CommandType) => void
    removeFromSequence: (index: number) => void
    clearSequence: () => void
    runSequence: () => void
    resetLevel: () => void
    setPlayerPos: (pos: { x: number, y: number }) => void
}

export const useGameStore = create<GameState>((set, get) => ({
    playerPos: { x: 0, y: 0 },
    playerDir: 'right',
    starsCollected: 0,
    collectedStars: [],
    sequence: [],
    isExecuting: false,
    currentStep: -1,
    currentLevel: null,
    gameState: 'idle',

    addToSequence: (command) => set((state) => ({
        sequence: [...state.sequence, command]
    })),

    removeFromSequence: (index) => set((state) => ({
        sequence: state.sequence.filter((_, i) => i !== index)
    })),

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
                gameState: 'idle'
            })
        }
    },

    setPlayerPos: (pos) => set({ playerPos: pos })
}))
