const sharp = require('sharp');

async function extractHighResConsole() {
  const { data, info } = await sharp('src/assets/images/atari_fb9_perspective_1793498578620.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const out = Buffer.alloc(width * height * 4);

  // The console boundaries in 1200x896:
  // Top ridge: y ~ 160 to 280 (slopes from left at y~280 down-right? No, left is x~330, y~160 to right x~1160, y~270)
  // Let's find for each column x the top edge and bottom edge of the console
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const outIdx = (y * width + x) * 4;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Console body boundaries:
      // Leftmost tip: x ~ 150, y ~ 410
      // Top-left corner: x ~ 330, y ~ 165
      // Top-right corner: x ~ 1160, y ~ 275
      // Rightmost tip: x ~ 1180, y ~ 400
      // Bottom-right corner: x ~ 1070, y ~ 650
      // Bottom-left corner: x ~ 230, y ~ 560
      // Front chin center: x ~ 650, y ~ 730
      
      // Let's define the polygon of the console + contact shadow
      // Top boundary:
      // from (150, 410) up to (330, 165): y >= 410 - ((x - 150) / 180) * 245
      // from (330, 165) down-right to (1160, 275): y >= 165 + ((x - 330) / 830) * 110
      // Right boundary:
      // from (1160, 275) to (1180, 400) down to (1070, 680)
      // Bottom boundary (including contact shadow):
      // from (150, 410) down to (230, 580) to (650, 770) to (1070, 680)
      
      let isInside = true;
      if (x < 155 || x > 1180) isInside = false;

      // Top edge check
      if (x >= 155 && x < 330) {
        const topY = 410 - ((x - 155) / 175) * 245;
        if (y < topY) isInside = false;
      } else if (x >= 330 && x <= 1180) {
        const topY = 165 + ((x - 330) / 850) * 110;
        if (y < topY) isInside = false;
      }

      // Bottom edge check (keep shadow directly under feet, cut off before lower drawer)
      if (x >= 155 && x < 650) {
        const botY = 560 + ((x - 155) / 495) * 210;
        if (y > botY + 30) isInside = false;
      } else if (x >= 650 && x <= 1180) {
        const botY = 770 - ((x - 650) / 530) * 100;
        if (y > botY + 20) isInside = false;
      }

      // Left edge check
      if (x < 330 && y < 410) {
        const leftX = 155 + ((410 - y) / 245) * 175;
        if (x < leftX) isInside = false;
      }
      // Right edge check
      if (x > 1060 && y > 275) {
        const rightX = 1180 - Math.max(0, (y - 400) / 280) * 110;
        if (x > rightX) isInside = false;
      }

      if (isInside) {
        out[outIdx] = r;
        out[outIdx + 1] = g;
        out[outIdx + 2] = b;
        out[outIdx + 3] = 255;
      } else {
        out[outIdx] = 0;
        out[outIdx + 1] = 0;
        out[outIdx + 2] = 0;
        out[outIdx + 3] = 0;
      }
    }
  }

  const trimmed = await sharp(out, { raw: { width, height, channels: 4 } })
    .trim()
    .png()
    .toBuffer();

  await sharp(trimmed).toFile('src/assets/images/atari_highres_cutout.png');
  console.log('Saved atari_highres_cutout.png');
}

extractHighResConsole().catch(console.error);
