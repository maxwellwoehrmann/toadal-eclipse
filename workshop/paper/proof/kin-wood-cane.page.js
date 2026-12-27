/* The proof pages of kin-wood-cane: node kin-wood-cane.page.js 1 out.jpg (the mouths), 2 out.jpg (everything else). The page itself is kin-goliath.page.js */
const p = +(process.argv[2] || 1);
require('./kin-goliath.page.js')('kin-wood-cane', ['wood', 'cane'], p, process.argv[3] || require('path').join(__dirname, 'kin-wood-cane-' + p + '.jpg'));
