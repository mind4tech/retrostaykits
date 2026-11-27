const sharp = require('sharp');

async function testMinimalInpaintV2() {
  const { data: base, info } = await sharp('src/assets/images/crop_console_area.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const cleaned = Buffer.from(base);

  // 1. Clean wall above credenza seam where NES lid was (x: 40 to 168, y: 25 to 52)
  for (let y = 25; y <= 52; y++) {
    for (let x = 40; x <= 168; x++) {
      const idx = (y * width + x) * channels;
      const r = base[idx], g = base[idx + 1], b = base[idx + 2];
      const seamY = 50 + ((x - 40) / 128) * 4.5;

      if (y < seamY) {
        // If not already pure wall (NES gray or shadow)
        if (r > 70 && g > 65 && b > 60) {
          const sampleY = Math.min(22, Math.max(12, Math.round(y - 20)));
          const sIdx = (sampleY * width + x) * channels;
          const shadow = 1 - ((y - 18) / (seamY - 18)) * 0.05;
          cleaned[idx] = Math.round(base[sIdx] * shadow);
          cleaned[idx + 1] = Math.round(base[sIdx + 1] * shadow);
          cleaned[idx + 2] = Math.round(base[sIdx + 2] * shadow);
        }
      }
    }
  }

  // 2. Erase the NES controller completely (x: 168 to 220, y: 64 to 90)
  for (let y = 64; y <= 90; y++) {
    for (let x = 168; x <= 220; x++) {
      const idx = (y * width + x) * channels;
      // Calculate feathering on boundaries
      let wX = 1;
      if (x < 172) wX = (x - 168) / 4;
      else if (x > 216) wX = (220 - x) / 4;

      let wY = 1;
      if (y < 67) wY = (y - 64) / 3;
      else if (y > 87) wY = (90 - y) / 3;

      const weight = Math.max(0, Math.min(1, wX * wY));

      // Credenza wood surface color with lamp sheen
      const seamY = 54 + ((x - 40) / 180) * 5;
      const depth = (y - seamY) / (102 - seamY);
      const lamp = ((x - 168) / 52) * 10;
      
      const targetR = Math.round(26 + depth * 16 + lamp);
      const targetG = Math.round(24 + depth * 15 + lamp * 0.9);
      const targetB = Math.round(22 + depth * 14 + lamp * 0.8);

      cleaned[idx] = Math.round(base[idx] * (1 - weight) + targetR * weight);
      cleaned[idx + 1] = Math.round(base[idx + 1] * (1 - weight) + targetG * weight);
      cleaned[idx + 2] = Math.round(base[idx + 2] * (1 - weight) + targetB * weight);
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
    .toFile('src/assets/images/crop_minimal_v2.jpg');

  console.log('Saved crop_minimal_v2.jpg');
}

testMinimalInpaintV2().catch(console.error);
