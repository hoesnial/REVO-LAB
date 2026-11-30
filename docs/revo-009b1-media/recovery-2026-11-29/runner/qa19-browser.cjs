const fs = require('node:fs');
const path = require('node:path');
const configPath = path.join(__dirname, 'qa19-browser.json');
const config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, 'utf8')) : null;
const explicit = process.env.REVO_BROWSER_EXECUTABLE;
const executablePath = explicit || (config?.relativeExecutable ? path.resolve(__dirname, config.relativeExecutable) : undefined);
if (executablePath && !fs.existsSync(executablePath)) throw new Error('QA browser missing; install the pinned Playwright Chromium headless shell first: ' + executablePath);
const identity = explicit ? { name: 'Explicit browser override', executablePath }
  : config ? { ...config, executablePath } : { name: 'Automatic local browser from repository config' };
module.exports = { executablePath, identity };
