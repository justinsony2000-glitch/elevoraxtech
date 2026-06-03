import sharp from "sharp";
import { readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const inputPath = join(root, "src/assets/elevorax_text.png");

const { data, info } = await sharp(inputPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const src = new Uint8ClampedArray(data);

function isBackground(r, g, b, a) {
  const avg = (r + g + b) / 3;
  if (a < 8) return true;
  // Cream / off-white (#f5f3ec and neighbors)
  if (avg > 232 && r > 220 && g > 215 && b > 205) return true;
  if (r > 200 && g > 195 && b > 185 && Math.abs(r - g) < 28 && Math.abs(g - b) < 35 && avg > 205)
    return true;
  return false;
}

function isBrandGreen(r, g, b) {
  // Neon green in logo
  if (g > 140 && g > r + 25 && g > b + 15) return true;
  if (g > 100 && r < 100 && b < 120 && g > r + 40) return true;
  return false;
}

function processDarkOnTransparent() {
  const out = new Uint8ClampedArray(src.length);
  out.set(src);
  for (let i = 0; i < out.length; i += 4) {
    const r = out[i],
      g = out[i + 1],
      b = out[i + 2],
      a = out[i + 3];
    if (isBackground(r, g, b, a)) {
      out[i + 3] = 0;
      continue;
    }
    // Stray bright-green noise on near-black (artifact): zero if very dark with odd green spike
    if (r < 40 && g < 80 && b < 40 && g > r + 15 && !isBrandGreen(r, g, b)) {
      out[i + 3] = 0;
      continue;
    }
    out[i + 3] = 255;
  }
  return Buffer.from(out);
}

function processWhiteOnTransparent(darkBuf) {
  const d = new Uint8ClampedArray(darkBuf);
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a === 0) continue;
    const r = d[i],
      g = d[i + 1],
      b = d[i + 2];
    if (isBrandGreen(r, g, b)) continue;
    d[i] = 255;
    d[i + 1] = 255;
    d[i + 2] = 255;
  }
  return Buffer.from(d);
}

const darkBuf = processDarkOnTransparent();
const lightBuf = processWhiteOnTransparent(darkBuf);

async function saveTrimmed(buf, outPath) {
  const png = await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
  await sharp(png).trim().png({ compressionLevel: 9 }).toFile(outPath);
}

await saveTrimmed(darkBuf, join(root, "src/assets/elevorax_text.png"));
await saveTrimmed(lightBuf, join(root, "src/assets/elevorax_text_footer.png"));

console.log("Wrote elevorax_text.png (transparent + dark) and elevorax_text_footer.png (transparent + white)");
