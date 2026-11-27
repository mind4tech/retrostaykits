const sharp = require('sharp');

async function testAlignedGameDen() {
  console.log('1. Loading base pristine image...');
  const { data: baseData, info: baseInfo } = await sharp('src/assets/images/family_game_room_1793407849451.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const bw = baseInfo.width;
  const bh = baseInfo.height;
  const outBuf = Buffer.from(baseData);

  // 2. Clean credenza surface from x=105 to x=350, y=560 to y=710
  // This completely removes the books (x: 110-220), the NES (x: 220-320), and controller (x: 320-350)
  console.log('2. Removing books and old console, creating wide clean shelf...');
  for (let y = 560; y <= 710; y++) {
    for (let x = 105; x <= 350; x++) {
      const idx = (y * bw + x) * 3;
      // Wall seam slopes from y=590 at x=105 to y=600 at x=350
      const seamY = 590 + ((x - 105) / (350 - 105)) * 10;
      // Front bevel edge slopes from y=655 at x=105 to y=642 at x=350
      const frontBevelY = 655 - ((x - 105) / (350 - 105)) * 13;

      // Feather weights at boundaries (x near 105 and 350)
      let wX = 1;
      if (x < 115) wX = (x - 105) / 10;
      else if (x > 342) wX = (350 - x) / 8;

      let wY = 1;
      if (y < 566) wY = (y - 560) / 6;
      else if (y > 704) wY = (710 - y) / 6;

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
        // Credenza top shelf: rich dark walnut with lamp sheen from right
        const depth = (y - seamY) / (frontBevelY - seamY);
        const lamp = ((x - 105) / (350 - 105)) * 16;
        targetR = Math.round(23 + depth * 16 + lamp);
        targetG = Math.round(22 + depth * 15 + lamp * 0.9);
        targetB = Math.round(21 + depth * 14 + lamp * 0.8);
      } else if (y <= frontBevelY + 12) {
        // Front bevel shadow line
        targetR = 12; targetG = 12; targetB = 13;
      } else {
        // Cabinet front door
        const doorDepth = (y - frontBevelY - 12) / (710 - frontBevelY - 12);
        targetR = Math.round(14 + doorDepth * 5);
        targetG = Math.round(14 + doorDepth * 5);
        targetB = Math.round(15 + doorDepth * 5);
      }

      outBuf[idx] = Math.round(baseData[idx] * (1 - weight) + targetR * weight);
      outBuf[idx + 1] = Math.round(baseData[idx + 1] * (1 - weight) + targetG * weight);
      outBuf[idx + 2] = Math.round(baseData[idx + 2] * (1 - weight) + targetB * weight);
    }
  }

  // Save crop of cleaned credenza to verify
  await sharp(outBuf, { raw: { width: bw, height: bh, channels: 3 } })
    .extract({ left: 60, top: 540, width: 320, height: 180 })
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_clean_credenza_verified.jpg');

  console.log('Saved crop_clean_credenza_verified.jpg');
}

testAlignedGameDen().catch(console.error);
