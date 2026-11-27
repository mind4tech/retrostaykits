const sharp = require('sharp');

async function buildDefinitiveHero() {
  console.log('1. Loading generated 10yo family room...');
  const { data, info } = await sharp('src/assets/images/family_atari_gameden_10yo_1793536374350.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const out = Buffer.from(data);

  // 2. Clean wall behind sign with Laplace harmonic field relaxation
  const x0 = 55, x1 = 380, y0 = 15, y1 = 250;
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
        const outIdx = (realY * width + realX) * channels + c;
        const noise = ((Math.sin(realX * 12.9898 + realY * 78.233 + c * 3.14) * 43758.5453) % 1) * 2 - 1;
        out[outIdx] = Math.max(0, Math.min(255, Math.round(curr[y * gw + x] + noise)));
      }
    }
  }

  const cleanWallBuf = await sharp(out, { raw: { width, height, channels } })
    .jpeg({ quality: 98 })
    .toBuffer();

  // 3. Render mathematically aligned GAME DEN neon sign
  // Parallel to TV top border: slope = +0.080 (4.57 degrees)
  // Parallel to TV left lateral border: slope = +0.012 (0.69 degrees)
  const cosTheta = 0.9968;
  const sinTheta = 0.080;
  const sinPhi = 0.012;
  const cosPhi = 0.9999;
  const e = 110;
  const f = 76;

  const neonSvg = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="wallBloom" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="18" />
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
        <!-- Wall bloom (orange on top, cyan on bottom) -->
        <ellipse cx="115" cy="46" rx="75" ry="26" fill="#FF8800" opacity="0.32" filter="url(#wallBloom)" />
        <ellipse cx="115" cy="98" rx="65" ry="24" fill="#00C8FF" opacity="0.28" filter="url(#wallBloom)" />

        <!-- Neon Rounded Border Tube -->
        <rect x="12" y="10" width="206" height="118" rx="16" ry="16"
              fill="none" stroke="#FF7700" stroke-width="4.8" opacity="0.85" filter="url(#orangeGlow)" />
        <rect x="12" y="10" width="206" height="118" rx="16" ry="16"
              fill="none" stroke="#FFF5E5" stroke-width="1.6" />

        <!-- GAME -->
        <text x="115" y="56" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="38" letter-spacing="4"
              fill="none" stroke="#FF5500" stroke-width="7" opacity="0.75" filter="url(#orangeGlow)">GAME</text>
        <text x="115" y="56" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="38" letter-spacing="4"
              fill="none" stroke="#FFA020" stroke-width="3.5" filter="url(#orangeGlow)">GAME</text>
        <text x="115" y="56" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="38" letter-spacing="4"
              fill="none" stroke="#FFFBF0" stroke-width="1.4">GAME</text>

        <!-- DEN -->
        <text x="115" y="105" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="38" letter-spacing="4"
              fill="none" stroke="#0077EE" stroke-width="7" opacity="0.75" filter="url(#cyanGlow)">DEN</text>
        <text x="115" y="105" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="38" letter-spacing="4"
              fill="none" stroke="#00E5FF" stroke-width="3.5" filter="url(#cyanGlow)">DEN</text>
        <text x="115" y="105" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="38" letter-spacing="4"
              fill="none" stroke="#F0FCFF" stroke-width="1.4">DEN</text>
      </g>
    </svg>
  `);

  console.log('4. Compositing neon onto clean wall...');
  const finalImage = await sharp(cleanWallBuf)
    .composite([{ input: neonSvg, left: 0, top: 0 }])
    .jpeg({ quality: 97 })
    .toBuffer();

  // Save to target hero image
  await sharp(finalImage).toFile('src/assets/images/family_game_den_atari_fb9.jpg');
  console.log('Saved src/assets/images/family_game_den_atari_fb9.jpg successfully!');

  // Verification crops:
  await sharp(finalImage)
    .extract({ left: 30, top: 10, width: 380, height: 320 })
    .toFile('src/assets/images/check_final_wall_sign.jpg');

  await sharp(finalImage)
    .extract({ left: 100, top: 480, width: 350, height: 220 })
    .toFile('src/assets/images/check_final_credenza_console.jpg');

  console.log('Verification crops generated.');
}

buildDefinitiveHero().catch(console.error);
