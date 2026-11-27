const sharp = require('sharp');

async function testMinimalInpaint() {
  const { data: base, info } = await sharp('src/assets/images/crop_console_area.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const cleaned = Buffer.from(base);

  // 1. Wall inpaint above credenza (only where old NES top stuck up above seam)
  // x: 50 to 165, y: 30 to 52
  for (let y = 30; y <= 52; y++) {
    for (let x = 50; x <= 165; x++) {
      const idx = (y * width + x) * channels;
      const r = base[idx], g = base[idx + 1], b = base[idx + 2];
      const seamY = 50 + ((x - 50) / 115) * 4;

      if (y < seamY && r > 105 && g > 100 && b > 90) {
        // Sample wall above it
        const sIdx = (22 * width + x) * channels;
        const shadow = 1 - ((y - 20) / (seamY - 20)) * 0.05;
        cleaned[idx] = Math.round(base[sIdx] * shadow);
        cleaned[idx + 1] = Math.round(base[sIdx + 1] * shadow);
        cleaned[idx + 2] = Math.round(base[sIdx + 2] * shadow);
      }
    }
  }

  // 2. Erase the controller on the right (x: 168 to 212, y: 68 to 88)
  // Inpaint with smooth local credenza texture
  for (let y = 68; y <= 88; y++) {
    for (let x = 168; x <= 212; x++) {
      const idx = (y * width + x) * channels;
      const r = base[idx], g = base[idx + 1], b = base[idx + 2];

      // Controller plastic
      if (r > 38 && g > 30 && b > 20) {
        // Sample credenza wood grain from clean area nearby (y = 92, x = x)
        const sIdx = (92 * width + x) * channels;
        // Fade slightly with y
        const factor = 1 - ((92 - y) / 24) * 0.25;
        cleaned[idx] = Math.round(base[sIdx] * factor);
        cleaned[idx + 1] = Math.round(base[sIdx + 1] * factor);
        cleaned[idx + 2] = Math.round(base[sIdx + 2] * factor);
      }
    }
  }

  const cleanedBuf = await sharp(cleaned, { raw: { width, height, channels } })
    .jpeg({ quality: 98 })
    .toBuffer();

  const atariWidth = 118;
  const atariBuf = await sharp('src/assets/images/atari_perfect_isolated.png')
    .resize(atariWidth)
    .png()
    .toBuffer();
  const atariMeta = await sharp(atariBuf).metadata();

  const shadowSvg = Buffer.from(`
    <svg width="${atariWidth + 24}" height="20" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#020202" stop-opacity="0.95" />
          <stop offset="55%" stop-color="#020202" stop-opacity="0.5" />
          <stop offset="100%" stop-color="#020202" stop-opacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="${(atariWidth + 24)/2}" cy="10" rx="${atariWidth * 0.44}" ry="6" fill="url(#sh)" />
    </svg>
  `);

  const atariX = 46;
  const atariY = 38;

  await sharp(cleanedBuf)
    .composite([
      { input: shadowSvg, left: atariX - 12, top: atariY + atariMeta.height - 8 },
      { input: atariBuf, left: atariX, top: atariY }
    ])
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_minimal_inpaint.jpg');

  console.log('Saved crop_minimal_inpaint.jpg');
}

testMinimalInpaint().catch(console.error);
