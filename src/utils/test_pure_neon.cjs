const sharp = require('sharp');

async function testPureNeonOnWall() {
  const { data, info } = await sharp('src/assets/images/crop_neon_game_den.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;

  // 1. Create a clean wall base for this entire crop
  const cleanWall = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 3;
      const topIdx = (2 * width + x) * channels;
      const botIdx = (Math.min(height - 1, 140) * width + x) * channels;
      const t = y / height;
      cleanWall[idx] = Math.round(data[topIdx] * (1 - t) + data[botIdx] * t);
      cleanWall[idx + 1] = Math.round(data[topIdx + 1] * (1 - t) + data[botIdx + 1] * t);
      cleanWall[idx + 2] = Math.round(data[topIdx + 2] * (1 - t) + data[botIdx + 2] * t);
    }
  }

  // 2. Extract ONLY the neon light emission
  const neonEmission = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const outIdx = (y * width + x) * 4;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const diffR = Math.max(0, r - 35);
      const diffG = Math.max(0, g - 35);
      const diffB = Math.max(0, b - 35);
      const brightness = Math.max(diffR, diffG, diffB);

      const insideSign = (x >= 15 && x <= 255 && y >= 10 && y <= 118);

      if (insideSign && brightness > 30) {
        neonEmission[outIdx] = Math.min(255, Math.round(diffR * 1.3));
        neonEmission[outIdx + 1] = Math.min(255, Math.round(diffG * 1.3));
        neonEmission[outIdx + 2] = Math.min(255, Math.round(diffB * 1.3));
        neonEmission[outIdx + 3] = Math.min(255, Math.round(brightness * 1.6));
      } else {
        neonEmission[outIdx] = 0;
        neonEmission[outIdx + 1] = 0;
        neonEmission[outIdx + 2] = 0;
        neonEmission[outIdx + 3] = 0;
      }
    }
  }

  const bloomSvg = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gameGlow" cx="35%" cy="40%" r="35%">
          <stop offset="0%" stop-color="#FF8C22" stop-opacity="0.38" />
          <stop offset="60%" stop-color="#FF6B00" stop-opacity="0.15" />
          <stop offset="100%" stop-color="#FF6B00" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="denGlow" cx="68%" cy="45%" r="32%">
          <stop offset="0%" stop-color="#00E5FF" stop-opacity="0.35" />
          <stop offset="60%" stop-color="#0099FF" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#0099FF" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#gameGlow)" />
      <rect width="100%" height="100%" fill="url(#denGlow)" />
    </svg>
  `);

  const wallBuf = await sharp(cleanWall, { raw: { width, height, channels: 3 } })
    .jpeg({ quality: 98 })
    .toBuffer();

  const neonPng = await sharp(neonEmission, { raw: { width, height, channels: 4 } })
    .png()
    .toBuffer();

  await sharp(wallBuf)
    .composite([
      { input: bloomSvg, blend: 'screen' },
      { input: neonPng, blend: 'screen' }
    ])
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_pure_neon_wall.jpg');

  console.log('Saved crop_pure_neon_wall.jpg');
}

testPureNeonOnWall().catch(console.error);
