const sharp = require('sharp');

async function placeFb9Direct() {
  console.log('1. Loading Florida lifestyle image...');
  const { data, info } = await sharp('src/assets/images/family_game_den_florida_atari_1793539733236.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;
  const out = Buffer.from(data);

  // 1. Clean wall area behind the old sign using Laplace harmonic relaxation
  const x0 = 40, x1 = 370, y0 = 15, y1 = 285;
  const gw = x1 - x0 + 1;
  const gh = y1 - y0 + 1;

  for (let c = 0; c < 3; c++) {
    const grid = new Float32Array(gw * gh);
    for (let x = 0; x < gw; x++) {
      grid[x] = data[(y0 * W + (x0 + x)) * C + c];
      grid[(gh - 1) * gw + x] = data[(y1 * W + (x0 + x)) * C + c];
    }
    for (let y = 0; y < gh; y++) {
      grid[y * gw] = data[((y0 + y) * W + x0) * C + c];
      grid[y * gw + (gw - 1)] = data[((y0 + y) * W + x1) * C + c];
    }

    for (let y = 1; y < gh - 1; y++) {
      const v = y / (gh - 1);
      for (let x = 1; x < gw - 1; x++) {
        const u = x / (gw - 1);
        grid[y * gw + x] = 0.5 * (grid[x] * (1 - v) + grid[(gh - 1) * gw + x] * v + grid[y * gw] * (1 - u) + grid[y * gw + (gw - 1)] * u);
      }
    }

    let curr = grid;
    let next = new Float32Array(gw * gw);
    for (let it = 0; it < 80; it++) {
      for (let y = 1; y < gh - 1; y++) {
        for (let x = 1; x < gw - 1; x++) {
          next[y * gw + x] = 0.25 * (curr[(y - 1) * gw + x] + curr[(y + 1) * gw + x] + curr[y * gw + (x - 1)] + curr[y * gw + (x + 1)]);
        }
      }
      for (let x = 0; x < gw; x++) next[x] = curr[x];
      for (let x = 0; x < gw; x++) next[(gh - 1) * gw + x] = curr[(gh - 1) * gw + x];
      for (let y = 0; y < gh; y++) next[y * gw] = curr[y * gw];
      for (let y = 0; y < gh; y++) next[y * gw + (gw - 1)] = curr[y * gw + (gw - 1)];
      curr = next;
      next = new Float32Array(gw * gw);
    }

    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const realX = x0 + x;
        const realY = y0 + y;
        const tvTop = 250 + ((realX - 80) / 200) * 30;
        if (realX >= 75 && realX <= 350 && realY >= tvTop) continue;

        const outIdx = (realY * W + realX) * C + c;
        const noise = ((Math.sin(realX * 12.9898 + realY * 78.233 + c * 3.14) * 43758.5453) % 1) * 2 - 1;
        out[outIdx] = Math.max(0, Math.min(255, Math.round(curr[y * gw + x] + noise)));
      }
    }
  }

  // 2. Remove extra 3rd controller beside console on the credenza tabletop (x: 290..335, y: 565..588)
  for (let y = 565; y <= 588; y++) {
    for (let x = 290; x <= 335; x++) {
      const idx = (y * W + x) * C;
      const sX = Math.min(W - 1, x + 45);
      const sIdx = (y * W + sX) * C;

      let alpha = 1;
      if (x < 294) alpha = (x - 290) / 4;
      else if (x > 331) alpha = (335 - x) / 4;
      if (y < 568) alpha *= (y - 565) / 3;
      else if (y > 585) alpha *= (588 - y) / 3;

      out[idx] = Math.round(data[idx] * (1 - alpha) + data[sIdx] * alpha);
      out[idx + 1] = Math.round(data[idx + 1] * (1 - alpha) + data[sIdx + 1] * alpha);
      out[idx + 2] = Math.round(data[idx + 2] * (1 - alpha) + data[sIdx + 2] * alpha);
    }
  }

  // 3. Clean the old console's top protrusion (x: 110..270, y: 565..605)
  // Paint clean wall and back seam so zero traces of Atari 2600 stick out
  for (let y = 560; y <= 602; y++) {
    for (let x = 110; x <= 270; x++) {
      const idx = (y * W + x) * C;
      // Sample wall above the credenza
      const sampleY = Math.max(520, y - 48);
      const sIdx = (sampleY * W + x) * C;
      
      let alpha = 1;
      if (y > 595) alpha = Math.max(0, (602 - y) / 7);
      if (x < 118) alpha *= Math.max(0, (x - 110) / 8);
      if (x > 260) alpha *= Math.max(0, (270 - x) / 10);

      out[idx] = Math.round(out[idx] * (1 - alpha) + data[sIdx] * alpha);
      out[idx + 1] = Math.round(out[idx + 1] * (1 - alpha) + data[sIdx + 1] * alpha);
      out[idx + 2] = Math.round(out[idx + 2] * (1 - alpha) + data[sIdx + 2] * alpha);
    }
  }

  // 4. Render pure neon GAME DEN sign with exact mathematical TV frame alignment
  const cosTheta = 0.989;
  const sinTheta = 0.148;
  const sinPhi = -0.035;
  const cosPhi = 0.999;
  const e = 95;
  const f = 74;

  const neonSvg = Buffer.from(`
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
      </defs>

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
    </svg>
  `);

  console.log('5. Extracting Atari Flashback 9 Gold console with clean contour...');
  const uW = 720, uH = 420;

  // Exact mask following the Atari Flashback 9 contours
  const maskSvg = Buffer.from(`
    <svg width="${uW}" height="${uH}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="antiAlias" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
      </defs>
      <polygon points="
        318,22 450,34 666,51 712,94 714,222 680,260 590,280 470,270 300,256 195,238 95,118 126,104 318,22
      " fill="white" filter="url(#antiAlias)" />
    </svg>
  `);

  const maskedConsoleBuf = await sharp('src/assets/images/test_fb9_full_unit.jpg')
    .composite([{ input: maskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer();

  // Resize console: width = 166px (compact, realistic Atari Flashback 9)
  const targetConsoleW = 166;
  const targetConsoleH = Math.round((uH / uW) * targetConsoleW); // ~97px

  const scaledConsoleBuf = await sharp(maskedConsoleBuf)
    .resize(targetConsoleW, targetConsoleH)
    .png()
    .toBuffer();

  // Natural shadow & cables SVG overlay
  const shadowAndCablesSvg = Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" />
        </filter>
        <filter id="ambientShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" />
        </filter>
      </defs>

      <!-- Soft ambient shadow under console on walnut credenza -->
      <ellipse cx="190" cy="628" rx="75" ry="14" fill="#050302" opacity="0.65" filter="url(#ambientShadow)" />
      <!-- Sharp contact occlusion shadow directly under console base -->
      <ellipse cx="188" cy="625" rx="60" ry="8" fill="#000000" opacity="0.8" filter="url(#softShadow)" />

      <!-- Controller Cable 1: from P1 port (x: 168, y: 624) curving over table edge into existing cable running to players -->
      <path d="M 168,624 Q 185,635 220,634 T 262,637" fill="none" stroke="#111111" stroke-width="2.5" stroke-linecap="round" />
      <path d="M 168,624 Q 185,635 220,634 T 262,637" fill="none" stroke="#2a2826" stroke-width="1.2" stroke-linecap="round" />

      <!-- Controller Cable 2: from P2 port (x: 195, y: 627) curving into second cable running to players -->
      <path d="M 195,627 Q 215,636 242,636 T 270,639" fill="none" stroke="#111111" stroke-width="2.5" stroke-linecap="round" />
      <path d="M 195,627 Q 215,636 242,636 T 270,639" fill="none" stroke="#2a2826" stroke-width="1.2" stroke-linecap="round" />
    </svg>
  `);

  // Place console directly at x: 108, y: 564
  const finalHero = await sharp(out, { raw: { width: W, height: H, channels: C } })
    .composite([
      { input: shadowAndCablesSvg, left: 0, top: 0 },
      { input: scaledConsoleBuf, left: 108, top: 564 },
      { input: neonSvg, left: 0, top: 0 }
    ])
    .jpeg({ quality: 98 })
    .toBuffer();

  await sharp(finalHero).toFile('src/assets/images/family_game_den_florida_final.jpg');
  console.log('Saved family_game_den_florida_final.jpg successfully!');

  // Extract inspection crop
  await sharp(finalHero)
    .extract({ left: 70, top: 540, width: 330, height: 180 })
    .toFile('src/assets/images/check_direct_overlay.jpg');

  console.log('Done!');
}

placeFb9Direct().catch(console.error);
