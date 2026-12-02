// Vercel serverless entry point. The Express app is exported from the backend,
// so /api/* requests are handled by the same code as local development.
const app = require('../backend/src/index.js');

module.exports = app;
module.exports.default = app;
