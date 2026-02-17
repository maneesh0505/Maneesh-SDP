const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'frontend', 'src', 'pages');

if (!fs.existsSync(pagesDir)) {
    console.error(`Directory not found: ${pagesDir}`);
    process.exit(1);
}

const files = fs.readdirSync(pagesDir);

files.forEach(file => {
    // Replace anything that isn't a letter, number, dot, or dash
    const cleanName = file.replace(/[^a-zA-Z0-9\.-]/g, '');

    if (file !== cleanName) {
        const oldPath = path.join(pagesDir, file);
        const newPath = path.join(pagesDir, cleanName);
        console.log(`Found messy name: ${JSON.stringify(file)}`);
        console.log(`Cleaning to: ${cleanName}`);

        try {
            if (fs.existsSync(newPath)) {
                console.log(`Target ${cleanName} already exists, merging...`);
                // If it already exists, maybe just delete the messy one if they are same?
                // Or overwrite. Let's overwrite safely.
                fs.copyFileSync(oldPath, newPath);
                fs.unlinkSync(oldPath);
            } else {
                fs.renameSync(oldPath, newPath);
            }
            console.log('Success');
        } catch (err) {
            console.error(`Failed: ${err.message}`);
        }
    } else {
        console.log(`File is already clean: ${cleanName}`);
    }
});
