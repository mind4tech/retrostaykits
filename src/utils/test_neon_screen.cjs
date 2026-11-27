const sharp = require('sharp');

async function testNeonScreen() {
  // 1. Get pristine clean wall crop from family_game_room_1793407849451.jpg
  const cleanWallBuf = await sharp('src/assets/images/family_game_room_1793407849451.jpg')
    .extract({ left: 60, top: 85, width: 280, height: 160 })
    .jpeg({ quality: 98 })
    .toBuffer();

  // 2. Extract neon tube light emission from crop_neon_game_den.jpg
  const { data, info } = await sharp('src/assets/images/crop_neon_game_den.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  // We want ONLY the light of the neon tubes and their glow
  // The black backing has brightness < 60
  // Everything above that is neon light
  const lightMap = Buffer.alloc(width * height * 3);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const outIdx = (y * width + x) * 3;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Remove the black plate background baseline (~ rgb(32, 32, 34))
      const diffR = Math.max(0, r - 36);
      const diffG = Math.max(0, g - 36);
      const diffB = Math.max(0, b - 36);
      const brightness = Math.max(diffR, diffG, diffB);

      // Only inside the sign bounds
      const insideSign = (x >= 14 && x <= 256 && y >= 10 && y <= 118);

      if (insideSign && brightness > 25) {
        // Boost saturation and vibrancy of the neon tubes
        // Orange boost
        if (diffR > diffB + 20) {
          lightMap[outIdx] = Math.min(255, Math.round(diffR * 1.35));
          lightMap[outIdx + 1] = Math.min(255, Math.round(diffG * 1.2));
          lightMap[outIdx + 2] = Math.min(255, Math.round(diffB * 0.9));
        } else if (diffB > diffR + 15) {
          // Cyan boost
          lightMap[outIdx] = Math.min(255, Math.round(diffR * 0.9));
          lightMap[outIdx + 1] = Math.min(255, Math.round(diffG * 1.25));
          lightMap[outIdx + 2] = Math.min(255, Math.round(diffB * 1.4));
        } else {
          // White core
          lightMap[outIdx] = Math.min(255, Math.round(diffR * 1.2));
          lightMap[outIdx + 1] = Math.min(255, Math.round(diffG * 1.2));
          lightMap[outIdx + 2] = Math.min(255, Math.round(diffB * 1.2));
        }
      } else {
        lightMap[outIdx] = 0;
        lightMap[outIdx + 1] = 0;
        lightMap[outIdx + 2] = 0;
      }
    }
  }

  // Also add warm ambient wall glow directly behind the letters
  const ambientGlowSvg = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="og" cx="36%" cy="40%" r="35%">
          <stop offset="0%" stop-color="#FF7A00" stop-opacity="0.45" />
          <stop offset="65%" stop-color="#FF5500" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#FF5500" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="cg" cx="70%" cy="46%" r="32%">
          <stop offset="0%" stop-color="#00D4FF" stop-opacity="0.4" />
          <stop offset="65%" stop-color="#0088FF" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#0088FF" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#og)" />
      <rect width="100%" height="100%" fill="url(#cg)" />
    </svg>
  `);

  const lightBuf = await sharp(lightMap, { raw: { width, height, channels: 3 } })
    .jpeg({ quality: 98 })
    .toBuffer();

  const finalNeonCrop = await sharp(cleanWallBuf)
    .composite([
      { input: ambientGlowSvg, blend: 'screen' },
      { input: lightBuf, blend: 'screen' }
    ])
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_neon_screen_result.jpg');

  console.log('Saved crop_neon_screen_result.jpg');
}

testNeonScreen().catch(console.error);
