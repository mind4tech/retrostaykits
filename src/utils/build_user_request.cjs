const sharp = require('sharp');

async function buildUserRequest() {
  console.log('1. Loading base 1200x896 image with pristine wall...');
  // family_game_room_1793407849451.jpg has the pristine family, TV, room, and clean wall
  const baseImg = sharp('src/assets/images/family_game_room_1793407849451.jpg');
  const { data: baseData, info: baseInfo } = await baseImg
    .raw()
    .toBuffer({ resolveWithObject: true });

  const bw = baseInfo.width;
  const bh = baseInfo.height;
  const compositeBuffer = Buffer.from(baseData);

  // 2. Inpaint the credenza console and controller area
  // In full image: left = 140, top = 540
  const cropLeft = 140;
  const cropTop = 540;

  // Inpaint wall where old NES lid was (cy: 24 to 54, cx: 40 to 175)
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

      if (cy < seamY && r > 70 && g > 65 && b > 60) {
        const sampleCY = Math.min(22, Math.max(12, Math.round(cy - 20)));
        const sampleFY = cropTop + sampleCY;
        const sIdx = (sampleFY * bw + fx) * 3;
        const shadow = 1 - ((cy - 18) / (seamY - 18)) * 0.05;

        compositeBuffer[idx] = Math.round(baseData[sIdx] * shadow);
        compositeBuffer[idx + 1] = Math.round(baseData[sIdx + 1] * shadow);
        compositeBuffer[idx + 2] = Math.round(baseData[sIdx + 2] * shadow);
      }
    }
  }

  // Inpaint controller area (cx: 168 to 218, cy: 48 to 76)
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
          const sIdx = ((cropTop + 22) * bw + fx) * 3;
          targetR = baseData[sIdx];
          targetG = baseData[sIdx + 1];
          targetB = baseData[sIdx + 2];
        } else {
          const depth = (cy - seamY) / (76 - seamY);
          const lamp = ((cx - 168) / 50) * 10;
          targetR = Math.round(20 + depth * 12 + lamp);
          targetG = Math.round(19 + depth * 11 + lamp * 0.9);
          targetB = Math.round(18 + depth * 10 + lamp * 0.8);
        }

        compositeBuffer[idx] = Math.round(baseData[idx] * (1 - weight) + targetR * weight);
        compositeBuffer[idx + 1] = Math.round(baseData[idx + 1] * (1 - weight) + targetG * weight);
        compositeBuffer[idx + 2] = Math.round(baseData[idx + 2] * (1 - weight) + targetB * weight);
      }
    }
  }

  // 3. Prepare Diagonal Atari Flashback 9 console (rotated -9.8 deg, parallel to TV bottom)
  console.log('2. Rotating Atari Flashback 9 console to diagonal parallel to TV...');
  const atariRotated = await sharp('src/assets/images/atari_perfect_isolated.png')
    .rotate(-9.8, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .trim()
    .resize(118)
    .png()
    .toBuffer();

  const atariMeta = await sharp(atariRotated).metadata();

  // Subtle warm ambient light cast on top of Atari console to match living room table lamp
  const warmLightSvg = Buffer.from(`
    <svg width="${atariMeta.width}" height="${atariMeta.height}" xmlns="http://www.w3.org/2000/svg">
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

  const warmAtari = await sharp(atariRotated)
    .composite([{ input: warmLightSvg, blend: 'screen' }])
    .png()
    .toBuffer();

  // Rotated shadow matching the console angle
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

  const atariX = cropLeft + 52; // 192
  const atariY = cropTop + 38;  // 578

  // 4. Pure Neon "GAME DEN" sign (NO BLACK BACKGROUND, directly on wall, parallel to TV top at +12.7 deg)
  console.log('3. Generating pure neon GAME DEN sign without black background...');
  const neonWidth = 280;
  const neonHeight = 160;
  const neonX = 60;
  const neonY = 85;

  const neonSvg = Buffer.from(`
    <svg width="${neonWidth}" height="${neonHeight}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="orangeGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="cyanGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="softSpill" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="15" />
        </filter>
      </defs>

      <g transform="rotate(12.7 135 65)">
        <!-- Ambient neon wall reflection (orange on left, cyan on right) -->
        <ellipse cx="85" cy="65" rx="65" ry="24" fill="#FF7700" opacity="0.32" filter="url(#softSpill)" />
        <ellipse cx="185" cy="65" rx="55" ry="24" fill="#00C8FF" opacity="0.28" filter="url(#softSpill)" />

        <!-- Neon Rounded Outer Tube Border (NO BLACK BACKGROUND) -->
        <rect x="22" y="32" width="226" height="66" rx="14" ry="14"
              fill="none" stroke="#FF8A00" stroke-width="4.5" opacity="0.85" filter="url(#orangeGlow)" />
        <rect x="22" y="32" width="226" height="66" rx="14" ry="14"
              fill="none" stroke="#FFF5E5" stroke-width="1.8" />

        <!-- "GAME" Neon Letters in Vibrant Orange -->
        <text x="38" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FF5500" stroke-width="7" opacity="0.75" filter="url(#orangeGlow)">GAME</text>
        <text x="38" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FFA020" stroke-width="4" filter="url(#orangeGlow)">GAME</text>
        <text x="38" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FFFBF0" stroke-width="1.6">GAME</text>

        <!-- "DEN" Neon Letters in Electric Cyan -->
        <text x="156" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#0088FF" stroke-width="7" opacity="0.75" filter="url(#cyanGlow)">DEN</text>
        <text x="156" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#00E5FF" stroke-width="4" filter="url(#cyanGlow)">DEN</text>
        <text x="156" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#F0FCFF" stroke-width="1.6">DEN</text>
      </g>
    </svg>
  `);

  // 5. Final Composite
  console.log('4. Performing final composite...');
  const baseJpeg = await sharp(compositeBuffer, {
    raw: { width: bw, height: bh, channels: 3 }
  }).jpeg({ quality: 98 }).toBuffer();

  const finalOutput = await sharp(baseJpeg)
    .composite([
      // Pure neon on wall
      { input: neonSvg, left: neonX, top: neonY },
      // Console shadow
      { input: shadowSvg, left: atariX - 15, top: atariY + atariMeta.height - 18 },
      // Diagonal Atari Flashback 9 console
      { input: warmAtari, left: atariX, top: atariY }
    ])
    .jpeg({ quality: 95 })
    .toBuffer();

  await sharp(finalOutput).toFile('src/assets/images/family_game_den_atari_fb9.jpg');
  console.log('Saved src/assets/images/family_game_den_atari_fb9.jpg successfully!');
}

buildUserRequest().catch(console.error);
