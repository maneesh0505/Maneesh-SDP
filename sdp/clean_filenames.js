const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'frontend', 'src', 'pages');

if (!fs.existsSync(pagesDir)) {
    console.error(`Directory not found: ${pagesDir}`);
    process.exit(1);
}

const files = fs.readdirSync(pagesDir);

files.forEach(file => {
    const trimmed = file.trim();
    if (file !== trimmed) {
        const oldPath = path.join(pagesDir, file);
        const newPath = path.join(pagesDir, trimmed);
        console.log(`Renaming: "${file}" -> "${trimmed}"`);
        try {
            fs.renameSync(oldPath, newPath);
            console.log('Success');
        } catch (err) {
            console.error(`Failed to rename: ${err.message}`);
        }
    } else {
        console.log(`Already clean: "${file}"`);
    }
});
