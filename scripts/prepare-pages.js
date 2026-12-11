const fs = require('fs');

fs.copyFileSync('build/index.html', 'build/404.html');
fs.writeFileSync('build/.nojekyll', '');
