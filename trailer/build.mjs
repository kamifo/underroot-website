// Run node trailer/build.mjs before serving a checkout locally.
// The browser receives a single fast-start MP4 and can seek with HTTP ranges.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const parts = Array.from({length: 9}, (_, i) =>
  readFileSync(new URL('./tr03-' + i + '.part', import.meta.url))
);
const video = Buffer.concat(parts);
const expected = '83f33885a0adffd8fc4a34c48ebca70e779f0f7160fea964ba553dbaf723a764';
if (createHash('sha256').update(video).digest('hex') !== expected) {
  throw new Error('Trailer integrity check failed');
}
writeFileSync(new URL('../assets/flagship/trailer-tr03.mp4', import.meta.url), video);
