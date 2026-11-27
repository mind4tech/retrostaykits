const sharp = require('sharp');

async function cleanCredenzaWide() {
  const { data: base, info } = await sharp('src/assets/images/family_game_room_1793407849451.jpg')
    .raw().toBuffer({ resolveWithObject: true });
  const { width: bw, height: bh, channels } = info;
  const out = Buffer.from(base);

  // Region to clean: x from 95 to 270, y from 560 to 665
  // Left: after the small white vase plant (x ~ 95)
  // Right: before the speaker (x ~ 270)
  // Top: wall above seam (y ~ 560 to 595)
  // Bottom: front bevel of credenza (y ~ 650)
  
  // Let's inspect credenza top surface line:
  // Seam with wall: at x=95 -> y ~ 590; at x=270 -> y ~ 595
  // Front bevel edge: at x=95 -> y ~ 655; at x=270 -> y ~ 645

  for (let y = 560; y <= 660; y++) {
    for (let x = 95; x <= 270; x++) {
      const idx = (y * bw + x) * channels;
      const seamY = 590 + ((x - 95) / (270 - 95)) * 5;
      const frontBevelY = 655 - ((x - 95) / (270 - 95)) * 10;

      if (y < seamY) {
        // Wall area: sample from y = 550 (clean wall above credenza and below TV)
        const sIdx = (550 * bw + x) * channels;
        const shadow = 1 - ((y - 550) / (seamY - 550)) * 0.05;
        out[idx] = Math.round(base[sIdx] * shadow);
        out[idx + 1] = Math.round(base[sIdx + 1] * shadow);
        out[idx + 2] = Math.round(base[sIdx + 2] * shadow);
      } else if (y <= frontBevelY) {
        // Credenza top shelf: dark charcoal wood with warm lamp light from right
        const depth = (y - seamY) / (frontBevelY - seamY);
        const lamp = ((x - 95) / (270 - 95)) * 14;
        out[idx] = Math.round(24 + depth * 16 + lamp);
        out[idx + 1] = Math.round(23 + depth * 15 + lamp * 0.9);
        out[idx + 2] = Math.round(22 + depth * 14 + lamp * 0.8);
      } else {
        // Front face / cabinet doors: deep charcoal dark
        out[idx] = Math.round(15 + ((x - 95) / (270 - 95)) * 4);
        out[idx + 1] = Math.round(15 + ((x - 95) / (270 - 95)) * 4);
        out[idx + 2] = Math.round(16 + ((x - 95) / (270 - 95)) * 4);
      }
    }
  }

  // Extract a 350x200 crop around credenza to verify cleanliness
  await sharp(out, { raw: { width: bw, height: bh, channels } })
    .extract({ left: 60, top: 540, width: 300, height: 180 })
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_wide_clean_credenza.jpg');

  console.log('Saved crop_wide_clean_credenza.jpg');
}

cleanCredenzaWide().catch(console.error);
