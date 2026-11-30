// Dev-server proxy so the Angular app can call the Web API without CORS problems.
// Any request the browser makes to /api/... on the Angular dev server is forwarded
// to the StudentGradebookAPI project with the /api prefix removed.
//   Example:  /api/Student  ->  https://localhost:7072/Student
//
// The target matches the "https" profile in StudentGradebookAPI/Properties/launchSettings.json,
// which is the profile the solution's multi-project launch uses.
// Set the API_URL environment variable to point at a different address.
const http = require('http');
const https = require('https');

const target = process.env.API_URL || 'https://localhost:7072';

// Reuse connections to the API. Without this the proxy opens a new connection for every
// request and some of the HTTPS ones get reset, which shows up as random failed calls.
// The agent type has to match the target (http or https).
const agent = target.startsWith('https')
  ? new https.Agent({ keepAlive: true, rejectUnauthorized: false })
  : new http.Agent({ keepAlive: true });

module.exports = {
  '/api': {
    target: target,
    // The API uses the local ASP.NET development certificate, which is self-signed
    secure: false,
    changeOrigin: true,
    pathRewrite: { '^/api': '' },
    agent: agent
  }
};
