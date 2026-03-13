const fs = require('fs');
const path = require('path');

const filesToUpdate = [
    'components/HomePageSections.tsx',
    'app/courses/page.tsx',
    'app/schools/page.tsx',
    'components/SchoolEstimator.tsx',
    'app/team/page.tsx',
    'app/contact/page.tsx',
    'app/enroll/page.tsx',
    'components/MultiStepEnrollmentForm.tsx',
    'components/Navbar.tsx',
    'components/Footer.tsx',
    'app/page.tsx'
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
        // Replace colors with blue, e.g. text-indigo-600 -> text-blue-600
        // regex matches color-shade or color/opacity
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
console.log('Done replacing colors.');
