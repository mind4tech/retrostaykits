const sharp = require('sharp');
const fs = require('fs');

async function buildPerfectFb9Hero() {
  console.log('1. Loading base Florida room...');
  // Load family_game_den_florida_final.jpg (has Florida palm garden, father & girl with controllers, mother & boy without controllers, Pac-Man, aligned neon sign)
  const baseImg = sharp('src/assets/images/family_game_den_florida_final.jpg');
  const { data: baseData, info: baseInfo } = await baseImg.raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = baseInfo;
  const out = Buffer.from(baseData);

  // 2. Cleanly inpaint/remove the old Atari 2600 from credenza (x: 90..270, y: 565..650)
  // Reconstruct clean walnut table surface and clean wall behind it
  console.log('2. Inpainting clean credenza top...');
  for (let y = 560; y <= 650; y++) {
    for (let x = 95; x <= 265; x++) {
      const idx = (y * W + x) * C;
      
      if (y < 585) {
        // Wall region behind credenza
        // Wall color is warm greige ~ r:208, g:200, b:190 with smooth vertical gradient
        const wallY = Math.max(530, y - 40);
        const wallIdx = (wallY * W + x) * C;
        out[idx] = baseData[wallIdx];
        out[idx + 1] = baseData[wallIdx + 1];
        out[idx + 2] = baseData[wallIdx + 2];
      } else {
        // Credenza top walnut wood surface
        // Sample clean walnut wood from x: 275..360 on the right
        const sampleX = Math.min(W - 10, x + 160);
        const sampleIdx = (y * W + sampleX) * C;
        out[idx] = baseData[sampleIdx];
        out[idx + 1] = baseData[sampleIdx + 1];
        out[idx + 2] = baseData[sampleIdx + 2];
      }
    }
  }

  // 3. Build pristine transparent Atari Flashback 9 Gold unit from test_fb9_full_unit.jpg
  console.log('3. Extracting Atari Flashback 9 Gold console...');
  const { data: unitData, info: unitInfo } = await sharp('src/assets/images/test_fb9_full_unit.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const uW = unitInfo.width; // 720
  const uH = unitInfo.height; // 420
  
  // Find top edge for each column x
  const topEdge = new Int32Array(uW).fill(-1);
  for (let x = 80; x < uW; x++) {
    for (let y = 5; y < 220; y++) {
      const idx = (y * uW + x) * 3;
      const r = unitData[idx], g = unitData[idx + 1], b = unitData[idx + 2];
      const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
      if (brightness < 135) {
        topEdge[x] = y;
        break;
      }
    }
  }

  // Smooth top edge
  const smoothTop = new Float32Array(uW);
  for (let x = 80; x < uW; x++) {
    let sum = 0, count = 0;
    for (let k = -3; k <= 3; k++) {
      const nx = x + k;
      if (nx >= 80 && nx < uW && topEdge[nx] > 0) {
        sum += topEdge[nx];
        count++;
      }
    }
    smoothTop[x] = count > 0 ? (sum / count) : 20;
  }

  // Build alpha channel for the console
  const consoleAlpha = Buffer.alloc(uW * uH * 4);
  for (let y = 0; y < uH; y++) {
    for (let x = 0; x < uW; x++) {
      const inIdx = (y * uW + x) * 3;
      const outIdx = (y * uW + x) * 4;

      consoleAlpha[outIdx] = unitData[inIdx];
      consoleAlpha[outIdx + 1] = unitData[inIdx + 1];
      consoleAlpha[outIdx + 2] = unitData[inIdx + 2];

      let alpha = 0;

      // Inside horizontal console bounds (x between 90 and 715)
      if (x >= 90 && x <= 715) {
        const topY = smoothTop[x];
        
        // Console base and contact shadow reaches down to y ~ 310
        // Left edge slope: from x=90 to 200, slope goes from y=115 to y=240
        const leftBottomY = 115 + ((x - 90) / 110) * 125;
        
        if (x < 190 && y > leftBottomY) {
          alpha = 0;
        } else if (y >= topY - 1 && y <= 320) {
          // Top edge antialiasing
          let aTop = 1;
          if (y < topY + 2) {
            aTop = Math.max(0, Math.min(1, (y - (topY - 1)) / 3));
          }

          // Bottom edge feathering for natural contact shadow into the walnut table
          let aBottom = 1;
          if (y > 275) {
            aBottom = Math.max(0, Math.min(1, (320 - y) / 45));
          }

          // Left edge feathering
          let aLeft = 1;
          if (x < 110) {
            aLeft = Math.max(0, Math.min(1, (x - 90) / 20));
          }

          // Right edge feathering
          let aRight = 1;
          if (x > 700) {
            aRight = Math.max(0, Math.min(1, (715 - x) / 15));
          }

          alpha = aTop * aBottom * aLeft * aRight;
        }
      }

      // Preserve controller cables plugged into the front ports
      // Left cable: arches from (300, 260) down to (50, 420)
      // Right cable: arches from (530, 275) down to (200, 420)
      if (y > 270) {
        // Left cable path check
        const leftCableX = 300 - ((y - 270) / 150) * 250;
        const distLeft = Math.abs(x - leftCableX);
        if (distLeft < 7) {
          const cableA = Math.max(0, Math.min(1, (7 - distLeft) / 4));
          alpha = Math.max(alpha, cableA);
        }

        // Right cable path check
        const rightCableX = 530 - ((y - 270) / 150) * 330;
        const distRight = Math.abs(x - rightCableX);
        if (distRight < 7) {
          const cableA = Math.max(0, Math.min(1, (7 - distRight) / 4));
          alpha = Math.max(alpha, cableA);
        }
      }

      consoleAlpha[outIdx + 3] = Math.round(Math.max(0, Math.min(1, alpha)) * 255);
    }
  }

  // 4. Crop to active console bounding box and resize to scale
  console.log('4. Scaling and compositing onto credenza...');
  const trimmed = await sharp(consoleAlpha, { raw: { width: uW, height: uH, channels: 4 } })
    .png()
    .toBuffer();

  // Target size: width 175px (proportional, compact Atari Flashback 9 as requested: "un poco más pequeña")
  const targetW = 175;
  const targetH = Math.round((uH / uW) * targetW); // ~102px

  const scaledConsole = await sharp(trimmed)
    .resize(targetW, targetH)
    .png()
    .toBuffer();

  // 5. Composite onto the cleaned credenza
  // Position: left ~ 105, top ~ 562 (parallel to TV bottom edge and seated directly on the walnut credenza)
  const placeX = 105;
  const placeY = 562;

  const finalHero = await sharp(out, { raw: { width: W, height: H, channels: 3 } })
    .composite([{ input: scaledConsole, left: placeX, top: placeY }])
    .jpeg({ quality: 98 })
    .toBuffer();

  const finalTarget = 'src/assets/images/family_game_den_florida_final.jpg';
  await sharp(finalHero).toFile(finalTarget);
  console.log(`Saved ${finalTarget} successfully!`);

  // Also extract closeup crops to verify quality
  await sharp(finalTarget)
    .extract({ left: 70, top: 540, width: 330, height: 180 })
    .toFile('src/assets/images/check_final_console_closeup.jpg');

  console.log('Done building perfect hero image!');
}

buildPerfectFb9Hero().catch(console.error);
