const sharp = require('sharp');

async function buildDefinitiveHero() {
  console.log('1. Loading base Florida lifestyle photo...');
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

  // 2. Remove extra 3rd controller beside console on the credenza tabletop (x: 275..340, y: 562..595)
  for (let y = 562; y <= 595; y++) {
    for (let x = 275; x <= 340; x++) {
      const idx = (y * W + x) * C;
      const sX = Math.min(W - 1, x + 50);
      const sIdx = (y * W + sX) * C;

      let alpha = 1;
      if (x < 282) alpha = (x - 275) / 7;
      else if (x > 333) alpha = (340 - x) / 7;
      if (y < 566) alpha *= (y - 562) / 4;
      else if (y > 590) alpha *= (595 - y) / 5;

      out[idx] = Math.round(data[idx] * (1 - alpha) + data[sIdx] * alpha);
      out[idx + 1] = Math.round(data[idx + 1] * (1 - alpha) + data[sIdx + 1] * alpha);
      out[idx + 2] = Math.round(data[idx + 2] * (1 - alpha) + data[sIdx + 2] * alpha);
    }
  }

  // 3. Clean the old Atari 2600 top using smooth harmonic relaxation on the wall strip (wx: 100..315, wy: 550..590)
  const wx0 = 100, wx1 = 315, wy0 = 550, wy1 = 590;
  const ww = wx1 - wx0 + 1, wh = wy1 - wy0 + 1;

  for (let c = 0; c < 3; c++) {
    const grid = new Float32Array(ww * wh);
    for (let x = 0; x < ww; x++) {
      grid[x] = data[(wy0 * W + (wx0 + x)) * C + c];
      grid[(wh - 1) * ww + x] = data[(wy0 * W + (wx0 + x)) * C + c];
    }
    for (let y = 0; y < wh; y++) {
      grid[y * ww] = data[((wy0 + y) * W + wx0) * C + c];
      grid[y * ww + (ww - 1)] = data[((wy0 + y) * W + wx1) * C + c];
    }

    for (let y = 1; y < wh - 1; y++) {
      const v = y / (wh - 1);
      for (let x = 1; x < ww - 1; x++) {
        const u = x / (ww - 1);
        grid[y * ww + x] = 0.5 * (grid[x] * (1 - v) + grid[(wh - 1) * ww + x] * v + grid[y * ww] * (1 - u) + grid[y * ww + (gw - 1)] * u);
      }
    }

    let curr = grid;
    let next = new Float32Array(ww * wh);
    for (let it = 0; it < 60; it++) {
      for (let y = 1; y < wh - 1; y++) {
        for (let x = 1; x < ww - 1; x++) {
          next[y * ww + x] = 0.25 * (curr[(y - 1) * ww + x] + curr[(y + 1) * ww + x] + curr[y * ww + (x - 1)] + curr[y * ww + (x + 1)]);
        }
      }
      for (let x = 0; x < ww; x++) next[x] = curr[x];
      for (let x = 0; x < ww; x++) next[(wh - 1) * ww + x] = curr[(wh - 1) * ww + x];
      for (let y = 0; y < wh; y++) next[y * ww] = curr[y * ww];
      for (let y = 0; y < wh; y++) next[y * ww + (ww - 1)] = curr[y * ww + (ww - 1)];
      curr = next;
      next = new Float32Array(ww * wh);
    }

    for (let y = 0; y < wh; y++) {
      for (let x = 0; x < ww; x++) {
        const realX = wx0 + x;
        const realY = wy0 + y;
        const outIdx = (realY * W + realX) * C + c;
        const noise = ((Math.sin(realX * 12.9898 + realY * 78.233 + c * 3.14) * 43758.5453) % 1) * 2 - 1;
        out[outIdx] = Math.max(0, Math.min(255, Math.round(curr[y * ww + x] + noise)));
      }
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

  console.log('5. Scaling and compositing clean Atari Flashback 9 cutout...');
  const targetConsoleW = 188;
  const targetConsoleH = Math.round((540 / 950) * targetConsoleW); // ~107px

  const scaledConsoleBuf = await sharp('src/assets/images/test_clean_cutout_perfect.png')
    .resize(targetConsoleW, targetConsoleH)
    .png()
    .toBuffer();

  // Natural shadow & cables SVG overlay
  const shadowAndCablesSvg = Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" />
        </filter>
        <filter id="ambientShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
        </filter>
      </defs>

      <!-- Soft ambient shadow under console on walnut credenza -->
      <ellipse cx="198" cy="630" rx="84" ry="12" fill="#050302" opacity="0.65" filter="url(#ambientShadow)" />
      <!-- Sharp contact occlusion shadow directly under console base -->
      <ellipse cx="196" cy="626" rx="70" ry="7" fill="#000000" opacity="0.88" filter="url(#softShadow)" />

      <!-- Controller Cable 1: from P1 port (x: 160, y: 626) into existing cable -->
      <path d="M 160,626 Q 185,635 220,634 T 262,637" fill="none" stroke="#111111" stroke-width="2.6" stroke-linecap="round" />
      <path d="M 160,626 Q 185,635 220,634 T 262,637" fill="none" stroke="#33302c" stroke-width="1.3" stroke-linecap="round" />

      <!-- Controller Cable 2: from P2 port (x: 188, y: 629) into second cable -->
      <path d="M 188,629 Q 212,636 242,635 T 270,639" fill="none" stroke="#111111" stroke-width="2.6" stroke-linecap="round" />
      <path d="M 188,629 Q 212,636 242,635 T 270,639" fill="none" stroke="#33302c" stroke-width="1.3" stroke-linecap="round" />
    </svg>
  `);

  // Place console directly on credenza
  const finalHero = await sharp(out, { raw: { width: W, height: H, channels: C } })
    .composite([
      { input: shadowAndCablesSvg, left: 0, top: 0 },
      { input: scaledConsoleBuf, left: 106, top: 556 },
      { input: neonSvg, left: 0, top: 0 }
    ])
    .jpeg({ quality: 98 })
    .toBuffer();

  const targetPath = 'src/assets/images/family_game_den_florida_final.jpg';
  await sharp(finalHero).toFile(targetPath);
  console.log(`Saved ${targetPath} successfully!`);

  // Extract inspection closeup
  await sharp(targetPath)
    .extract({ left: 60, top: 530, width: 340, height: 190 })
    .toFile('src/assets/images/check_definitive_closeup.jpg');

  console.log('Complete!');
}

buildDefinitiveHero().catch(console.error);
