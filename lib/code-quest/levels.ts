import { LevelData } from '../../app/student/games/code-quest/store'

export const WORLD_1_LEVELS: LevelData[] = [
    {
        id: 'w1-l1',
        world: 1,
        level: 1,
        title: "First Steps",
        hint: "Move RIGHT 3 times, then DOWN 3 times to reach the flag! You got this!",
        grid: [
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 2]
        ],
        grid_size: 4,
        startPos: { x: 0, y: 0 },
        starsRequired: 0,
        availableBlocks: ['up', 'down', 'left', 'right'],
        maxBlocks: 10,
        minBlocks: 6
    },
    {
        id: 'w1-l2',
        world: 1,
        level: 2,
        title: "Star Hunt",
        hint: "A star is waiting at (2,2)! Navigate through it to collect it automatically, then reach the flag.",
        grid: [
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 3, 0],
            [0, 0, 0, 2]
        ],
        grid_size: 4,
        startPos: { x: 0, y: 0 },
        starsRequired: 1,
        availableBlocks: ['up', 'down', 'left', 'right'],
        maxBlocks: 10,
        minBlocks: 6
    },
    {
        id: 'w1-l3',
        world: 1,
        level: 3,
        title: "Rock Dodge",
        hint: "Asteroids are blocking the way! Try going DOWN first to go around them, then head RIGHT to collect the star.",
        grid: [
            [0, 0, 0, 0],
            [0, 1, 1, 0],
            [0, 0, 3, 0],
            [0, 0, 0, 2]
        ],
        grid_size: 4,
        startPos: { x: 0, y: 0 },
        starsRequired: 1,
        availableBlocks: ['up', 'down', 'left', 'right'],
        maxBlocks: 12,
        minBlocks: 7
    },
    {
        id: 'w1-l4',
        world: 1,
        level: 4,
        title: "Canyon Run",
        hint: "Go RIGHT to grab the star at the top, then find your way DOWN to the finish through the canyon on the right side!",
        grid: [
            [0, 0, 3, 0],
            [1, 1, 1, 0],
            [0, 0, 0, 0],
            [1, 0, 0, 2]
        ],
        grid_size: 4,
        startPos: { x: 0, y: 0 },
        starsRequired: 1,
        availableBlocks: ['up', 'down', 'left', 'right'],
        maxBlocks: 12,
        minBlocks: 6
    },
    {
        id: 'w1-l5',
        world: 1,
        level: 5,
        title: "The Wall",
        hint: "A solid wall blocks your path! Use the JUMP block — CODI is already facing right, so jump over the wall to the other side, then navigate to the star and the flag!",
        grid: [
            [0, 1, 0, 0],
            [0, 1, 3, 0],
            [0, 1, 0, 0],
            [0, 1, 0, 2]
        ],
        grid_size: 4,
        startPos: { x: 0, y: 0 },
        starsRequired: 1,
        availableBlocks: ['right', 'down', 'jump'],
        maxBlocks: 8,
        minBlocks: 5
    },
    {
        id: 'w1-l6',
        world: 1,
        level: 6,
        title: "Nebula Station",
        hint: "Two stars to collect in a bigger grid! Go RIGHT to grab the first star, then navigate around the rocks to find the second star — then reach the finish!",
        grid: [
            [0, 3, 0, 0, 0],
            [0, 1, 1, 0, 0],
            [0, 0, 0, 3, 0],
            [0, 0, 1, 1, 0],
            [0, 0, 0, 0, 2]
        ],
        grid_size: 5,
        startPos: { x: 0, y: 0 },
        starsRequired: 2,
        availableBlocks: ['up', 'down', 'left', 'right'],
        maxBlocks: 14,
        minBlocks: 8
    },
    {
        id: 'w1-l7',
        world: 1,
        level: 7,
        title: "Dark Matter",
        hint: "A full energy wall blocks column 2! Use JUMP to leap over it. Hint: First go DOWN to collect star 1, move RIGHT to be in front of the wall, then JUMP over it — star 2 and the finish await on the other side!",
        grid: [
            [0, 0, 1, 3, 0],
            [0, 0, 1, 0, 0],
            [3, 0, 1, 0, 0],
            [0, 0, 1, 0, 0],
            [0, 0, 1, 0, 2]
        ],
        grid_size: 5,
        startPos: { x: 0, y: 0 },
        starsRequired: 2,
        availableBlocks: ['up', 'down', 'left', 'right', 'jump'],
        maxBlocks: 14,
        minBlocks: 11
    },
    {
        id: 'w1-l8',
        world: 1,
        level: 8,
        title: "Final Frontier",
        hint: "The ultimate challenge! Navigate through the symmetric asteroid field to collect BOTH stars. You'll need to backtrack — plan every move carefully. You've come so far — you can do this!",
        grid: [
            [0, 0, 0, 0, 0],
            [0, 1, 0, 1, 0],
            [0, 0, 3, 0, 0],
            [0, 1, 0, 1, 0],
            [3, 0, 0, 0, 2]
        ],
        grid_size: 5,
        startPos: { x: 0, y: 0 },
        starsRequired: 2,
        availableBlocks: ['up', 'down', 'left', 'right'],
        maxBlocks: 18,
        minBlocks: 12
    }
]
