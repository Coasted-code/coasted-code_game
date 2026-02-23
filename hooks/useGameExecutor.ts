'use client'

import { useEffect, useRef } from 'react'
import { useGameStore, CommandType } from '../app/student/games/code-quest/store'

export function useGameExecutor() {
    const {
        sequence,
        isExecuting,
        currentLevel,
        playerPos,
        setPlayerPos,
        resetLevel
    } = useGameStore()

    const stepInterval = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        if (isExecuting && sequence.length > 0) {
            executeSequence()
        }
        return () => {
            if (stepInterval.current) clearInterval(stepInterval.current)
        }
    }, [isExecuting])

    const executeSequence = async () => {
        let currentX = playerPos.x
        let currentY = playerPos.y
        let stars = 0
        let failed = false

        const grid = currentLevel?.grid || []
        const gridSize = currentLevel?.grid_size || 4

        for (let i = 0; i < sequence.length; i++) {
            if (failed) break

            const cmd = sequence[i]
            useGameStore.setState({ currentStep: i })

            // Wait for animation
            await new Promise(resolve => setTimeout(resolve, 600))

            let nextX = currentX
            let nextY = currentY
            let nextDir = useGameStore.getState().playerDir

            switch (cmd) {
                case 'up': nextY--; nextDir = 'up'; break
                case 'down': nextY++; nextDir = 'down'; break
                case 'left': nextX--; nextDir = 'left'; break
                case 'right': nextX++; nextDir = 'right'; break
                case 'collect':
                    if (grid[currentY][currentX] === 3 && !useGameStore.getState().collectedStars.includes(`${currentX}-${currentY}`)) {
                        useGameStore.setState((state) => ({
                            starsCollected: state.starsCollected + 1,
                            collectedStars: [...state.collectedStars, `${currentX}-${currentY}`]
                        }))
                    }
                    break
            }

            // Boundary check
            if (nextX < 0 || nextX >= gridSize || nextY < 0 || nextY >= gridSize) {
                failed = true
            }
            // Obstacle check
            else if (grid[nextY][nextX] === 1) {
                failed = true
            } else {
                currentX = nextX
                currentY = nextY
                useGameStore.setState({ playerPos: { x: currentX, y: currentY }, playerDir: nextDir })
            }
        }

        // Final check
        await new Promise(resolve => setTimeout(resolve, 600))

        if (grid[currentY][currentX] === 2) {
            if (useGameStore.getState().starsCollected >= (currentLevel.starsRequired || 0)) {
                useGameStore.setState({ gameState: 'success', isExecuting: false })
            } else {
                // Not enough stars! Show fail or a message
                useGameStore.setState({ gameState: 'fail', isExecuting: false })
            }
            return
        }
        useGameStore.setState({ gameState: 'fail', isExecuting: false })
        // Auto reset after a delay or let user reset
    }
}
