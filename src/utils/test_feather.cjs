const sharp = require('sharp');

async function testFeatheredPlacement() {
  const { data: base, info } = await sharp('src/assets/images/crop_console_area.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const cleaned = Buffer.from(base);

  // Inpaint the NES top wall area (y: 30 to 52, x: 50 to 160)
  for (let y = 30; y <= 52; y++) {
    for (let x = 50; x <= 160; x++) {
      const idx = (y * width + x) * channels;
      const r = base[idx], g = base[idx+1], b = base[idx+2];
      if (r > 120 && g > 115 && b > 110) {
        const sIdx = (22 * width + x) * channels;
        const falloff = 1 - ((y - 22) / 30) * 0.05;
        cleaned[idx] = Math.round(base[sIdx] * falloff);
        cleaned[idx+1] = Math.round(base[sIdx+1] * falloff);
        cleaned[idx+2] = Math.round(base[sIdx+2] * falloff);
      }
    }
  }

  // Inpaint the controller (x: 165 to 215, y: 65 to 95)
  for (let y = 65; y <= 96; y++) {
    for (let x = 165; x <= 215; x++) {
      const idx = (y * width + x) * channels;
      const r = base[idx], g = base[idx+1], b = base[idx+2];
      if (r > 70 && g > 65 && b > 60) {
        const seamY = 54 + ((x - 42) / 174) * 6;
        const depth = (y - seamY) / (104 - seamY);
        cleaned[idx] = Math.round(34 + depth * 18);
        cleaned[idx+1] = Math.round(31 + depth * 18);
        cleaned[idx+2] = Math.round(28 + depth * 17);
      }
    }
  }

  // Inpaint front of NES (x: 45 to 145, y: 55 to 102)
  for (let y = 55; y <= 102; y++) {
    for (let x = 45; x <= 145; x++) {
      const idx = (y * width + x) * channels;
      const r = base[idx], g = base[idx+1], b = base[idx+2];
      if (r > 65 && g > 60 && b > 55) {
        const seamY = 51 + ((x - 42) / 174) * 6;
        const depth = Math.max(0, Math.min(1, (y - seamY) / (104 - seamY)));
        cleaned[idx] = Math.round(28 + depth * 18);
        cleaned[idx+1] = Math.round(26 + depth * 17);
        cleaned[idx+2] = Math.round(24 + depth * 16);
      }
    }
  }

  const cleanedBuf = await sharp(cleaned, { raw: { width, height, channels } })
    .jpeg({ quality: 95 })
    .toBuffer();

  const atariWidth = 125;
  const atariBuf = await sharp('src/assets/images/atari_clean_final.png')
    .resize(atariWidth)
    .png()
    .toBuffer();
  const atariMeta = await sharp(atariBuf).metadata();

  const shadowSvg = Buffer.from(`
    <svg width="${atariWidth + 30}" height="28" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="s" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#000000" stop-opacity="0.9" />
          <stop offset="50%" stop-color="#000000" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="${(atariWidth + 30)/2}" cy="14" rx="${atariWidth * 0.45}" ry="7" fill="url(#s)" />
    </svg>
  `);

  const atariX = 48;
  const atariY = 43;

  await sharp(cleanedBuf)
    .composite([
      { input: shadowSvg, left: atariX - 15, top: atariY + atariMeta.height - 12 },
      { input: atariBuf, left: atariX, top: atariY }
    ])
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_feathered_test.jpg');

  console.log('Saved crop_feathered_test.jpg');
}

testFeatheredPlacement().catch(console.error);
