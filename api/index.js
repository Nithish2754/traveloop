const app = require('../backend/src/server');

// This bridge allows Vercel to pick up the Express app from the backend folder
module.exports = app;
