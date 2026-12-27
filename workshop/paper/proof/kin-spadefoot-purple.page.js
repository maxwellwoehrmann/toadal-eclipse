/* The proof pages of kin-spadefoot-purple: node kin-spadefoot-purple.page.js 1 out.jpg (the mouths), 2 out.jpg (everything else). The page itself is kin-goliath.page.js */
const p = +(process.argv[2] || 1);
require('./kin-goliath.page.js')('kin-spadefoot-purple', ['spadefoot', 'purple'], p, process.argv[3] || require('path').join(__dirname, 'kin-spadefoot-purple-' + p + '.jpg'));
