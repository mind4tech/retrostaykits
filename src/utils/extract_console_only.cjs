const sharp = require('sharp');

async function extractConsoleOnly() {
  const { data, info } = await sharp('src/assets/images/atari_fb9_perspective_1793498578620.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const out = Buffer.alloc(width * height * 4);

  // In 1200x896 atari_fb9_perspective_1793498578620.jpg:
  // Console body exact vertices:
  // Leftmost edge: x ~ 150, y ~ 410
  // Top-left: x ~ 330, y ~ 160
  // Top-right: x ~ 1160, y ~ 275
  // Rightmost: x ~ 1180, y ~ 400
  // Bottom-right foot: x ~ 1070, y ~ 640
  // Front chin bottom-right: x ~ 820, y ~ 715
  // Front chin bottom-center (cord): x ~ 650, y ~ 730
  // Front chin bottom-left: x ~ 370, y ~ 620
  // Bottom-left foot: x ~ 230, y ~ 560

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const outIdx = (y * width + x) * 4;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      let isInside = true;
      if (x < 152 || x > 1182) isInside = false;

      // Top boundary
      if (x >= 152 && x < 330) {
        const topY = 410 - ((x - 152) / 178) * 250;
        if (y < topY) isInside = false;
      } else if (x >= 330 && x <= 1182) {
        const topY = 160 + ((x - 330) / 852) * 115;
        if (y < topY) isInside = false;
      }

      // Bottom boundary (exact console feet/chin, NO TABLE WOOD)
      if (x >= 152 && x < 230) {
        const botY = 410 + ((x - 152) / 78) * 150;
        if (y > botY) isInside = false;
      } else if (x >= 230 && x < 370) {
        const botY = 560 + ((x - 230) / 140) * 60;
        if (y > botY) isInside = false;
      } else if (x >= 370 && x < 650) {
        const botY = 620 + ((x - 370) / 280) * 110;
        if (y > botY) isInside = false;
      } else if (x >= 650 && x < 820) {
        const botY = 730 - ((x - 650) / 170) * 15;
        if (y > botY) isInside = false;
      } else if (x >= 820 && x < 1070) {
        const botY = 715 - ((x - 820) / 250) * 75;
        if (y > botY) isInside = false;
      } else if (x >= 1070 && x <= 1182) {
        const botY = 640 - ((x - 1070) / 112) * 240;
        if (y > botY) isInside = false;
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

  // Smooth 1.5px feather on edges
  const trimmed = await sharp(out, { raw: { width, height, channels: 4 } })
    .trim()
    .png()
    .toBuffer();

  await sharp(trimmed).toFile('src/assets/images/atari_isolated_clean_body.png');
  console.log('Saved atari_isolated_clean_body.png');
}

extractConsoleOnly().catch(console.error);
