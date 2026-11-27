const sharp = require('sharp');

async function generateFinalSeamlessHero() {
  console.log('Loading full base image: family_game_den_perfect.jpg...');
  const { data: baseData, info: baseInfo } = await sharp('src/assets/images/family_game_den_perfect.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const bw = baseInfo.width;
  const bh = baseInfo.height;
  const outputData = Buffer.from(baseData);

  // Console area in 1200x896 full image:
  // Base offset: left = 140, top = 540
  const cropLeft = 140;
  const cropTop = 540;

  // 1. Inpaint wall above credenza seam where NES lid was
  // cx: 40 to 175, cy: 24 to 54
  for (let cy = 24; cy <= 54; cy++) {
    const fy = cropTop + cy;
    if (fy < 0 || fy >= bh) continue;

    for (let cx = 40; cx <= 175; cx++) {
      const fx = cropLeft + cx;
      if (fx < 0 || fx >= bw) continue;

      const idx = (fy * bw + fx) * 3;
      const r = baseData[idx];
      const g = baseData[idx + 1];
      const b = baseData[idx + 2];

      const seamY = 51 + ((cx - 40) / 135) * 4.5;

      // Wall area above seam: if pixel is old NES gray
      if (cy < seamY && r > 70 && g > 65 && b > 60) {
        const sampleCY = Math.min(22, Math.max(12, Math.round(cy - 20)));
        const sampleFY = cropTop + sampleCY;
        const sIdx = (sampleFY * bw + fx) * 3;
        const shadow = 1 - ((cy - 18) / (seamY - 18)) * 0.05;

        outputData[idx] = Math.round(baseData[sIdx] * shadow);
        outputData[idx + 1] = Math.round(baseData[sIdx + 1] * shadow);
        outputData[idx + 2] = Math.round(baseData[sIdx + 2] * shadow);
      }
    }
  }

  // 2. Inpaint the controller area seamlessly (cx: 168 to 218, cy: 48 to 76)
  for (let cy = 48; cy <= 76; cy++) {
    const fy = cropTop + cy;
    if (fy < 0 || fy >= bh) continue;

    for (let cx = 168; cx <= 218; cx++) {
      const fx = cropLeft + cx;
      if (fx < 0 || fx >= bw) continue;

      const idx = (fy * bw + fx) * 3;
      const r = baseData[idx];
      const g = baseData[idx + 1];
      const b = baseData[idx + 2];

      const seamY = 54 + ((cx - 40) / 180) * 4;

      // Only inpaint pixels that are part of the controller (light plastic/labels/buttons)
      if (r > 38 && g > 32 && b > 22) {
        let weightX = 1;
        if (cx < 172) weightX = (cx - 168) / 4;
        else if (cx > 214) weightX = (218 - cx) / 4;

        let weightY = 1;
        if (cy < 50) weightY = (cy - 48) / 2;
        else if (cy > 73) weightY = (76 - cy) / 3;

        const weight = Math.max(0, Math.min(1, weightX * weightY));

        let targetR, targetG, targetB;
        if (cy < seamY) {
          // Wall above seam
          const sIdx = ((cropTop + 22) * bw + fx) * 3;
          targetR = baseData[sIdx];
          targetG = baseData[sIdx + 1];
          targetB = baseData[sIdx + 2];
        } else {
          // Credenza wood surface with lamp warmth
          const depth = (cy - seamY) / (76 - seamY);
          const lamp = ((cx - 168) / 50) * 10;
          targetR = Math.round(20 + depth * 12 + lamp);
          targetG = Math.round(19 + depth * 11 + lamp * 0.9);
          targetB = Math.round(18 + depth * 10 + lamp * 0.8);
        }

        outputData[idx] = Math.round(baseData[idx] * (1 - weight) + targetR * weight);
        outputData[idx + 1] = Math.round(baseData[idx + 1] * (1 - weight) + targetG * weight);
        outputData[idx + 2] = Math.round(baseData[idx + 2] * (1 - weight) + targetB * weight);
      }
    }
  }

  // 3. Prepare the authentic Atari Flashback 9 console
  const atariWidth = 118;
  const atariBuf = await sharp('src/assets/images/atari_perfect_isolated.png')
    .resize(atariWidth)
    .png()
    .toBuffer();
  const atariMeta = await sharp(atariBuf).metadata();

  // Subtle warm ambient light cast on top of Atari console to match living room table lamp
  const warmLightSvg = Buffer.from(`
    <svg width="${atariWidth}" height="${atariMeta.height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="warmth" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#FF9E44" stop-opacity="0" />
          <stop offset="60%" stop-color="#FFB366" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#FFA84A" stop-opacity="0.18" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#warmth)" />
    </svg>
  `);

  const warmAtari = await sharp(atariBuf)
    .composite([{ input: warmLightSvg, blend: 'screen' }])
    .png()
    .toBuffer();

  // Contact shadow
  const shadowSvg = Buffer.from(`
    <svg width="${atariWidth + 24}" height="22" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#020202" stop-opacity="0.95" />
          <stop offset="50%" stop-color="#020202" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#020202" stop-opacity="0" />
        </radialGradient>
      </defs>
      <!-- Deep contact shadow directly under feet -->
      <ellipse cx="${(atariWidth + 24)/2}" cy="11" rx="${atariWidth * 0.44}" ry="6.5" fill="url(#sh)" />
      <!-- Ambient lamp shadow cast to left -->
      <ellipse cx="${(atariWidth + 24)/2 - 5}" cy="12" rx="${atariWidth * 0.48}" ry="8" fill="url(#sh)" opacity="0.45" />
    </svg>
  `);

  // Target coordinates in full image
  const targetX = cropLeft + 52;
  const targetY = cropTop + 36;

  console.log('Compositing onto base at (' + targetX + ', ' + targetY + ')...');
  const baseJpeg = await sharp(outputData, {
    raw: { width: bw, height: bh, channels: 3 }
  }).jpeg({ quality: 98 }).toBuffer();

  const finalHero = await sharp(baseJpeg)
    .composite([
      { input: shadowSvg, left: targetX - 12, top: targetY + atariMeta.height - 8 },
      { input: warmAtari, left: targetX, top: targetY }
    ])
    .jpeg({ quality: 95 })
    .toBuffer();

  await sharp(finalHero).toFile('src/assets/images/family_game_den_atari_fb9.jpg');
  console.log('Successfully written src/assets/images/family_game_den_atari_fb9.jpg!');
}

generateFinalSeamlessHero().catch(console.error);
