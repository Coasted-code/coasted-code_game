'use client'

import { useEffect } from 'react'
import { useGameStore } from '../app/student/games/code-quest/store'

export function useGameExecutor() {
    const isExecuting = useGameStore((s) => s.isExecuting)

    useEffect(() => {
        if (!isExecuting) return
        executeSequence()
    }, [isExecuting])

    const executeSequence = async () => {
        const { sequence, currentLevel } = useGameStore.getState()
        if (!currentLevel || sequence.length === 0) {
            useGameStore.setState({ gameState: 'fail', isExecuting: false })
            return
        }

        const grid = currentLevel.grid
        const gridSize = currentLevel.grid_size

        let currentX = currentLevel.startPos.x
        let currentY = currentLevel.startPos.y
        let failed = false

        // Helper: auto-collect star on a cell
        const tryAutoCollect = (x: number, y: number) => {
            const key = `${x}-${y}`
            const state = useGameStore.getState()
            if (grid[y]?.[x] === 3 && !state.collectedStars.includes(key)) {
                useGameStore.setState((s) => ({
                    starsCollected: s.starsCollected + 1,
                    collectedStars: [...s.collectedStars, key]
                }))
            }
        }

        for (let i = 0; i < sequence.length; i++) {
            if (failed) break

            const cmd = sequence[i]
            useGameStore.setState({ currentStep: i })

            await new Promise(resolve => setTimeout(resolve, 550))

            let nextX = currentX
            let nextY = currentY
            const currentDir = useGameStore.getState().playerDir
            let nextDir = currentDir

            switch (cmd) {
                case 'up':    nextY--; nextDir = 'up';    break
                case 'down':  nextY++; nextDir = 'down';  break
                case 'left':  nextX--; nextDir = 'left';  break
                case 'right': nextX++; nextDir = 'right'; break

                case 'jump': {
                    // Jump 2 cells in current facing direction, over possible obstacle
                    if (currentDir === 'up')    nextY -= 2
                    else if (currentDir === 'down')  nextY += 2
                    else if (currentDir === 'left')  nextX -= 2
                    else if (currentDir === 'right') nextX += 2
                    nextDir = currentDir
                    break
                }

                case 'collect': {
                    // Explicit collect (also handled by auto-collect on move)
                    tryAutoCollect(currentX, currentY)
                    continue // no position change, skip boundary check
                }

                default:
                    continue // no-op for repeat2/repeat3
            }

            // Boundary check
            if (nextX < 0 || nextX >= gridSize || nextY < 0 || nextY >= gridSize) {
                failed = true
                break
            }

            // Obstacle check (destination must not be an obstacle)
            if (grid[nextY]?.[nextX] === 1) {
                failed = true
                break
            }

            // Move the player
            currentX = nextX
            currentY = nextY
            useGameStore.setState({ playerPos: { x: currentX, y: currentY }, playerDir: nextDir })

            // Auto-collect any star on the new cell
            tryAutoCollect(currentX, currentY)
        }

        if (failed) {
            await new Promise(resolve => setTimeout(resolve, 300))
            useGameStore.setState({ gameState: 'fail', isExecuting: false })
            return
        }

        // Final check: are we at the finish?
        await new Promise(resolve => setTimeout(resolve, 400))

        const state = useGameStore.getState()
        if (grid[currentY]?.[currentX] === 2) {
            if (state.starsCollected >= (currentLevel.starsRequired || 0)) {
                useGameStore.setState({ gameState: 'success', isExecuting: false })
            } else {
                useGameStore.setState({ gameState: 'fail', isExecuting: false })
            }
        } else {
            useGameStore.setState({ gameState: 'fail', isExecuting: false })
        }
    }
}
