const sharp = require('sharp');

async function testAlignedNeon() {
  console.log('1. Loading base image...');
  const { data: baseData, info } = await sharp('src/assets/images/family_atari_gameden_10yo_1793536374350.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const out = Buffer.from(baseData);

  // 2. Clean wall area where previous sign was (x: 85 to 355, y: 35 to 240)
  // Use feathered boundary so it dissolves seamlessly into existing wall
  const minX = 75, maxX = 365, minY = 30, maxY = 245;
  const feather = 20;

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const idx = (y * width + x) * channels;

      // Distance to border for smooth feathering
      const distLeft = x - minX;
      const distRight = maxX - x;
      const distTop = y - minY;
      const distBottom = maxY - y;
      const distEdge = Math.min(distLeft, distRight, distTop, distBottom);

      let alpha = Math.min(1, Math.max(0, distEdge / feather));
      alpha = alpha * alpha * (3 - 2 * alpha); // smoothstep

      if (alpha <= 0) continue;

      const u = (x - minX) / (maxX - minX);
      const v = (y - minY) / (maxY - minY);

      const leftIdx = (y * width + (minX - 5)) * channels;
      const rightIdx = (y * width + (maxX + 5)) * channels;
      const topIdx = ((minY - 5) * width + x) * channels;
      const botIdx = ((maxY + 5) * width + x) * channels;

      const horizR = baseData[leftIdx] * (1 - u) + baseData[rightIdx] * u;
      const horizG = baseData[leftIdx + 1] * (1 - u) + baseData[rightIdx + 1] * u;
      const horizB = baseData[leftIdx + 2] * (1 - u) + baseData[rightIdx + 2] * u;

      const vertR = baseData[topIdx] * (1 - v) + baseData[botIdx] * v;
      const vertG = baseData[topIdx + 1] * (1 - v) + baseData[botIdx + 1] * v;
      const vertB = baseData[topIdx + 2] * (1 - v) + baseData[botIdx + 2] * v;

      const wallR = (horizR + vertR) * 0.5;
      const wallG = (horizG + vertG) * 0.5;
      const wallB = (horizB + vertB) * 0.5;

      // Subtle fine plaster texture noise
      const noise = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * 3 - 1.5;

      out[idx] = Math.round(baseData[idx] * (1 - alpha) + (wallR + noise) * alpha);
      out[idx + 1] = Math.round(baseData[idx + 1] * (1 - alpha) + (wallG + noise) * alpha);
      out[idx + 2] = Math.round(baseData[idx + 2] * (1 - alpha) + (wallB + noise) * alpha);
    }
  }

  // 3. Create SVG neon sign with exact affine matrix alignment
  // TV top slope = 0.080 (θ = 4.57°), TV left slope = 0.012 (φ = 0.69°)
  const cosTheta = 0.9968;
  const sinTheta = 0.080;
  const sinPhi = 0.012;
  const cosPhi = 0.9999;

  // Let's create sign in a local 240 x 140 coordinate space:
  // Center above TV horizontally: TV center = 225
  // Origin e ~ 115, f ~ 60
  const e = 108;
  const f = 65;

  const svgW = 1200;
  const svgH = 896;

  const neonSvg = Buffer.from(`
    <svg width="${svgW}" height="${svgH}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Soft ambient wall glow -->
        <filter id="wallBloom" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="16" />
        </filter>

        <!-- Orange neon glow -->
        <filter id="orangeGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="b2" />
          <feMerge>
            <feMergeNode in="b1" />
            <feMergeNode in="b2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <!-- Cyan neon glow -->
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

      <!-- Affine perspective transform: horizontal lines parallel to TV top, vertical lines parallel to TV left -->
      <g transform="matrix(${cosTheta} ${sinTheta} ${sinPhi} ${cosPhi} ${e} ${f})">
        <!-- 1. Ambient wall light bloom (orange upper, cyan lower) -->
        <ellipse cx="115" cy="46" rx="75" ry="26" fill="#FF8800" opacity="0.30" filter="url(#wallBloom)" />
        <ellipse cx="115" cy="98" rx="65" ry="24" fill="#00C8FF" opacity="0.26" filter="url(#wallBloom)" />

        <!-- 2. Neon Rounded Border Tube -->
        <rect x="15" y="10" width="202" height="122" rx="18" ry="18"
              fill="none" stroke="#FF7700" stroke-width="4.5" opacity="0.8" filter="url(#orangeGlow)" />
        <rect x="15" y="10" width="202" height="122" rx="18" ry="18"
              fill="none" stroke="#FFF5E5" stroke-width="1.6" />

        <!-- 3. "GAME" - Line 1 (Amber Orange) -->
        <!-- Outer glow -->
        <text x="116" y="58" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="42" letter-spacing="4"
              fill="none" stroke="#FF5500" stroke-width="7" opacity="0.75" filter="url(#orangeGlow)">GAME</text>
        <!-- Mid tube -->
        <text x="116" y="58" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="42" letter-spacing="4"
              fill="none" stroke="#FFA020" stroke-width="3.6" filter="url(#orangeGlow)">GAME</text>
        <!-- Hot core -->
        <text x="116" y="58" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="42" letter-spacing="4"
              fill="none" stroke="#FFFBF0" stroke-width="1.4">GAME</text>

        <!-- 4. "DEN" - Line 2 (Electric Cyan) -->
        <!-- Outer glow -->
        <text x="116" y="108" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="42" letter-spacing="4"
              fill="none" stroke="#0077EE" stroke-width="7" opacity="0.75" filter="url(#cyanGlow)">DEN</text>
        <!-- Mid tube -->
        <text x="116" y="108" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="42" letter-spacing="4"
              fill="none" stroke="#00E5FF" stroke-width="3.6" filter="url(#cyanGlow)">DEN</text>
        <!-- Hot core -->
        <text x="116" y="108" text-anchor="middle" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="42" letter-spacing="4"
              fill="none" stroke="#F0FCFF" stroke-width="1.4">DEN</text>
      </g>
    </svg>
  `);

  console.log('4. Compositing neon onto cleaned wall...');
  const cleanedBuffer = await sharp(out, { raw: { width, height, channels } })
    .jpeg({ quality: 98 })
    .toBuffer();

  const finalBuffer = await sharp(cleanedBuffer)
    .composite([{ input: neonSvg, left: 0, top: 0 }])
    .jpeg({ quality: 97 })
    .toBuffer();

  await sharp(finalBuffer)
    .extract({ left: 30, top: 10, width: 380, height: 320 })
    .toFile('src/assets/images/check_aligned_neon_test.jpg');

  console.log('Saved check_aligned_neon_test.jpg');
}

testAlignedNeon().catch(console.error);
