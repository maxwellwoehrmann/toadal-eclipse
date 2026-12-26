// names that are used and never made, file by file: a very small lint. node undef.js dir
const fs = require('fs'), path = require('path'); let acorn; try { acorn = require('acorn'); } catch (e) { acorn = null; } console.log(acorn ? 'acorn ' + acorn.version : 'no acorn');
