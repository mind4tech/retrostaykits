const sharp = require('sharp');

async function testPhotorealCredenza() {
  console.log('1. Loading room base and photoreal console patch...');
  const { data: baseData, info: baseInfo } = await sharp('src/assets/images/family_game_room_1793407849451.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const bw = baseInfo.width;
  const bh = baseInfo.height;

  // Scale the console unit crop to fit the credenza shelf perfectly
  // Target width ~ 205px
  const targetW = 205;
  const targetH = Math.round((320 / 680) * targetW); // ~96px

  const patchBuf = await sharp('src/assets/images/crop_fb9_console_unit.jpg')
    .resize(targetW, targetH)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pw = patchBuf.info.width;
  const ph = patchBuf.info.height;
  const pData = patchBuf.data;

  // Position on credenza in full image:
  // Replacing books (x: 110-220) and NES (x: 220-320)
  // Centered at x ~ 125, y ~ 572
  const placeX = 125;
  const placeY = 572;

  // Create feathered alpha mask for the patch:
  // Feather 10px on left, 12px on right, 8px on top, 10px on bottom
  const featheredPatch = Buffer.alloc(pw * ph * 4);

  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const pIdx = (y * pw + x) * 3;
      const outIdx = (y * pw + x) * 4;

      let wX = 1;
      if (x < 12) wX = x / 12;
      else if (x > pw - 14) wX = (pw - x) / 14;

      let wY = 1;
      if (y < 8) wY = y / 8;
      else if (y > ph - 10) wY = (ph - y) / 10;

      let alpha = Math.max(0, Math.min(1, wX * wY));
      // smoothstep
      alpha = alpha * alpha * (3 - 2 * alpha);

      featheredPatch[outIdx] = pData[pIdx];
      featheredPatch[outIdx + 1] = pData[pIdx + 1];
      featheredPatch[outIdx + 2] = pData[pIdx + 2];
      featheredPatch[outIdx + 3] = Math.round(alpha * 255);
    }
  }

  const patchPng = await sharp(featheredPatch, {
    raw: { width: pw, height: ph, channels: 4 }
  }).png().toBuffer();

  // Test composite on credenza
  const testCredenza = await sharp('src/assets/images/family_game_room_1793407849451.jpg')
    .composite([
      { input: patchPng, left: placeX, top: placeY }
    ])
    .extract({ left: 60, top: 540, width: 320, height: 180 })
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_test_photoreal_credenza.jpg');

  console.log('Saved crop_test_photoreal_credenza.jpg');
}

testPhotorealCredenza().catch(console.error);
