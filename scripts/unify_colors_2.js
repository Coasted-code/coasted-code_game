const fs = require('fs');
const path = require('path');

const filesToUpdate = [
    'app/tracks/page.tsx',
    'app/tracks/[slug]/page.tsx',
    'components/WeeklyChallenges.tsx',
    'components/TrackCard.tsx',
    'components/TrackDetail.tsx',
    'components/TracksHero.tsx',
    'components/StudentFab.tsx',
    'components/SimpleEnrollForm.tsx'
];

const basePath = 'c:/Users/HP/coasted_v2/coasted';

// Colors to replace with 'blue'
const colorsToReplace = [
    'indigo', 'emerald', 'amber', 'sky', 'pink', 'purple', 'teal', 'orange'
];

function processFile(filePath) {
    const fullPath = path.join(basePath, filePath);
    if (!fs.existsSync(fullPath)) {
        console.log(`Skipping ${filePath} (not found)`);
        return;
    }

    let content = fs.readFileSync(fullPath, 'utf8');
    let originalContent = content;

    // Replace colors in standard tailwind classes
    colorsToReplace.forEach(color => {
        const regex = new RegExp(`\\b${color}\\b`, 'g');
        content = content.replace(regex, 'blue');
    });

    if (content !== originalContent) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated ${filePath}`);
    } else {
        console.log(`No changes needed in ${filePath}`);
    }
}

filesToUpdate.forEach(processFile);
console.log('Done replacing colors in remaining components.');
