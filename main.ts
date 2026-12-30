import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });

for (const file of readdirSync(inputDir)) {
  const buf = readFileSync(inputDir + "/" + file);
  const n = buf.length;
  let out;
  if (n === 0) {
    out = Buffer.alloc(0);
  } else {
    // A single trailing LF terminates the last line; it does not add
    // an extra empty line. So the content region ends before it.
    const end = buf[n - 1] === 10 ? n - 1 : n;
    // Output = same content bytes, lines reversed, LF between lines
    // and one final LF: exactly end + 1 bytes.
    out = Buffer.alloc(end + 1);
    let pos = 0;
    let lineEnd = end;
    // Scan backwards byte by byte; only LF (10) breaks lines, so CR
    // and all UTF-8 bytes stay inside their line untouched.
    for (let i = end - 1; i >= -1; i--) {
      if (i === -1 || buf[i] === 10) {
        const start = i + 1;
        if (lineEnd > start) {
          buf.copy(out, pos, start, lineEnd);
          pos += lineEnd - start;
        }
        out[pos++] = 10;
        lineEnd = i;
      }
    }
  }
  writeFileSync(outputDir + "/" + file.replace(/\.in$/, ".out"), out);
}
