const sharp = require('sharp');

async function buildSeamlessComposite() {
  console.log('1. Cleaning white halo from Atari Flashback 9 cutout...');
  const { data: atariRaw, info: atariInfo } = await sharp('src/assets/images/atari_clean_final.png')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: aw, height: ah } = atariInfo;
  const cleanAtari = Buffer.from(atariRaw);

  for (let y = 0; y < ah; y++) {
    for (let x = 0; x < aw; x++) {
      const idx = (y * aw + x) * 4;
      const r = cleanAtari[idx];
      const g = cleanAtari[idx + 1];
      const b = cleanAtari[idx + 2];
      const a = cleanAtari[idx + 3];

      if (a === 0) continue;

      // Bottom white halo (under the feet)
      if (y > ah - 15) {
        if (r > 160 && g > 160 && b > 160) {
          cleanAtari[idx + 3] = 0;
        } else if (r > 120 && g > 120 && b > 120) {
          cleanAtari[idx + 3] = Math.round(a * 0.3);
        }
      }

      // Top edge white halo
      if (y < 8 && (r > 180 && g > 180 && b > 180)) {
        cleanAtari[idx + 3] = 0;
      }
    }
  }

  const atariCleanTrimmed = await sharp(cleanAtari, { raw: { width: aw, height: ah, channels: 4 } })
    .trim()
    .png()
    .toBuffer();

  await sharp(atariCleanTrimmed).toFile('src/assets/images/atari_perfect_isolated.png');

  // Resize Atari console for 1200x896 full image
  // In full image, console area left = 140, top = 540.
  // Atari width ~ 124px is ideal proportion
  const atariScaledWidth = 124;
  const atariBuf = await sharp(atariCleanTrimmed)
    .resize(atariScaledWidth)
    .png()
    .toBuffer();
  const atariMeta = await sharp(atariBuf).metadata();
  console.log('Atari scaled dimensions:', atariMeta.width, 'x', atariMeta.height);

  console.log('2. Loading base full image (1200x896)...');
  const { data: baseData, info: baseInfo } = await sharp('src/assets/images/family_game_den_perfect.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: bw, height: bh } = baseInfo;
  const compositeBuffer = Buffer.from(baseData);

  // Crop offset in full image: left = 140, top = 540
  const cropLeft = 140;
  const cropTop = 540;

  // We perform seamless inpainting of the old NES console and controller directly in compositeBuffer
  // In crop coordinates:
  // x: 42 to 216 -> in full image: x: 182 to 356
  // y: 25 to 105 -> in full image: y: 565 to 645
  
  for (let cy = 25; cy <= 104; cy++) {
    const fy = cropTop + cy;
    if (fy < 0 || fy >= bh) continue;

    for (let cx = 42; cx <= 216; cx++) {
      const fx = cropLeft + cx;
      if (fx < 0 || fx >= bw) continue;

      const idx = (fy * bw + fx) * 3;
      const r = baseData[idx];
      const g = baseData[idx + 1];
      const b = baseData[idx + 2];

      // Seam between wall and credenza top: slopes slightly from cy=50 at cx=42 to cy=55 at cx=216
      const seamY = 50 + ((cx - 42) / 174) * 5.5;

      if (cy < seamY) {
        // Wall area above credenza
        // If it's part of the old NES lid (gray)
        if (r > 95 && g > 90 && b > 85) {
          // Sample cleanly from wall higher up (cy = 16 to 22)
          const sampleCY = Math.min(22, Math.max(12, Math.round(cy - 22)));
          const sampleFY = cropTop + sampleCY;
          const sIdx = (sampleFY * bw + fx) * 3;
          // Apply subtle natural shadow gradient under the TV
          const grad = 1 - ((cy - 16) / (seamY - 16)) * 0.06;
          compositeBuffer[idx] = Math.round(baseData[sIdx] * grad);
          compositeBuffer[idx + 1] = Math.round(baseData[sIdx + 1] * grad);
          compositeBuffer[idx + 2] = Math.round(baseData[sIdx + 2] * grad);
        }
      } else if (cy <= 103) {
        // Credenza top surface (black charcoal wood)
        // If it's part of the old NES front or controller (gray/light)
        const isOldPlastic = (r > 50 && g > 45 && b > 40);
        if (isOldPlastic) {
          const depth = (cy - seamY) / (103 - seamY);
          const lampWarmth = ((cx - 42) / 174) * 14;
          compositeBuffer[idx] = Math.round(26 + depth * 18 + lampWarmth);
          compositeBuffer[idx + 1] = Math.round(25 + depth * 17 + lampWarmth * 0.9);
          compositeBuffer[idx + 2] = Math.round(24 + depth * 15 + lampWarmth * 0.75);
        }
      }
    }
  }

  // Soft contact shadow SVG
  const shadowSvg = Buffer.from(`
    <svg width="${atariScaledWidth + 36}" height="28" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="deep" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#050505" stop-opacity="0.95" />
          <stop offset="45%" stop-color="#050505" stop-opacity="0.65" />
          <stop offset="100%" stop-color="#050505" stop-opacity="0" />
        </radialGradient>
      </defs>
      <!-- Contact shadow under console feet -->
      <ellipse cx="${(atariScaledWidth + 36) / 2}" cy="14" rx="${atariScaledWidth * 0.44}" ry="6.5" fill="url(#deep)" />
      <!-- Ambient lamp cast shadow towards left -->
      <ellipse cx="${(atariScaledWidth + 36) / 2 - 6}" cy="15" rx="${atariScaledWidth * 0.49}" ry="8" fill="url(#deep)" opacity="0.5" />
    </svg>
  `);

  // Target coordinates in full 1200x896 image
  // cx = 48 in crop -> fx = 140 + 48 = 188
  // cy = 44 in crop -> fy = 540 + 44 = 584
  const consoleX = cropLeft + 48;
  const consoleY = cropTop + 44;

  console.log('3. Compositing shadow and Atari FB9 at (' + consoleX + ', ' + consoleY + ')...');
  
  const baseInpaintedJpeg = await sharp(compositeBuffer, {
    raw: { width: bw, height: bh, channels: 3 }
  }).jpeg({ quality: 98 }).toBuffer();

  const finalOutput = await sharp(baseInpaintedJpeg)
    .composite([
      {
        input: shadowSvg,
        left: consoleX - 18,
        top: consoleY + atariMeta.height - 12
      },
      {
        input: atariBuf,
        left: consoleX,
        top: consoleY
      }
    ])
    .jpeg({ quality: 95 })
    .toBuffer();

  // Save as both family_game_den_atari_fb9.jpg and update Hero component import
  await sharp(finalOutput).toFile('src/assets/images/family_game_den_atari_fb9.jpg');
  console.log('Saved src/assets/images/family_game_den_atari_fb9.jpg successfully!');
}

buildSeamlessComposite().catch(console.error);
