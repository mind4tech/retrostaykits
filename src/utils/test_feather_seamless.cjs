const sharp = require('sharp');

async function testFeatheredSeamless() {
  const { data: base, info } = await sharp('src/assets/images/crop_console_area.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const cleaned = Buffer.from(base);

  // Bounds for inpainting
  const minX = 35;
  const maxX = 218;
  const minY = 24;
  const maxY = 104;

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const idx = (y * width + x) * channels;
      const seamY = 51 + ((x - minX) / (maxX - minX)) * 5.5;

      // Calculate 2D feather weight [0, 1]
      let weightX = 1;
      if (x < minX + 12) weightX = (x - minX) / 12;
      else if (x > maxX - 16) weightX = (maxX - x) / 16;

      let weightY = 1;
      if (y < minY + 10) weightY = (y - minY) / 10;
      else if (y > maxY - 6) weightY = (maxY - y) / 6;

      // Smooth step weight
      let weight = weightX * weightY;
      weight = weight * weight * (3 - 2 * weight); // smoothstep

      if (weight <= 0) continue;

      let targetR, targetG, targetB;

      if (y < seamY) {
        // Wall: sample from y = 14 to 22 at column x
        // Sample with a small 3x3 average around y=18
        const sampleY = Math.min(22, Math.max(12, Math.round(18 + (y - minY) * 0.1)));
        const sIdx = (sampleY * width + x) * channels;
        // Shadow factor increasing towards credenza
        const shadow = 1 - ((y - minY) / (seamY - minY)) * 0.05;
        targetR = Math.round(base[sIdx] * shadow);
        targetG = Math.round(base[sIdx + 1] * shadow);
        targetB = Math.round(base[sIdx + 2] * shadow);
      } else {
        // Credenza top shelf
        const depth = (y - seamY) / (maxY - seamY);
        // Sample credenza grain from clean right side (x: 212-218) at this depth
        const refY = Math.min(height - 1, Math.max(0, Math.round(seamY + depth * (maxY - seamY))));
        const refIdx = (refY * width + Math.min(width - 2, Math.round(maxX - 4))) * channels;
        
        // Base credenza color + subtle grain from reference + lamp gradient
        const lamp = ((x - minX) / (maxX - minX)) * 8;
        targetR = Math.round(base[refIdx] * 0.7 + (22 + depth * 14 + lamp) * 0.3);
        targetG = Math.round(base[refIdx + 1] * 0.7 + (21 + depth * 13 + lamp * 0.9) * 0.3);
        targetB = Math.round(base[refIdx + 2] * 0.7 + (19 + depth * 12 + lamp * 0.8) * 0.3);
      }

      // Blend with base using smooth weight
      cleaned[idx] = Math.round(base[idx] * (1 - weight) + targetR * weight);
      cleaned[idx + 1] = Math.round(base[idx + 1] * (1 - weight) + targetG * weight);
      cleaned[idx + 2] = Math.round(base[idx + 2] * (1 - weight) + targetB * weight);
    }
  }

  const cleanedBuf = await sharp(cleaned, { raw: { width, height, channels } })
    .jpeg({ quality: 98 })
    .toBuffer();

  const atariWidth = 114;
  const atariBuf = await sharp('src/assets/images/atari_perfect_isolated.png')
    .resize(atariWidth)
    .png()
    .toBuffer();
  const atariMeta = await sharp(atariBuf).metadata();

  const shadowSvg = Buffer.from(`
    <svg width="${atariWidth + 24}" height="22" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#020202" stop-opacity="0.95" />
          <stop offset="55%" stop-color="#020202" stop-opacity="0.5" />
          <stop offset="100%" stop-color="#020202" stop-opacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="${(atariWidth + 24)/2}" cy="11" rx="${atariWidth * 0.44}" ry="6" fill="url(#sh)" />
    </svg>
  `);

  const atariX = 64;
  const atariY = 36;

  await sharp(cleanedBuf)
    .composite([
      { input: shadowSvg, left: atariX - 12, top: atariY + atariMeta.height - 8 },
      { input: atariBuf, left: atariX, top: atariY }
    ])
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_feathered_seamless.jpg');

  console.log('Saved crop_feathered_seamless.jpg');
}

testFeatheredSeamless().catch(console.error);
