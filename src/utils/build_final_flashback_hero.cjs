const sharp = require('sharp');

async function buildFinalFlashbackHero() {
  console.log('1. Loading base hero with 10yo family and aligned GAME DEN neon...');
  const { data: base, info: bInfo } = await sharp('src/assets/images/family_game_den_atari_fb9.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width: bw, height: bh, channels } = bInfo;
  const out = Buffer.from(base);

  // 2. Laplace harmonic relaxation to clean the old 2600 cartridge area from the wall
  const x0 = 230, x1 = 335, y0 = 505, y1 = 545;
  const gw = x1 - x0 + 1;
  const gh = y1 - y0 + 1;

  for (let c = 0; c < 3; c++) {
    const grid = new Float32Array(gw * gh);
    for (let x = 0; x < gw; x++) {
      grid[x] = base[(y0 * bw + (x0 + x)) * channels + c];
      grid[(gh - 1) * gw + x] = base[(y1 * bw + (x0 + x)) * channels + c];
    }
    for (let y = 0; y < gh; y++) {
      grid[y * gw] = base[((y0 + y) * bw + x0) * channels + c];
      grid[y * gw + (gw - 1)] = base[((y0 + y) * bw + x1) * channels + c];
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
    for (let it = 0; it < 60; it++) {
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
        const rx = x0 + x;
        const ry = y0 + y;
        const idx = (ry * bw + rx) * channels + c;
        const noise = ((Math.sin(rx * 13.1 + ry * 71.3 + c * 2.1) * 43758.5453) % 1) * 2 - 1;
        out[idx] = Math.max(0, Math.min(255, Math.round(curr[y * gw + x] + noise)));
      }
    }
  }

  // 3. Composite the authentic Atari Flashback 9 console unit
  const targetW = 145;
  const targetH = Math.round((280 / 555) * targetW); // ~73px

  const fb9Png = await sharp('src/assets/images/clean_fb9_poly_mask.png')
    .resize(targetW, targetH)
    .png().toBuffer();

  const placeX = 215;
  const placeY = 528;

  console.log('4. Compositing authentic Atari Flashback 9 onto credenza...');
  const finalHero = await sharp(out, { raw: { width: bw, height: bh, channels } })
    .composite([{ input: fb9Png, left: placeX, top: placeY }])
    .jpeg({ quality: 97 })
    .toBuffer();

  const targetPath = 'src/assets/images/family_game_den_atari_fb9.jpg';
  await sharp(finalHero).toFile(targetPath);
  console.log(`Saved ${targetPath} successfully!`);
}

buildFinalFlashbackHero().catch(console.error);
