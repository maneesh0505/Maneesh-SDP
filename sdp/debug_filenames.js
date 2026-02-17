const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'frontend', 'src', 'pages');
const files = fs.readdirSync(pagesDir);

files.forEach(file => {
    console.log(`File: |${file}| Length: ${file.length}`);
});
