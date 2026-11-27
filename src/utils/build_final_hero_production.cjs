const sharp = require('sharp');
const path = require('path');

async function buildFinalHeroProduction() {
  console.log('1. Preparing photorealistic Atari Flashback 9 & wide clean credenza (books removed)...');

  // Extract from crop_wide_credenza_console.jpg: pure clean credenza wood + photoreal Atari Flashback 9
  const subPatch = await sharp('src/assets/images/crop_wide_credenza_console.jpg')
    .extract({ left: 35, top: 0, width: 755, height: 350 })
    .toBuffer();

  const targetW = 260;
  const targetH = Math.round((350 / 755) * targetW); // ~120px

  const { data: pData, info: pInfo } = await sharp(subPatch)
    .resize(targetW, targetH)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pw = pInfo.width;
  const ph = pInfo.height;
  const feathered = Buffer.alloc(pw * ph * 4);

  // Feather edges smoothly for a seamless integration
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const idx = (y * pw + x) * 3;
      const outIdx = (y * pw + x) * 4;

      let wX = 1;
      if (x < 5) wX = x / 5;
      else if (x > pw - 12) wX = (pw - x) / 12;

      let wY = 1;
      if (y < 6) wY = y / 6;
      else if (y > ph - 10) wY = (ph - y) / 10;

      let alpha = Math.max(0, Math.min(1, wX * wY));
      alpha = alpha * alpha * (3 - 2 * alpha); // smoothstep

      feathered[outIdx] = pData[idx];
      feathered[outIdx + 1] = pData[idx + 1];
      feathered[outIdx + 2] = pData[idx + 2];
      feathered[outIdx + 3] = Math.round(alpha * 255);
    }
  }

  const credenzaPng = await sharp(feathered, {
    raw: { width: pw, height: ph, channels: 4 }
  }).png().toBuffer();

  const credenzaLeft = 86;
  const credenzaTop = 568;

  console.log('2. Preparing pure neon GAME DEN sign (no black background box, squared & parallel to TV)...');
  const signWidth = 270;
  const signHeight = 150;
  const signAngle = 10.2; // parallel to top edge of TV

  const neonSvg = Buffer.from(`
    <svg width="${signWidth}" height="${signHeight}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Soft wall illumination glow -->
        <filter id="wallSpill" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="15" />
        </filter>

        <!-- Orange neon glow -->
        <filter id="orangeGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="blur1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <!-- Cyan neon glow -->
        <filter id="cyanGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="blur1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g transform="rotate(${signAngle} ${signWidth / 2} ${signHeight / 2})">
        <!-- 1. Wall Ambient Light Bloom directly on the wall (NO black background) -->
        <ellipse cx="85" cy="74" rx="60" ry="24" fill="#FF7700" opacity="0.32" filter="url(#wallSpill)" />
        <ellipse cx="185" cy="74" rx="55" ry="24" fill="#00C8FF" opacity="0.28" filter="url(#wallSpill)" />

        <!-- 2. Neon Rounded Border Tube -->
        <rect x="18" y="40" width="234" height="68" rx="14" ry="14"
              fill="none" stroke="#FF7700" stroke-width="5" opacity="0.8" filter="url(#orangeGlow)" />
        <rect x="18" y="40" width="234" height="68" rx="14" ry="14"
              fill="none" stroke="#FFEFE0" stroke-width="1.8" />

        <!-- 3. Neon Letters "GAME" (Warm Orange) -->
        <text x="34" y="87" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FF5500" stroke-width="7" opacity="0.75" filter="url(#orangeGlow)">GAME</text>
        <text x="34" y="87" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FFA020" stroke-width="3.8" filter="url(#orangeGlow)">GAME</text>
        <text x="34" y="87" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FFFBF0" stroke-width="1.5">GAME</text>

        <!-- 4. Neon Letters "DEN" (Vibrant Cyan) -->
        <text x="156" y="87" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#0077EE" stroke-width="7" opacity="0.75" filter="url(#cyanGlow)">DEN</text>
        <text x="156" y="87" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#00E5FF" stroke-width="3.8" filter="url(#cyanGlow)">DEN</text>
        <text x="156" y="87" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#F0FCFF" stroke-width="1.5">DEN</text>
      </g>
    </svg>
  `);

  const signLeft = 45;
  const signTop = 55;

  console.log('3. Compositing onto pristine family_game_room_1793407849451.jpg...');
  const finalImage = await sharp('src/assets/images/family_game_room_1793407849451.jpg')
    .composite([
      { input: credenzaPng, left: credenzaLeft, top: credenzaTop },
      { input: neonSvg, left: signLeft, top: signTop }
    ])
    .jpeg({ quality: 97 })
    .toBuffer();

  const targetPath = 'src/assets/images/family_game_den_atari_fb9.jpg';
  await sharp(finalImage).toFile(targetPath);
  console.log(`Success! Saved final hero to ${targetPath}`);
}

buildFinalHeroProduction().catch(console.error);
