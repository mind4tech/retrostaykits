const sharp = require('sharp');

async function testSmartInpaint() {
  const { data: base, info } = await sharp('src/assets/images/crop_console_area.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const cleaned = Buffer.from(base);

  // NES & controller bounds:
  // x: 38 to 210, y: 35 to 102
  for (let y = 35; y <= 102; y++) {
    for (let x = 38; x <= 210; x++) {
      const idx = (y * width + x) * channels;
      const r = base[idx];
      const g = base[idx + 1];
      const b = base[idx + 2];

      const seamY = 51 + ((x - 38) / 172) * 5.5;

      if (y < seamY) {
        // Wall region
        // NES top lid is light gray (r > 100, g > 95, b > 90)
        if (r > 105 && g > 100 && b > 95) {
          const sampleY = Math.min(24, Math.max(12, Math.round(y - 22)));
          const sIdx = (sampleY * width + x) * channels;
          const shadow = 1 - ((y - 15) / (seamY - 15)) * 0.05;
          cleaned[idx] = Math.round(base[sIdx] * shadow);
          cleaned[idx + 1] = Math.round(base[sIdx + 1] * shadow);
          cleaned[idx + 2] = Math.round(base[sIdx + 2] * shadow);
        }
      } else {
        // Credenza top shelf
        // Replace old NES front face and controller plastic
        const isNESOrCtrl = (r > 42 && g > 38 && b > 34);
        if (isNESOrCtrl) {
          const depth = (y - seamY) / (102 - seamY);
          const lamp = (x / width) * 12;
          cleaned[idx] = Math.round(22 + depth * 14 + lamp);
          cleaned[idx + 1] = Math.round(20 + depth * 13 + lamp * 0.9);
          cleaned[idx + 2] = Math.round(18 + depth * 12 + lamp * 0.8);
        }
      }
    }
  }

  const cleanedBuf = await sharp(cleaned, { raw: { width, height, channels } })
    .jpeg({ quality: 98 })
    .toBuffer();

  const atariWidth = 114;
  const atariBuf = await sharp('src/assets/images/atari_perfect_isolated.png')
    .resize(atariWidth)
    .png()
    .toBuffer();
  const atariMeta = await sharp(atariBuf).metadata();

  const shadowSvg = Buffer.from(`
    <svg width="${atariWidth + 24}" height="22" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#020202" stop-opacity="0.95" />
          <stop offset="55%" stop-color="#020202" stop-opacity="0.5" />
          <stop offset="100%" stop-color="#020202" stop-opacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="${(atariWidth + 24)/2}" cy="11" rx="${atariWidth * 0.44}" ry="6" fill="url(#sh)" />
    </svg>
  `);

  const atariX = 64;
  const atariY = 36;

  await sharp(cleanedBuf)
    .composite([
      { input: shadowSvg, left: atariX - 12, top: atariY + atariMeta.height - 8 },
      { input: atariBuf, left: atariX, top: atariY }
    ])
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_smart_inpaint.jpg');

  console.log('Saved crop_smart_inpaint.jpg');
}

testSmartInpaint().catch(console.error);
