const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const video = path.join(root, 'REVO-LAB/test-results/revo/videos/revo-007/revo-007-interactive-demo.webm');
const ffmpeg = path.join(__dirname, 'playwright-browsers/ffmpeg-1011/ffmpeg-win64.exe');
const firstFrame = path.join(root, 'outputs/validation/qa19-video-first-frame.webm');
const run = spawnSync(ffmpeg, ['-hide_banner', '-i', video, '-frames:v', '1', '-c:v', 'vp8', '-threads', '1', '-f', 'webm', '-y', firstFrame], { encoding: 'utf8', windowsHide: true });
const metadata = run.stderr;
if (run.status !== 0 || !/Video:.*1440x900/.test(metadata) || !/frame=\s*1/.test(metadata)) throw new Error(metadata || 'Video decode failed');
const result = { file: video, bytes: fs.statSync(video).size, modifiedAt: fs.statSync(video).mtime.toISOString(),
  width: 1440, height: 900, firstFrameDecode: 'PASS', status: run.status, metadata };
fs.writeFileSync(path.join(root, 'outputs/validation/qa19-video.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ width: 1440, height: 900, bytes: result.bytes, firstFrameDecode: result.firstFrameDecode }));
