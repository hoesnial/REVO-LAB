const fs = require('node:fs');
const path = require('node:path');
module.exports = class Reporter {
  constructor() { this.file = path.join(__dirname, '../outputs/validation', `qa19-${process.env.REVO_QA_LABEL}-progress.jsonl`); }
  append(value) { fs.appendFileSync(this.file, JSON.stringify(value) + '\n'); }
  onBegin(_config, suite) { fs.writeFileSync(this.file, ''); this.append({ event: 'begin', tests: suite.allTests().length, time: new Date().toISOString(), inventory: suite.allTests().map(test => ({ file: path.basename(test.location.file), title: test.title })) }); }
  onTestEnd(test, result) { this.append({ event: 'test', id: test.id, file: path.basename(test.location.file), line: test.location.line, title: test.title, status: result.status, duration: result.duration, errors: result.errors.map(x => x.message ?? x.stack), errorDetails: result.errors, attachments: result.attachments }); }
  onEnd(result) { this.append({ event: 'end', status: result.status, time: new Date().toISOString() }); }
};
