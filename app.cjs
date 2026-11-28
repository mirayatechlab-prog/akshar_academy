// CommonJS entry point for Passenger-based cPanel hosting.
const path = require('node:path');
process.chdir(__dirname);
process.env.NODE_ENV ||= 'production';
import('./server/index.js').catch(error => {
  console.error('Akshar Academy could not start:', error.message);
  process.exit(1);
});
