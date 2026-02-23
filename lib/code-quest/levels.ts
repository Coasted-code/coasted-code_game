import { LevelData } from '../../app/student/games/code-quest/store'

export const WORLD_1_LEVELS: LevelData[] = [
    {
        id: 'w1-l1',
        world: 1,
        level: 1,
        grid: [
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [2, 0, 0, 0] // 2 is finish
        ],
        grid_size: 4,
        starsRequired: 0,
        startPos: { x: 0, y: 0 },
        availableBlocks: ['up', 'down', 'left', 'right'],
        maxBlocks: 3
    },
    {
        id: 'w1-l2',
        world: 1,
        level: 2,
        grid: [
            [0, 0, 0, 0],
            [0, 0, 3, 0], // 3 is star
            [0, 0, 0, 0],
            [0, 0, 0, 2]
        ],
        grid_size: 4,
        starsRequired: 1,
        startPos: { x: 0, y: 0 },
        availableBlocks: ['up', 'down', 'left', 'right', 'collect'],
        maxBlocks: 5
    },
    {
        id: 'w1-l3',
        world: 1,
        level: 3,
        grid: [
            [0, 1, 0, 0],
            [0, 1, 3, 0],
            [0, 0, 0, 0],
            [1, 1, 1, 2]
        ],
        grid_size: 4,
        starsRequired: 1,
        startPos: { x: 0, y: 0 },
        availableBlocks: ['up', 'down', 'left', 'right', 'collect'],
        maxBlocks: 8
    },
    {
        id: 'w1-l4',
        world: 1,
        level: 4,
        grid: [
            [0, 0, 0, 0],
            [1, 1, 1, 0],
            [3, 0, 1, 0],
            [0, 0, 1, 2]
        ],
        grid_size: 4,
        starsRequired: 1,
        startPos: { x: 0, y: 0 },
        availableBlocks: ['up', 'down', 'left', 'right', 'collect', 'jump'],
        maxBlocks: 10
    }
]
