const sharp = require('sharp');
const fs = require('fs');

async function compositeAtariOnCredenza() {
  const baseImg = sharp('src/assets/images/family_game_den_perfect.jpg');
  const baseMeta = await baseImg.metadata();
  console.log('Base dimensions:', baseMeta.width, 'x', baseMeta.height);

  // 1. Clean the console transparent PNG (remove bottom-right 2px artifact)
  const { data: atariData, info: atariInfo } = await sharp('src/assets/images/atari_fb9_isolated_perfect.png')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const cleanedAtari = Buffer.from(atariData);
  // Clear the tiny bottom right artifact (y > height - 10, x > width - 15)
  for (let y = atariInfo.height - 12; y < atariInfo.height; y++) {
    for (let x = atariInfo.width - 20; x < atariInfo.width; x++) {
      const idx = (y * atariInfo.width + x) * 4;
      cleanedAtari[idx + 3] = 0;
    }
  }

  // Save the super clean transparent Atari
  const atariCleanedBuf = await sharp(cleanedAtari, {
    raw: { width: atariInfo.width, height: atariInfo.height, channels: 4 }
  }).trim().png().toBuffer();

  await sharp(atariCleanedBuf).toFile('src/assets/images/atari_clean_final.png');

  // Let's get the cleaned Atari dimensions
  const atariCleanMeta = await sharp(atariCleanedBuf).metadata();
  console.log('Atari clean size:', atariCleanMeta.width, 'x', atariCleanMeta.height);

  // Resize Atari to natural scale on credenza
  // Width ~ 118px gives an ideal proportion next to the book stack and under the TV
  const targetWidth = 120;
  const targetHeight = Math.round((atariCleanMeta.height / atariCleanMeta.width) * targetWidth);
  
  const resizedAtari = await sharp(atariCleanedBuf)
    .resize(targetWidth, targetHeight, { fit: 'inside' })
    .png()
    .toBuffer();

  // Create an inpainting patch for the credenza to erase the NES cleanly
  // In family_game_den_perfect.jpg:
  // NES is located roughly from x: 180 to 275, y: 575 to 645.
  // Controller is located from x: 275 to 330, y: 620 to 650.
  // Credenza top surface runs from y: 595 (back wall seam) to y: 645 (front edge).
  // Wall is above y: 595.
  
  // Let's create a credenza background patch:
  const patchWidth = 180;
  const patchHeight = 110;
  const patchLeft = 170;
  const patchTop = 560;

  // Extract the original region
  const { data: patchData } = await sharp('src/assets/images/family_game_den_perfect.jpg')
    .extract({ left: patchLeft, top: patchTop, width: patchWidth, height: patchHeight })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const cleanedPatch = Buffer.from(patchData);

  // Sample wall color from top-left of patch (y: 10, x: 10)
  // Sample credenza surface color from dark clean area (y: 75, x: 15)
  // We seamlessly paint over the NES box and controller:
  for (let y = 0; y < patchHeight; y++) {
    // Back wall seam line slopes slightly: y ~ 32 + (x / patchWidth) * 3
    const seamY = 32 + (y / patchHeight) * 2;
    // Front credenza bevel line: y ~ 85
    
    for (let x = 0; x < patchWidth; x++) {
      const idx = (y * patchWidth + x) * 3;
      
      // If inside the NES or controller area
      // NES box: x between 25 and 115, y between 15 and 82
      // Controller: x between 110 and 155, y between 55 and 85
      const isInsideNES = (x >= 25 && x <= 115 && y >= 15 && y <= 82);
      const isInsideController = (x >= 110 && x <= 155 && y >= 55 && y <= 85);

      if (isInsideNES || isInsideController) {
        if (y < seamY) {
          // Wall region: smooth warm wall gradient
          // Wall color: r ~ 170 + slight warm variation, g ~ 152, b ~ 138
          const factor = (y / seamY);
          cleanedPatch[idx] = Math.round(175 - factor * 8 + (Math.sin(x*0.1) * 2));
          cleanedPatch[idx + 1] = Math.round(157 - factor * 8);
          cleanedPatch[idx + 2] = Math.round(142 - factor * 7);
        } else if (y <= 85) {
          // Credenza top surface: dark charcoal/black wood with subtle depth
          // Closer to front (higher y) has slightly warmer reflection from lamp
          const depth = (y - seamY) / (85 - seamY);
          const lampInfluence = (x / patchWidth) * 12;
          cleanedPatch[idx] = Math.round(28 + depth * 14 + lampInfluence);
          cleanedPatch[idx + 1] = Math.round(29 + depth * 15 + lampInfluence * 0.9);
          cleanedPatch[idx + 2] = Math.round(31 + depth * 15 + lampInfluence * 0.8);
        } else {
          // Front edge / drop down: dark shadow
          cleanedPatch[idx] = Math.round(18 + (x / patchWidth) * 4);
          cleanedPatch[idx + 1] = Math.round(19 + (x / patchWidth) * 4);
          cleanedPatch[idx + 2] = Math.round(20 + (x / patchWidth) * 4);
        }
      }
    }
  }

  // Save the cleaned credenza background
  const cleanedCredenzaJpeg = await sharp(cleanedPatch, {
    raw: { width: patchWidth, height: patchHeight, channels: 3 }
  }).jpeg({ quality: 95 }).toBuffer();

  // Create soft contact shadow for the Atari console
  const shadowSvg = `
    <svg width="${targetWidth + 40}" height="${targetHeight + 25}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#000000" stop-opacity="0.85" />
          <stop offset="60%" stop-color="#000000" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0" />
        </radialGradient>
      </defs>
      <!-- Deep contact shadow directly under feet -->
      <ellipse cx="${(targetWidth + 40) / 2}" cy="${targetHeight + 10}" rx="${targetWidth * 0.46}" ry="9" fill="url(#shadow)" />
      <!-- Ambient lamp-cast soft shadow slightly to left/rear -->
      <ellipse cx="${(targetWidth + 40) / 2 - 8}" cy="${targetHeight + 12}" rx="${targetWidth * 0.52}" ry="12" fill="url(#shadow)" opacity="0.6" />
    </svg>
  `;
  const shadowPng = Buffer.from(shadowSvg);

  // Compose Atari onto the cleaned credenza patch
  const atariXInPatch = 35;
  const atariYInPatch = 28;

  const patchComposed = await sharp(cleanedCredenzaJpeg)
    .composite([
      {
        input: shadowPng,
        left: atariXInPatch - 20,
        top: atariYInPatch - 5,
      },
      {
        input: resizedAtari,
        left: atariXInPatch,
        top: atariYInPatch,
      }
    ])
    .jpeg({ quality: 95 })
    .toBuffer();

  // Now composite this patch onto the pristine base image
  await sharp('src/assets/images/family_game_den_perfect.jpg')
    .composite([
      {
        input: patchComposed,
        left: patchLeft,
        top: patchTop,
      }
    ])
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/family_game_den_atari_fb9_v2.jpg');

  console.log('Saved family_game_den_atari_fb9_v2.jpg successfully!');
}

compositeAtariOnCredenza().catch(console.error);
