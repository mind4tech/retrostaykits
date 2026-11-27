const sharp = require('sharp');

async function testFullIntegration() {
  console.log('1. Loading pristine base room...');
  const { data: baseData, info: baseInfo } = await sharp('src/assets/images/family_game_room_1793407849451.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const bw = baseInfo.width;
  const bh = baseInfo.height;
  const outBuf = Buffer.from(baseData);

  // 2. Clean the credenza area (x: 75 to 270, y: 560 to 665)
  // Clean books (x: 75 to 165) and old NES (x: 165 to 270)
  for (let y = 560; y <= 660; y++) {
    for (let x = 75; x <= 270; x++) {
      const idx = (y * bw + x) * 3;
      const seamY = 590 + ((x - 75) / (270 - 75)) * 6;
      const frontBevelY = 654 - ((x - 75) / (270 - 75)) * 10;

      // Feather weights at boundaries (x near 75 and 270)
      let wX = 1;
      if (x < 85) wX = (x - 75) / 10;
      else if (x > 262) wX = (270 - x) / 8;

      let wY = 1;
      if (y < 568) wY = (y - 560) / 8;
      else if (y > 656) wY = (660 - y) / 4;

      const weight = Math.max(0, Math.min(1, wX * wY));
      if (weight <= 0) continue;

      let targetR, targetG, targetB;
      if (y < seamY) {
        // Wall below TV
        const sIdx = (550 * bw + x) * 3;
        const shadow = 1 - ((y - 550) / (seamY - 550)) * 0.05;
        targetR = Math.round(baseData[sIdx] * shadow);
        targetG = Math.round(baseData[sIdx + 1] * shadow);
        targetB = Math.round(baseData[sIdx + 2] * shadow);
      } else if (y <= frontBevelY) {
        // Credenza top shelf: rich dark walnut with lamp sheen
        const depth = (y - seamY) / (frontBevelY - seamY);
        const lamp = ((x - 75) / (270 - 75)) * 14;
        targetR = Math.round(24 + depth * 16 + lamp);
        targetG = Math.round(23 + depth * 15 + lamp * 0.9);
        targetB = Math.round(22 + depth * 14 + lamp * 0.8);
      } else {
        // Front face of credenza
        targetR = 16; targetG = 16; targetB = 17;
      }

      outBuf[idx] = Math.round(baseData[idx] * (1 - weight) + targetR * weight);
      outBuf[idx + 1] = Math.round(baseData[idx + 1] * (1 - weight) + targetG * weight);
      outBuf[idx + 2] = Math.round(baseData[idx + 2] * (1 - weight) + targetB * weight);
    }
  }

  // 3. Prepare ultra-photorealistic Atari Flashback 9 console
  // Soft feather the cutout edges to eliminate any polygonal cut
  const { data: atariRaw, info: atariInfo } = await sharp('src/assets/images/atari_highres_cutout.png')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const aw = atariInfo.width;
  const ah = atariInfo.height;
  const featheredAtari = Buffer.from(atariRaw);

  // Soft-blur the alpha channel on the edges
  // Distance from alpha=0
  for (let y = 0; y < ah; y++) {
    for (let x = 0; x < aw; x++) {
      const idx = (y * aw + x) * 4;
      if (featheredAtari[idx + 3] > 0) {
        // Check if near transparent pixel (within 2px)
        let isEdge = false;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const ny = y + dy;
            const nx = x + dx;
            if (nx < 0 || nx >= aw || ny < 0 || ny >= ah) {
              isEdge = true; break;
            }
            if (atariRaw[(ny * aw + nx) * 4 + 3] === 0) {
              isEdge = true; break;
            }
          }
          if (isEdge) break;
        }
        if (isEdge) {
          featheredAtari[idx + 3] = 160;
        }
      }
    }
  }

  // Scale console to fit credenza naturally: width ~ 146px
  const atariWidth = 146;
  const atariBuf = await sharp(featheredAtari, { raw: { width: aw, height: ah, channels: 4 } })
    .resize(atariWidth)
    .png()
    .toBuffer();
  const atariMeta = await sharp(atariBuf).metadata();

  // Contact shadow under the console
  const shadowSvg = Buffer.from(`
    <svg width="${atariWidth + 24}" height="28" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="psh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#020202" stop-opacity="0.95" />
          <stop offset="55%" stop-color="#020202" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#020202" stop-opacity="0" />
        </radialGradient>
      </defs>
      <g transform="rotate(7 ${(atariWidth + 24)/2} 14)">
        <ellipse cx="${(atariWidth + 24)/2}" cy="14" rx="${atariWidth * 0.44}" ry="6.5" fill="url(#psh)" />
      </g>
    </svg>
  `);

  // Position on credenza shelf:
  // With books removed, center it between x=110 and x=255!
  const atariX = 112;
  const atariY = 566;

  // 4. Clean vector pure neon sign "GAME DEN" without black background, framed and squared
  const neonWidth = 260;
  const neonHeight = 140;
  const neonX = 55;
  const neonY = 82;

  const neonSvg = Buffer.from(`
    <svg width="${neonWidth}" height="${neonHeight}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="orangeGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="blur1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="cyanGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="blur1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="wallSpill" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="16" />
        </filter>
      </defs>

      <g transform="rotate(12.7 130 58)">
        <!-- Ambient light spill onto wall -->
        <ellipse cx="80" cy="58" rx="60" ry="22" fill="#FF7700" opacity="0.30" filter="url(#wallSpill)" />
        <ellipse cx="175" cy="58" rx="50" ry="22" fill="#00C8FF" opacity="0.26" filter="url(#wallSpill)" />

        <!-- Neon Rounded Outer Tube Border (NO BLACK BACKGROUND) -->
        <rect x="20" y="26" width="216" height="62" rx="13" ry="13"
              fill="none" stroke="#FF8A00" stroke-width="4.2" opacity="0.85" filter="url(#orangeGlow)" />
        <rect x="20" y="26" width="216" height="62" rx="13" ry="13"
              fill="none" stroke="#FFF6EB" stroke-width="1.6" />

        <!-- "GAME" Neon Letters in Vibrant Warm Orange -->
        <text x="35" y="69" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="32" letter-spacing="2.5"
              fill="none" stroke="#FF5500" stroke-width="6.5" opacity="0.75" filter="url(#orangeGlow)">GAME</text>
        <text x="35" y="69" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="32" letter-spacing="2.5"
              fill="none" stroke="#FFA020" stroke-width="3.8" filter="url(#orangeGlow)">GAME</text>
        <text x="35" y="69" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="32" letter-spacing="2.5"
              fill="none" stroke="#FFFBF0" stroke-width="1.5">GAME</text>

        <!-- "DEN" Neon Letters in Electric Cyan -->
        <text x="146" y="69" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="32" letter-spacing="2.5"
              fill="none" stroke="#0088FF" stroke-width="6.5" opacity="0.75" filter="url(#cyanGlow)">DEN</text>
        <text x="146" y="69" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="32" letter-spacing="2.5"
              fill="none" stroke="#00E5FF" stroke-width="3.8" filter="url(#cyanGlow)">DEN</text>
        <text x="146" y="69" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="32" letter-spacing="2.5"
              fill="none" stroke="#F0FCFF" stroke-width="1.5">DEN</text>
      </g>
    </svg>
  `);

  const baseJpeg = await sharp(outBuf, {
    raw: { width: bw, height: bh, channels: 3 }
  }).jpeg({ quality: 98 }).toBuffer();

  const finalOutput = await sharp(baseJpeg)
    .composite([
      // Pure neon on wall
      { input: neonSvg, left: neonX, top: neonY },
      // Console shadow
      { input: shadowSvg, left: atariX - 12, top: atariY + atariMeta.height - 18 },
      // Ultra-realistic Atari Flashback 9
      { input: atariBuf, left: atariX, top: atariY }
    ])
    .jpeg({ quality: 95 })
    .toBuffer();

  await sharp(finalOutput).toFile('src/assets/images/family_game_den_atari_fb9.jpg');
  console.log('Saved final family_game_den_atari_fb9.jpg successfully!');
}

testFullIntegration().catch(console.error);
