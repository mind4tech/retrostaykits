const sharp = require('sharp');
const fs = require('fs');

async function inspectAndExtract() {
  const srcPath = 'public/assets/aistudio/Screenshot_2026-10-29_at_12-08-02_Amazon.com_Atari_Flashback_9_Gold_-_Electronic_Games_Video_Games_fed46a42.png';
  const meta = await sharp(srcPath).metadata();
  console.log('Source image dimensions:', meta.width, 'x', meta.height);

  // In the 320x240 (or whatever size) screenshot, let's inspect pixel values or dump a high-quality crop
  // Let's get raw pixel buffer
  const { data, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  console.log('Info:', info);

  // Let's find the bounding box of the console (excluding the joysticks on the right, or including joysticks)
  // Let's create an isolated console with transparent background
  // Background is white/light gray (r>230, g>230, b>230)
  // The blue dots in top left are around r < 100, b > 200.
  
  // Console is roughly:
  // x: 30 to 205, y: 70 to 160 (if 320x240)
  // Let's create an alpha mask where non-white pixels of the console are opaque
  const maskBuffer = Buffer.alloc(info.width * info.height * 4);
  
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const idx = (y * info.width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      // Console region roughly x < 205, y > 60
      // Detect if this is background (white/off-white or blue pattern dots outside console)
      const isWhite = r > 240 && g > 240 && b > 240;
      const isBlueDot = b > 200 && r < 120 && g < 180 && (x < 120 && y < 100);

      // We only want the console itself (and maybe the front joystick if we want)
      if (x < 205 && y > 65 && y < 165 && !isWhite && !isBlueDot) {
        maskBuffer[idx] = r;
        maskBuffer[idx + 1] = g;
        maskBuffer[idx + 2] = b;
        maskBuffer[idx + 3] = 255;
      } else {
        maskBuffer[idx] = 0;
        maskBuffer[idx + 1] = 0;
        maskBuffer[idx + 2] = 0;
        maskBuffer[idx + 3] = 0;
      }
    }
  }

  await sharp(maskBuffer, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toFile('src/assets/images/extracted_user_fb9.png');

  console.log('Saved extracted_user_fb9.png');
}

inspectAndExtract().catch(console.error);
