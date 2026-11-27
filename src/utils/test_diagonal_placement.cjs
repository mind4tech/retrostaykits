const sharp = require('sharp');

async function testDiagonalPlacement() {
  const { data: base, info } = await sharp('src/assets/images/crop_console_area.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const cleaned = Buffer.from(base);

  // 1. Inpaint wall where NES lid was
  for (let y = 25; y <= 54; y++) {
    for (let x = 40; x <= 168; x++) {
      const idx = (y * width + x) * channels;
      const r = base[idx], g = base[idx + 1], b = base[idx + 2];
      const seamY = 51 + ((x - 40) / 128) * 4.5;
      if (y < seamY && r > 70 && g > 65 && b > 60) {
        const sampleCY = Math.min(22, Math.max(12, Math.round(y - 20)));
        const sIdx = (sampleCY * width + x) * channels;
        const shadow = 1 - ((y - 18) / (seamY - 18)) * 0.05;
        cleaned[idx] = Math.round(base[sIdx] * shadow);
        cleaned[idx + 1] = Math.round(base[sIdx + 1] * shadow);
        cleaned[idx + 2] = Math.round(base[sIdx + 2] * shadow);
      }
    }
  }

  // 2. Inpaint controller area
  for (let y = 48; y <= 76; y++) {
    for (let x = 168; x <= 218; x++) {
      const idx = (y * width + x) * channels;
      const r = base[idx], g = base[idx + 1], b = base[idx + 2];
      const seamY = 54 + ((x - 40) / 180) * 4;
      if (r > 38 && g > 32 && b > 22) {
        let weightX = 1;
        if (x < 172) weightX = (x - 168) / 4;
        else if (x > 214) weightX = (218 - x) / 4;
        let weightY = 1;
        if (y < 50) weightY = (y - 48) / 2;
        else if (y > 73) weightY = (76 - y) / 3;
        const weight = Math.max(0, Math.min(1, weightX * weightY));

        let targetR, targetG, targetB;
        if (y < seamY) {
          const sIdx = (22 * width + x) * channels;
          targetR = base[sIdx]; targetG = base[sIdx + 1]; targetB = base[sIdx + 2];
        } else {
          const depth = (y - seamY) / (76 - seamY);
          const lamp = ((x - 168) / 50) * 10;
          targetR = Math.round(20 + depth * 12 + lamp);
          targetG = Math.round(19 + depth * 11 + lamp * 0.9);
          targetB = Math.round(18 + depth * 10 + lamp * 0.8);
        }
        cleaned[idx] = Math.round(base[idx] * (1 - weight) + targetR * weight);
        cleaned[idx + 1] = Math.round(base[idx + 1] * (1 - weight) + targetG * weight);
        cleaned[idx + 2] = Math.round(base[idx + 2] * (1 - weight) + targetB * weight);
      }
    }
  }

  const cleanedBuf = await sharp(cleaned, { raw: { width, height, channels } })
    .jpeg({ quality: 98 })
    .toBuffer();

  // Rotate Atari console by -9.8 degrees (parallel to TV bottom edge)
  const atariRotated = await sharp('src/assets/images/atari_perfect_isolated.png')
    .rotate(-9.8, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .trim()
    .resize(118)
    .png()
    .toBuffer();

  const atariMeta = await sharp(atariRotated).metadata();

  // Shadow rotated to match
  const shadowSvg = Buffer.from(`
    <svg width="${atariMeta.width + 30}" height="32" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="dsh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#020202" stop-opacity="0.95" />
          <stop offset="55%" stop-color="#020202" stop-opacity="0.5" />
          <stop offset="100%" stop-color="#020202" stop-opacity="0" />
        </radialGradient>
      </defs>
      <g transform="rotate(-9.8 ${(atariMeta.width + 30)/2} 16)">
        <ellipse cx="${(atariMeta.width + 30)/2}" cy="16" rx="${atariMeta.width * 0.44}" ry="6.5" fill="url(#dsh)" />
      </g>
    </svg>
  `);

  const atariX = 52;
  const atariY = 38;

  await sharp(cleanedBuf)
    .composite([
      { input: shadowSvg, left: atariX - 15, top: atariY + atariMeta.height - 18 },
      { input: atariRotated, left: atariX, top: atariY }
    ])
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_diagonal_test.jpg');

  console.log('Saved crop_diagonal_test.jpg');
}

testDiagonalPlacement().catch(console.error);
