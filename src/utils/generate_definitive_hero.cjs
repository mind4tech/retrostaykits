const sharp = require('sharp');

async function generateDefinitiveHero() {
  console.log('1. Loading base pristine family game room image...');
  const { data: baseData, info: baseInfo } = await sharp('src/assets/images/family_game_room_1793407849451.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const bw = baseInfo.width;
  const bh = baseInfo.height;
  const outBuf = Buffer.from(baseData);

  // 2. Wide, natural credenza cleaning (removing books x: 90-210, and old NES x: 210-350)
  console.log('2. Removing books and old console completely with textured credenza surface...');
  
  // Seedable pseudo-random for realistic wood grain noise
  function grainNoise(x, y) {
    const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return (s - Math.floor(s)) * 2 - 1; // [-1, 1]
  }

  const minX = 88;
  const maxX = 360;
  const minY = 560;
  const maxY = 712;

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const idx = (y * bw + x) * 3;
      
      // Wall seam slopes from y=590 at x=88 to y=600 at x=360
      const seamY = 590 + ((x - minX) / (maxX - minX)) * 10;
      // Front bevel edge slopes from y=655 at x=88 to y=642 at x=360
      const frontBevelY = 655 - ((x - minX) / (maxX - minX)) * 13;

      // Feather weights at boundaries
      let wX = 1;
      if (x < minX + 10) wX = (x - minX) / 10;
      else if (x > maxX - 12) wX = (maxX - x) / 12;

      let wY = 1;
      if (y < minY + 6) wY = (y - minY) / 6;
      else if (y > maxY - 6) wY = (maxY - y) / 6;

      const weight = Math.max(0, Math.min(1, wX * wY));
      if (weight <= 0) continue;

      let targetR, targetG, targetB;
      const noise = grainNoise(x, y) * 2.2;

      if (y < seamY) {
        // Wall below TV: sample from clean wall above
        const sIdx = (550 * bw + x) * 3;
        const shadow = 1 - ((y - 550) / (seamY - 550)) * 0.05;
        targetR = Math.round(baseData[sIdx] * shadow);
        targetG = Math.round(baseData[sIdx + 1] * shadow);
        targetB = Math.round(baseData[sIdx + 2] * shadow);
      } else if (y <= frontBevelY) {
        // Credenza top shelf: rich dark walnut with lamp sheen from right
        const depth = (y - seamY) / (frontBevelY - seamY);
        const lamp = ((x - minX) / (maxX - minX)) * 15;
        // Wood grain streaks
        const woodFiber = Math.sin(x * 0.35 + y * 0.08) * 1.8;
        targetR = Math.round(23 + depth * 15 + lamp + noise + woodFiber);
        targetG = Math.round(22 + depth * 14 + lamp * 0.9 + noise + woodFiber);
        targetB = Math.round(21 + depth * 13 + lamp * 0.8 + noise + woodFiber);
      } else if (y <= frontBevelY + 12) {
        // Front bevel edge line & highlight
        const bevelT = (y - frontBevelY) / 12;
        targetR = Math.round(14 + bevelT * 3);
        targetG = Math.round(14 + bevelT * 3);
        targetB = Math.round(15 + bevelT * 3);
      } else {
        // Credenza front cabinet doors
        const doorDepth = (y - frontBevelY - 12) / (maxY - frontBevelY - 12);
        targetR = Math.round(15 + doorDepth * 5 + noise * 0.5);
        targetG = Math.round(15 + doorDepth * 5 + noise * 0.5);
        targetB = Math.round(16 + doorDepth * 5 + noise * 0.5);
      }

      outBuf[idx] = Math.round(baseData[idx] * (1 - weight) + targetR * weight);
      outBuf[idx + 1] = Math.round(baseData[idx + 1] * (1 - weight) + targetG * weight);
      outBuf[idx + 2] = Math.round(baseData[idx + 2] * (1 - weight) + targetB * weight);
    }
  }

  // 3. Prepare photorealistic Atari Flashback 9 console
  console.log('3. Preparing photorealistic Atari Flashback 9...');
  const { data: atariSrc, info: atariSrcInfo } = await sharp('src/assets/images/atari_fb9_perspective_1793498578620.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const sw = atariSrcInfo.width;
  const sh = atariSrcInfo.height;
  const tightConsole = Buffer.alloc(sw * sh * 4);

  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const idx = (y * sw + x) * 3;
      const outIdx = (y * sw + x) * 4;

      let isConsole = true;
      if (x < 155 || x > 1180) isConsole = false;

      // Top boundary
      if (x >= 155 && x < 330) {
        const topY = 410 - ((x - 155) / 175) * 250;
        if (y < topY) isConsole = false;
      } else if (x >= 330 && x <= 1180) {
        const topY = 160 + ((x - 330) / 850) * 115;
        if (y < topY) isConsole = false;
      }

      // Bottom boundary (exact console bottom rim & rubber feet, NO TABLE)
      if (x >= 155 && x < 240) {
        const botY = 410 + ((x - 155) / 85) * 155;
        if (y > botY) isConsole = false;
      } else if (x >= 240 && x < 380) {
        const botY = 565 + ((x - 240) / 140) * 55;
        if (y > botY) isConsole = false;
      } else if (x >= 380 && x < 650) {
        const botY = 620 + ((x - 380) / 270) * 105;
        if (y > botY) isConsole = false;
      } else if (x >= 650 && x < 830) {
        const botY = 725 - ((x - 650) / 180) * 15;
        if (y > botY) isConsole = false;
      } else if (x >= 830 && x < 1070) {
        const botY = 710 - ((x - 830) / 240) * 75;
        if (y > botY) isConsole = false;
      } else if (x >= 1070 && x <= 1180) {
        const botY = 635 - ((x - 1070) / 110) * 235;
        if (y > botY) isConsole = false;
      }

      if (isConsole) {
        tightConsole[outIdx] = atariSrc[idx];
        tightConsole[outIdx + 1] = atariSrc[idx + 1];
        tightConsole[outIdx + 2] = atariSrc[idx + 2];
        tightConsole[outIdx + 3] = 255;
      } else {
        tightConsole[outIdx] = 0;
        tightConsole[outIdx + 1] = 0;
        tightConsole[outIdx + 2] = 0;
        tightConsole[outIdx + 3] = 0;
      }
    }
  }

  // Smooth edge anti-aliasing
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const idx = (y * sw + x) * 4;
      if (tightConsole[idx + 3] === 255) {
        // If bordering 0-alpha neighbor, set soft alpha
        if (tightConsole[((y-1)*sw+x)*4+3] === 0 ||
            tightConsole[((y+1)*sw+x)*4+3] === 0 ||
            tightConsole[(y*sw+x-1)*4+3] === 0 ||
            tightConsole[(y*sw+x+1)*4+3] === 0) {
          tightConsole[idx + 3] = 175;
        }
      }
    }
  }

  // Scale console: width ~ 144px
  const atariWidth = 144;
  const atariTightBuf = await sharp(tightConsole, { raw: { width: sw, height: sh, channels: 4 } })
    .trim()
    .resize(atariWidth)
    .png()
    .toBuffer();

  const atariMeta = await sharp(atariTightBuf).metadata();

  // Contact shadow under the console
  const shadowSvg = Buffer.from(`
    <svg width="${atariMeta.width + 36}" height="32" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="psh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#020202" stop-opacity="0.95" />
          <stop offset="50%" stop-color="#020202" stop-opacity="0.5" />
          <stop offset="100%" stop-color="#020202" stop-opacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="${(atariMeta.width + 36)/2}" cy="16" rx="${atariMeta.width * 0.44}" ry="7" fill="url(#psh)" />
      <ellipse cx="${(atariMeta.width + 36)/2 - 8}" cy="17" rx="${atariMeta.width * 0.48}" ry="9" fill="url(#psh)" opacity="0.4" />
    </svg>
  `);

  // Place console centered comfortably on the clean credenza shelf
  // With books removed, x=155 to 300 is perfectly centered under TV!
  const atariX = 160;
  const atariY = 574;

  // 4. "GAME DEN" Neon sign: Squared, framed nicely, NO black background
  console.log('4. Framing pure neon GAME DEN sign on wall...');
  const neonWidth = 264;
  const neonHeight = 144;
  // Center in wall space above TV: x = 38, y = 72
  const neonX = 38;
  const neonY = 72;

  const neonSvg = Buffer.from(`
    <svg width="${neonWidth}" height="${neonHeight}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="oglow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="b2" />
          <feMerge>
            <feMergeNode in="b1" />
            <feMergeNode in="b2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="cglow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="b2" />
          <feMerge>
            <feMergeNode in="b1" />
            <feMergeNode in="b2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="spill" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="16" />
        </filter>
      </defs>

      <g transform="rotate(12.7 132 60)">
        <!-- Ambient neon wall reflections directly on wall -->
        <ellipse cx="80" cy="60" rx="60" ry="24" fill="#FF7A00" opacity="0.30" filter="url(#spill)" />
        <ellipse cx="180" cy="60" rx="52" ry="24" fill="#00D4FF" opacity="0.26" filter="url(#spill)" />

        <!-- Neon Rounded Outer Tube Border (NO BLACK BACKGROUND) -->
        <rect x="20" y="27" width="222" height="64" rx="14" ry="14"
              fill="none" stroke="#FF8A00" stroke-width="4.2" opacity="0.85" filter="url(#oglow)" />
        <rect x="20" y="27" width="222" height="64" rx="14" ry="14"
              fill="none" stroke="#FFF7ED" stroke-width="1.6" />

        <!-- "GAME" Neon Letters in Vibrant Warm Orange -->
        <text x="36" y="71" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="33" letter-spacing="2.5"
              fill="none" stroke="#FF5500" stroke-width="6.5" opacity="0.75" filter="url(#oglow)">GAME</text>
        <text x="36" y="71" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="33" letter-spacing="2.5"
              fill="none" stroke="#FFA020" stroke-width="3.8" filter="url(#oglow)">GAME</text>
        <text x="36" y="71" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="33" letter-spacing="2.5"
              fill="none" stroke="#FFFBF0" stroke-width="1.5">GAME</text>

        <!-- "DEN" Neon Letters in Electric Cyan -->
        <text x="150" y="71" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="33" letter-spacing="2.5"
              fill="none" stroke="#0088FF" stroke-width="6.5" opacity="0.75" filter="url(#cglow)">DEN</text>
        <text x="150" y="71" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="33" letter-spacing="2.5"
              fill="none" stroke="#00E5FF" stroke-width="3.8" filter="url(#cglow)">DEN</text>
        <text x="150" y="71" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="33" letter-spacing="2.5"
              fill="none" stroke="#F0FCFF" stroke-width="1.5">DEN</text>
      </g>
    </svg>
  `);

  // 5. Final Composite
  console.log('5. Assembling final image...');
  const baseJpeg = await sharp(outBuf, {
    raw: { width: bw, height: bh, channels: 3 }
  }).jpeg({ quality: 98 }).toBuffer();

  const finalOutput = await sharp(baseJpeg)
    .composite([
      // Pure neon on wall
      { input: neonSvg, left: neonX, top: neonY },
      // Console shadow
      { input: shadowSvg, left: atariX - 18, top: atariY + atariMeta.height - 18 },
      // Photorealistic Atari Flashback 9
      { input: atariTightBuf, left: atariX, top: atariY }
    ])
    .jpeg({ quality: 95 })
    .toBuffer();

  await sharp(finalOutput).toFile('src/assets/images/family_game_den_atari_fb9.jpg');
  console.log('Successfully written definitive src/assets/images/family_game_den_atari_fb9.jpg!');
}

generateDefinitiveHero().catch(console.error);
