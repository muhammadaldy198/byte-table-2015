// Top-10 word frequency in one byte scan.
// Open-addressing hash table with exact byte comparison,
// so hash-collision pairs and words like constructor are
// counted correctly. No per-word allocation until the
// top ten are materialised.

// Node standard library only.
import * as fs from 'node:fs';

const inp = process.env.MAKEFUN_INPUT_DIR || '/input';
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inp).find((f) => f.endsWith('.in'))!;
const buf = fs.readFileSync(`${inp}/${name}`);

const cap = 1 << 17;
const mask = cap - 1;
const starts = new Int32Array(cap).fill(-1);
const lens = new Int32Array(cap);
const counts = new Int32Array(cap);

let i = 0;
const n = buf.length;
while (i < n) {
  while (i < n && buf[i] <= 32) i++;
  if (i >= n) break;
  const s = i;
  let h = 0;
  while (i < n && buf[i] > 32) {
    h = (h * 31 + buf[i]) | 0;
    i++;
  }
  const len = i - s;
  let slot = h & mask;
  for (;;) {
    if (starts[slot] === -1) {
      starts[slot] = s;
      lens[slot] = len;
      counts[slot] = 1;
      break;
    }
    if (lens[slot] === len) {
      let eq = true;
      const os = starts[slot];
      for (let k = 0; k < len; k++) {
        if (buf[os + k] !== buf[s + k]) {
          eq = false;
          break;
        }
      }
      if (eq) {
        counts[slot]++;
        break;
      }
    }
    slot = (slot + 1) & mask;
  }
}

const rows: Array<[number, string]> = [];
for (let s = 0; s < cap; s++) {
  if (starts[s] !== -1) {
    rows.push([counts[s], buf.toString('latin1', starts[s], starts[s] + lens[s])]);
  }
}
// Count descending, ties lexicographic ascending.
rows.sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1));

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(
  `${out}/${name.slice(0, -3)}.out`,
  rows.slice(0, 10).map((r) => `${r[1]} ${r[0]}`).join('\n') + (rows.length ? '\n' : ''),
);
