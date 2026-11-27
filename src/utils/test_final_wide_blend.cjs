const sharp = require('sharp');

async function testFinalWideBlend() {
  const targetW = 250;
  const targetH = Math.round((350 / 790) * targetW); // ~111px

  const { data: patchRaw, info: patchInfo } = await sharp('src/assets/images/crop_wide_credenza_console.jpg')
    .resize(targetW, targetH)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pw = patchInfo.width;
  const ph = patchInfo.height;
  const feathered = Buffer.alloc(pw * ph * 4);

  // Feather 10px on all 4 edges for seamless transition
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const idx = (y * pw + x) * 3;
      const outIdx = (y * pw + x) * 4;

      let wX = 1;
      if (x < 12) wX = x / 12;
      else if (x > pw - 14) wX = (pw - x) / 14;

      let wY = 1;
      if (y < 8) wY = y / 8;
      else if (y > ph - 10) wY = (ph - y) / 10;

      let alpha = Math.max(0, Math.min(1, wX * wY));
      alpha = alpha * alpha * (3 - 2 * alpha); // smoothstep

      feathered[outIdx] = patchRaw[idx];
      feathered[outIdx + 1] = patchRaw[idx + 1];
      feathered[outIdx + 2] = patchRaw[idx + 2];
      feathered[outIdx + 3] = Math.round(alpha * 255);
    }
  }

  const patchPng = await sharp(feathered, {
    raw: { width: pw, height: ph, channels: 4 }
  }).png().toBuffer();

  const placeX = 98;
  const placeY = 570;

  const fullComposed = await sharp('src/assets/images/family_game_room_1793407849451.jpg')
    .composite([{ input: patchPng, left: placeX, top: placeY }])
    .jpeg({ quality: 98 })
    .toBuffer();

  await sharp(fullComposed)
    .extract({ left: 40, top: 540, width: 350, height: 180 })
    .toFile('src/assets/images/crop_verified_wide_blend.jpg');

  console.log('Saved crop_verified_wide_blend.jpg');
}

testFinalWideBlend().catch(console.error);
