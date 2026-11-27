const sharp = require('sharp');

async function testCleanFlashback() {
  console.log('1. Loading base hero...');
  const { data: base, info } = await sharp('src/assets/images/family_game_den_atari_fb9.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width: bw, height: bh, channels } = info;
  const out = Buffer.from(base);

  // 1. Inpaint the cartridge and wires in the wall above seam
  // Area: x from 240 to 305, y from 515 to 552
  for (let y = 515; y <= 552; y++) {
    for (let x = 240; x <= 305; x++) {
      const idx = (y * bw + x) * channels;
      // sample from wall at y = 508
      const sIdx = (508 * bw + x) * channels;
      const u = (y - 508) / (552 - 508);
      const shadow = 1 - u * 0.03;
      out[idx] = Math.round(base[sIdx] * shadow);
      out[idx + 1] = Math.round(base[sIdx + 1] * shadow);
      out[idx + 2] = Math.round(base[sIdx + 2] * shadow);
    }
  }

  // 2. Prepare the authentic Atari Flashback 9 unit
  // Size: width = 150, height = Math.round((280/660) * 150) = 64
  const targetW = 150;
  const targetH = Math.round((280 / 660) * targetW);

  const { data: pData, info: pInfo } = await sharp('src/assets/images/check_full_fb9_unit.jpg')
    .resize(targetW, targetH)
    .raw().toBuffer({ resolveWithObject: true });

  const pw = pInfo.width;
  const ph = pInfo.height;
  const feathered = Buffer.alloc(pw * ph * 4);

  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const inIdx = (y * pw + x) * 3;
      const outIdx = (y * pw + x) * 4;

      const r = pData[inIdx];
      const g = pData[inIdx + 1];
      const b = pData[inIdx + 2];

      // Feather weights
      let wX = 1;
      if (x < 5) wX = x / 5;
      else if (x > pw - 6) wX = (pw - x) / 6;

      let wY = 1;
      if (y < 4) wY = y / 4;
      else if (y > ph - 5) wY = (ph - y) / 5;

      // If upper wall area of patch
      let isUpperWall = false;
      if (y < ph * 0.22 && (x < pw * 0.18 || x > pw * 0.82)) {
        if (r > 100 && g > 80) isUpperWall = true;
      }

      let alpha = Math.max(0, Math.min(1, wX * wY));
      if (isUpperWall) alpha = 0;
      alpha = alpha * alpha * (3 - 2 * alpha);

      feathered[outIdx] = r;
      feathered[outIdx + 1] = g;
      feathered[outIdx + 2] = b;
      feathered[outIdx + 3] = Math.round(alpha * 255);
    }
  }

  const patchPng = await sharp(feathered, {
    raw: { width: pw, height: ph, channels: 4 }
  }).png().toBuffer();

  // Position: centered over the old console
  const placeX = 216;
  const placeY = 538;

  const fullComposed = await sharp(out, { raw: { width: bw, height: bh, channels } })
    .composite([{ input: patchPng, left: placeX, top: placeY }])
    .jpeg({ quality: 97 })
    .toBuffer();

  await sharp(fullComposed)
    .extract({ left: 160, top: 490, width: 250, height: 140 })
    .toFile('src/assets/images/check_clean_fb9_installed.jpg');

  console.log('Saved check_clean_fb9_installed.jpg');
}

testCleanFlashback().catch(console.error);
