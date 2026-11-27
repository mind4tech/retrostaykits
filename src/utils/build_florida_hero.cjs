const sharp = require('sharp');

async function buildFloridaHeroFinal() {
  console.log('1. Loading Florida lifestyle scene...');
  const { data, info } = await sharp('src/assets/images/family_game_den_florida_atari_1793539733236.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const out = Buffer.from(data);

  // 2. Clean wall area behind the old sign using Laplace harmonic relaxation
  // Complete removal of old sign, glowing acrylic box, and reflections
  const x0 = 40, x1 = 370, y0 = 15, y1 = 285;
  const gw = x1 - x0 + 1;
  const gh = y1 - y0 + 1;

  for (let c = 0; c < 3; c++) {
    const grid = new Float32Array(gw * gh);
    for (let x = 0; x < gw; x++) {
      grid[x] = data[(y0 * width + (x0 + x)) * channels + c];
      grid[(gh - 1) * gw + x] = data[(y1 * width + (x0 + x)) * channels + c];
    }
    for (let y = 0; y < gh; y++) {
      grid[y * gw] = data[((y0 + y) * width + x0) * channels + c];
      grid[y * gw + (gw - 1)] = data[((y0 + y) * width + x1) * channels + c];
    }

    for (let y = 1; y < gh - 1; y++) {
      const v = y / (gh - 1);
      for (let x = 1; x < gw - 1; x++) {
        const u = x / (gw - 1);
        grid[y * gw + x] = 0.5 * (grid[x] * (1 - v) + grid[(gh - 1) * gw + x] * v + grid[y * gw] * (1 - u) + grid[y * gw + (gw - 1)] * u);
      }
    }

    let curr = grid;
    let next = new Float32Array(gw * gh);
    for (let it = 0; it < 80; it++) {
      for (let y = 1; y < gh - 1; y++) {
        for (let x = 1; x < gw - 1; x++) {
          next[y * gw + x] = 0.25 * (curr[(y - 1) * gw + x] + curr[(y + 1) * gw + x] + curr[y * gw + (x - 1)] + curr[y * gw + (x + 1)]);
        }
      }
      for (let x = 0; x < gw; x++) {
        next[x] = curr[x];
        next[(gh - 1) * gw + x] = curr[(gh - 1) * gw + x];
      }
      for (let y = 0; y < gh; y++) {
        next[y * gw] = curr[y * gw];
        next[y * gw + (gw - 1)] = curr[y * gw + (gw - 1)];
      }
      curr = next;
      next = new Float32Array(gw * gh);
    }

    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const realX = x0 + x;
        const realY = y0 + y;

        // Preserve TV top bezel and screen
        const tvTop = 250 + ((realX - 80) / 200) * 30;
        if (realX >= 75 && realX <= 350 && realY >= tvTop) {
          continue;
        }

        const outIdx = (realY * width + realX) * channels + c;
        const noise = ((Math.sin(realX * 12.9898 + realY * 78.233 + c * 3.14) * 43758.5453) % 1) * 2 - 1;
        out[outIdx] = Math.max(0, Math.min(255, Math.round(curr[y * gw + x] + noise)));
      }
    }
  }

  // 3. Remove extra 3rd controller beside console on the credenza tabletop
  for (let y = 565; y <= 588; y++) {
    for (let x = 290; x <= 335; x++) {
      const idx = (y * width + x) * channels;
      const sX = Math.min(width - 1, x + 45);
      const sIdx = (y * width + sX) * channels;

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

  // 4. Render pure neon GAME DEN sign with exact mathematical TV frame alignment
  // TV top slope = +0.150 (+8.53°), TV left lateral slope = -0.035 (-2.00°)
  const cosTheta = 0.989;
  const sinTheta = 0.148;
  const sinPhi = -0.035;
  const cosPhi = 0.999;
  const e = 95;
  const f = 74;

  const neonSvg = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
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
        <!-- Ambient light bloom directly on the clean wall (NO acrylic box) -->
        <ellipse cx="100" cy="42" rx="70" ry="24" fill="#FF8800" opacity="0.32" filter="url(#wallBloom)" />
        <ellipse cx="100" cy="88" rx="60" ry="22" fill="#00C8FF" opacity="0.28" filter="url(#wallBloom)" />

        <!-- Neon Rounded Tube Border -->
        <rect x="10" y="8" width="182" height="106" rx="15" ry="15"
              fill="none" stroke="#FF7700" stroke-width="4.5" opacity="0.85" filter="url(#orangeGlow)" />
        <rect x="10" y="8" width="182" height="106" rx="15" ry="15"
              fill="none" stroke="#FFF5E5" stroke-width="1.6" />

        <!-- "GAME" - Top line (Warm amber orange) -->
        <text x="101" y="50" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FF5500" stroke-width="6.5" opacity="0.75" filter="url(#orangeGlow)">GAME</text>
        <text x="101" y="50" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FFA020" stroke-width="3.2" filter="url(#orangeGlow)">GAME</text>
        <text x="101" y="50" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FFFBF0" stroke-width="1.3">GAME</text>

        <!-- "DEN" - Bottom line (Electric cyan) -->
        <text x="101" y="94" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#0077EE" stroke-width="6.5" opacity="0.75" filter="url(#cyanGlow)">DEN</text>
        <text x="101" y="94" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#00E5FF" stroke-width="3.2" filter="url(#cyanGlow)">DEN</text>
        <text x="101" y="94" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#F0FCFF" stroke-width="1.3">DEN</text>
      </g>
    </svg>
  `);

  console.log('5. Compositing neon onto clean wall and saving...');
  const cleanBase = await sharp(out, { raw: { width, height, channels } })
    .jpeg({ quality: 98 })
    .toBuffer();

  const finalHero = await sharp(cleanBase)
    .composite([{ input: neonSvg, left: 0, top: 0 }])
    .jpeg({ quality: 97 })
    .toBuffer();

  const targetPath = 'src/assets/images/family_game_den_atari_fb9.jpg';
  await sharp(finalHero).toFile(targetPath);
  console.log(`Saved ${targetPath} successfully!`);
}

buildFloridaHeroFinal().catch(console.error);
