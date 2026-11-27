const sharp = require('sharp');

async function makePerfectFinalFb9() {
  console.log('1. Loading base Florida lifestyle photo...');
  const { data, info } = await sharp('src/assets/images/family_game_den_florida_atari_1793539733236.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;
  const out = Buffer.from(data);

  function getP(x, y) {
    const idx = (y * W + x) * C;
    return [data[idx], data[idx + 1], data[idx + 2]];
  }
  function setP(x, y, rgb) {
    const idx = (y * W + x) * C;
    out[idx] = rgb[0];
    out[idx + 1] = rgb[1];
    out[idx + 2] = rgb[2];
  }

  // 1. Clean wall area where old 2600 top was (x: 180 to 290, y: 552 to 572)
  for (let x = 180; x <= 290; x++) {
    const refWall = getP(x, 542);
    for (let y = 552; y <= 572; y++) {
      const orig = getP(x, y);
      const noise = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * 2 - 1;
      const wallR = Math.max(0, Math.min(255, Math.round(refWall[0] + noise)));
      const wallG = Math.max(0, Math.min(255, Math.round(refWall[1] + noise)));
      const wallB = Math.max(0, Math.min(255, Math.round(refWall[2] + noise)));
      if (orig[0] < 85 || orig[1] < 80) {
        setP(x, y, [wallR, wallG, wallB]);
      }
    }
  }

  // 2. Clean old 2600 right credenza surface (x: 240 to 300, y: 565 to 600)
  for (let x = 240; x <= 300; x++) {
    for (let y = 565; y <= 600; y++) {
      const orig = getP(x, y);
      if (orig[0] < 95 || orig[1] < 80) {
        const s = getP(Math.min(W - 1, x + 65), y);
        setP(x, y, s);
      }
    }
  }

  // 3. Remove 3rd controller on credenza top completely (x: 290 to 348, y: 558 to 595)
  for (let y = 558; y <= 595; y++) {
    for (let x = 290; x <= 348; x++) {
      const idx = (y * W + x) * C;
      const sX = Math.min(W - 1, x + 40);
      const sIdx = (y * W + sX) * C;

      let alpha = 1;
      if (x < 296) alpha = (x - 290) / 6;
      else if (x > 342) alpha = (348 - x) / 6;
      if (y < 562) alpha *= (y - 558) / 4;
      else if (y > 590) alpha *= (595 - y) / 5;

      out[idx] = Math.round(data[idx] * (1 - alpha) + data[sIdx] * alpha);
      out[idx + 1] = Math.round(data[idx + 1] * (1 - alpha) + data[sIdx + 1] * alpha);
      out[idx + 2] = Math.round(data[idx + 2] * (1 - alpha) + data[sIdx + 2] * alpha);
    }
  }

  // 4. Overlays: Pure Neon GAME DEN + Ambient Shadows + Cables
  const cosTheta = 0.989, sinTheta = 0.148, sinPhi = -0.035, cosPhi = 0.999;
  const e = 95, f = 74;

  const svgOverlay = Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="wallBloom" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="16" />
        </filter>
        <filter id="orangeGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="b2" />
          <feMerge>
            <feMergeNode in="b1" />
            <feMergeNode in="b2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="cyanGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="b2" />
          <feMerge>
            <feMergeNode in="b1" />
            <feMergeNode in="b2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" />
        </filter>
        <filter id="ambientShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
        </filter>
      </defs>

      <!-- PURE NEON GAME DEN SIGN (exact frame alignment, pure neon without black backing box) -->
      <g transform="matrix(${cosTheta} ${sinTheta} ${sinPhi} ${cosPhi} ${e} ${f})">
        <ellipse cx="100" cy="42" rx="70" ry="24" fill="#FF8800" opacity="0.32" filter="url(#wallBloom)" />
        <ellipse cx="100" cy="88" rx="60" ry="22" fill="#00C8FF" opacity="0.28" filter="url(#wallBloom)" />

        <rect x="10" y="8" width="182" height="106" rx="15" ry="15"
              fill="none" stroke="#FF7700" stroke-width="4.5" opacity="0.85" filter="url(#orangeGlow)" />
        <rect x="10" y="8" width="182" height="106" rx="15" ry="15"
              fill="none" stroke="#FFF5E5" stroke-width="1.6" />

        <text x="101" y="50" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FF5500" stroke-width="6.5" opacity="0.75" filter="url(#orangeGlow)">GAME</text>
        <text x="101" y="50" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FFA020" stroke-width="3.2" filter="url(#orangeGlow)">GAME</text>
        <text x="101" y="50" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FFFBF0" stroke-width="1.3">GAME</text>

        <text x="101" y="94" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#0077EE" stroke-width="6.5" opacity="0.75" filter="url(#cyanGlow)">DEN</text>
        <text x="101" y="94" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#00E5FF" stroke-width="3.2" filter="url(#cyanGlow)">DEN</text>
        <text x="101" y="94" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#F0FCFF" stroke-width="1.3">DEN</text>
      </g>

      <!-- SHADOW UNDER ATARI FLASHBACK 9 -->
      <ellipse cx="194" cy="626" rx="84" ry="10" fill="#050302" opacity="0.65" filter="url(#ambientShadow)" />
      <ellipse cx="192" cy="624" rx="68" ry="6" fill="#000000" opacity="0.88" filter="url(#softShadow)" />

      <!-- TWO WIRED CONTROLLER CABLES FROM P1 AND P2 -->
      <path d="M 152 622 Q 160 638 175 655 T 215 675 T 285 710"
            fill="none" stroke="#0a0808" stroke-width="2.6" stroke-linecap="round" opacity="0.95" />
      <path d="M 190 624 Q 206 640 226 658 T 265 682 T 330 715"
            fill="none" stroke="#0a0808" stroke-width="2.6" stroke-linecap="round" opacity="0.95" />
    </svg>
  `);

  // Scale Flashback 9 cutout to width 194
  const targetConsoleW = 194;
  const targetConsoleH = Math.round(194 * (540 / 950)); // ~110px

  const scaledConsole = await sharp('src/assets/images/test_fb9_perfect_polygon_v2.png')
    .resize(targetConsoleW, targetConsoleH)
    .png()
    .toBuffer();

  const finalBuf = await sharp(out, { raw: { width: W, height: H, channels: C } })
    .composite([
      { input: svgOverlay, top: 0, left: 0 },
      { input: scaledConsole, top: 546, left: 95 }
    ])
    .jpeg({ quality: 95 })
    .toBuffer();

  await sharp(finalBuf).toFile('src/assets/images/family_game_den_florida_final.jpg');
  console.log('Successfully written to family_game_den_florida_final.jpg');
}

makePerfectFinalFb9().catch(console.error);
