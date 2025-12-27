const tslib = require('tslib');

// Ensure consumers that expect a default export still receive the helpers.
module.exports = { ...tslib, default: tslib };

