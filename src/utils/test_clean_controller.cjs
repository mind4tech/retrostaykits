const sharp = require('sharp');

async function testCleanController() {
  const { data: base, info } = await sharp('src/assets/images/crop_console_area.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const cleaned = Buffer.from(base);

  // 1. Clean wall above credenza seam where NES lid was (x: 40 to 168, y: 25 to 54)
  for (let y = 25; y <= 54; y++) {
    for (let x = 40; x <= 168; x++) {
      const idx = (y * width + x) * channels;
      const r = base[idx], g = base[idx + 1], b = base[idx + 2];
      const seamY = 51 + ((x - 40) / 128) * 4.5;

      if (y < seamY && r > 70 && g > 65 && b > 60) {
        const sampleY = Math.min(22, Math.max(12, Math.round(y - 20)));
        const sIdx = (sampleY * width + x) * channels;
        const shadow = 1 - ((y - 18) / (seamY - 18)) * 0.05;
        cleaned[idx] = Math.round(base[sIdx] * shadow);
        cleaned[idx + 1] = Math.round(base[sIdx + 1] * shadow);
        cleaned[idx + 2] = Math.round(base[sIdx + 2] * shadow);
      }
    }
  }

  // 2. Clean the controller area (x: 168 to 218, y: 48 to 75)
  for (let y = 48; y <= 75; y++) {
    for (let x = 168; x <= 218; x++) {
      const idx = (y * width + x) * channels;
      const r = base[idx], g = base[idx + 1], b = base[idx + 2];
      const seamY = 54 + ((x - 40) / 180) * 4;

      // Only inpaint pixels that are part of the controller (light plastic/labels/buttons)
      if (r > 40 && g > 35 && b > 25) {
        if (y < seamY) {
          // Wall
          const sIdx = (22 * width + x) * channels;
          cleaned[idx] = base[sIdx];
          cleaned[idx + 1] = base[sIdx + 1];
          cleaned[idx + 2] = base[sIdx + 2];
        } else {
          // Credenza shelf: dark wood with subtle lamp warmth
          const depth = (y - seamY) / (75 - seamY);
          const lamp = ((x - 168) / 50) * 8;
          cleaned[idx] = Math.round(20 + depth * 12 + lamp);
          cleaned[idx + 1] = Math.round(19 + depth * 11 + lamp * 0.9);
          cleaned[idx + 2] = Math.round(18 + depth * 10 + lamp * 0.8);
        }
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
    .toFile('src/assets/images/crop_clean_ctrl_test.jpg');

  console.log('Saved crop_clean_ctrl_test.jpg');
}

testCleanController().catch(console.error);
