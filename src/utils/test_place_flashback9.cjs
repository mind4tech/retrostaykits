const sharp = require('sharp');

async function testPlaceFlashback9() {
  console.log('1. Loading base hero image and FB9 unit crop...');
  const { data: base, info: bInfo } = await sharp('src/assets/images/family_game_den_atari_fb9.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width: bw, height: bh, channels } = bInfo;
  const out = Buffer.from(base);

  // Inpaint the cartridge sticking up into the wall:
  // x: 235 to 295, y: 512 to 542
  for (let y = 512; y <= 542; y++) {
    for (let x = 235; x <= 295; x++) {
      const idx = (y * bw + x) * channels;
      // sample from clean wall above at y = 505
      const sIdx = (505 * bw + x) * channels;
      const u = (y - 505) / (542 - 505);
      // subtle natural ambient shadow towards credenza seam
      const shadow = 1 - u * 0.04;
      out[idx] = Math.round(base[sIdx] * shadow);
      out[idx + 1] = Math.round(base[sIdx + 1] * shadow);
      out[idx + 2] = Math.round(base[sIdx + 2] * shadow);
    }
  }

  // 2. Prepare the authentic Atari Flashback 9 console from check_full_fb9_unit.jpg
  // Original is 660x280. We scale to compact size: target width ~ 138px, height ~ 58px
  const targetW = 138;
  const targetH = Math.round((280 / 660) * targetW); // ~59px

  const { data: pData, info: pInfo } = await sharp('src/assets/images/check_full_fb9_unit.jpg')
    .resize(targetW, targetH)
    .raw().toBuffer({ resolveWithObject: true });

  const pw = pInfo.width;
  const ph = pInfo.height;

  // Create an RGBA buffer with feathered edges so the tabletop wood and contact shadow blend naturally
  const feathered = Buffer.alloc(pw * ph * 4);

  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const inIdx = (y * pw + x) * 3;
      const outIdx = (y * pw + x) * 4;

      const r = pData[inIdx];
      const g = pData[inIdx + 1];
      const b = pData[inIdx + 2];

      // Edge weights
      let wX = 1;
      if (x < 6) wX = x / 6;
      else if (x > pw - 8) wX = (pw - x) / 8;

      let wY = 1;
      if (y < 4) wY = y / 4;
      else if (y > ph - 6) wY = (ph - y) / 6;

      // Also if background wall above console unit in patch (top-left / top-right corners)
      let isCornerWall = false;
      if (y < ph * 0.25) {
        if (x < pw * 0.15 || x > pw * 0.85) {
          if (r > 100 && g > 80) isCornerWall = true;
        }
      }

      let alpha = Math.max(0, Math.min(1, wX * wY));
      if (isCornerWall) alpha = 0;
      alpha = alpha * alpha * (3 - 2 * alpha); // smoothstep

      feathered[outIdx] = r;
      feathered[outIdx + 1] = g;
      feathered[outIdx + 2] = b;
      feathered[outIdx + 3] = Math.round(alpha * 255);
    }
  }

  const patchPng = await sharp(feathered, {
    raw: { width: pw, height: ph, channels: 4 }
  }).png().toBuffer();

  // Placement: right where the old console was centered on the credenza table
  // Old console center ~ x = 280, y = 560
  const placeX = 210;
  const placeY = 538;

  const fullComposed = await sharp(out, { raw: { width: bw, height: bh, channels } })
    .composite([{ input: patchPng, left: placeX, top: placeY }])
    .jpeg({ quality: 97 })
    .toBuffer();

  await sharp(fullComposed)
    .extract({ left: 160, top: 490, width: 250, height: 140 })
    .toFile('src/assets/images/check_fb9_placement.jpg');

  console.log('Saved check_fb9_placement.jpg');
}

testPlaceFlashback9().catch(console.error);
