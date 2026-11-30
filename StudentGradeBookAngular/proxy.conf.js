// Dev-server proxy: forwards /api/* calls from the Angular app to the StudentGradebookAPI.
// This avoids CORS, since the browser only ever talks to the Angular dev server.
//
// Defaults to the API's "https" launch profile (what Visual Studio starts).
// To point somewhere else, set GRADEBOOK_API before `npm start`, e.g.
//   $env:GRADEBOOK_API = "http://localhost:5002"   (PowerShell, API run with the "http" profile)
const target = process.env.GRADEBOOK_API || 'https://localhost:7072';

module.exports = {
  '/api': {
    target,
    secure: false,        // accept the self-signed ASP.NET dev certificate
    changeOrigin: true,
    pathRewrite: { '^/api': '' },
    logLevel: 'warn',
  },
};
