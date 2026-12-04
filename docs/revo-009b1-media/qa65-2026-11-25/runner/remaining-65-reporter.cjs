const fs = require('node:fs');
const path = require('node:path');
const progress = path.join(__dirname, '../outputs/validation/remaining-65-progress.jsonl');
module.exports = class RemainingReporter {
  onBegin(_config, suite) {
    fs.writeFileSync(progress, JSON.stringify({ event: 'begin', tests: suite.allTests().length, time: new Date().toISOString() }) + '\n');
  }
  onTestEnd(test, result) {
    fs.appendFileSync(progress, JSON.stringify({
      event: 'test', id: test.id, file: path.basename(test.location.file), line: test.location.line,
      title: test.titlePath().filter(Boolean).join(' > '), status: result.status, expected: test.expectedStatus,
      duration: result.duration, errors: result.errors.map(error => error.message || String(error)),
    }) + '\n');
  }
  onEnd(result) {
    fs.appendFileSync(progress, JSON.stringify({ event: 'end', status: result.status, time: new Date().toISOString() }) + '\n');
  }
};
