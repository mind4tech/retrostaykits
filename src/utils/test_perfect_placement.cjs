const sharp = require('sharp');

async function testPlacement() {
  const { data: base, info } = await sharp('src/assets/images/crop_console_area.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const cleaned = Buffer.from(base);

  // 1. Thorough inpaint of entire old NES and controller area:
  // x from 38 to 216, y from 26 to 102
  for (let y = 26; y <= 102; y++) {
    for (let x = 38; x <= 216; x++) {
      const idx = (y * width + x) * channels;
      const seamY = 50 + ((x - 38) / 178) * 5.5;

      if (y < seamY) {
        // Wall: sample from y = 14-20
        const sampleY = Math.min(22, Math.max(10, Math.round(y - 20)));
        const sIdx = (sampleY * width + x) * channels;
        const grad = 1 - ((y - 12) / (seamY - 12)) * 0.05;
        cleaned[idx] = Math.round(base[sIdx] * grad);
        cleaned[idx+1] = Math.round(base[sIdx+1] * grad);
        cleaned[idx+2] = Math.round(base[sIdx+2] * grad);
      } else {
        // Credenza top shelf
        const depth = (y - seamY) / (102 - seamY);
        const lamp = ((x - 38) / 178) * 16;
        cleaned[idx] = Math.round(26 + depth * 16 + lamp);
        cleaned[idx+1] = Math.round(24 + depth * 15 + lamp * 0.9);
        cleaned[idx+2] = Math.round(22 + depth * 14 + lamp * 0.8);
      }
    }
  }

  const cleanedBuf = await sharp(cleaned, { raw: { width, height, channels } })
    .jpeg({ quality: 98 })
    .toBuffer();

  // Atari console size: 114px width
  const atariWidth = 114;
  const atariBuf = await sharp('src/assets/images/atari_perfect_isolated.png')
    .resize(atariWidth)
    .png()
    .toBuffer();
  const atariMeta = await sharp(atariBuf).metadata();

  // Shadow SVG
  const shadowSvg = Buffer.from(`
    <svg width="${atariWidth + 24}" height="20" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#050505" stop-opacity="0.95" />
          <stop offset="50%" stop-color="#050505" stop-opacity="0.5" />
          <stop offset="100%" stop-color="#050505" stop-opacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="${(atariWidth + 24)/2}" cy="10" rx="${atariWidth * 0.45}" ry="6" fill="url(#sh)" />
    </svg>
  `);

  // Position: centered on shelf, sitting naturally on top of wood
  const atariX = 64;
  const atariY = 36;

  await sharp(cleanedBuf)
    .composite([
      { input: shadowSvg, left: atariX - 12, top: atariY + atariMeta.height - 8 },
      { input: atariBuf, left: atariX, top: atariY }
    ])
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_perfect_placement.jpg');

  console.log('Saved crop_perfect_placement.jpg');
}

testPlacement().catch(console.error);
