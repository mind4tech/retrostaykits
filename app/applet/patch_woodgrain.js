const sharp = require('sharp');
const fs = require('fs');

async function main() {
  const inputPath = 'src/assets/images/deluxe_level_up_single_line_1793295466421.jpg';
  const outputPath = 'src/assets/images/deluxe_clean_wood_final.jpg';

  const image = sharp(inputPath);
  const metadata = await image.metadata();
  const { width, height } = metadata;

  const { data, info } = await sharp(inputPath)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const channels = info.channels;

  // Let's inspect the text region:
  // In the crop (400x120 at +400, +560):
  // X: 400 + 105 = 505 to 400 + 300 = 700
  // Y: 560 + 20 = 580 to 560 + 62 = 622
  //
  // We can clone woodgrain from the left: [X - 190] or from right: [X + 190].
  // Notice woodgrain has horizontal grain lines, so preserving the exact Y coordinate
  // and copying from adjacent clean woodgrain maintains perfect grain direction!
  
  const targetX1 = 502;
  const targetX2 = 700;
  const targetY1 = 580;
  const targetY2 = 624;

  const blendWidth = 12;

  for (let y = targetY1; y <= targetY2; y++) {
    for (let x = targetX1; x <= targetX2; x++) {
      // Relative position in text region: 0 (left) to 1 (right)
      const t = (x - targetX1) / (targetX2 - targetX1);
      
      // Sample source from left clean wood (around x - 180) and right clean wood (around x + 180)
      const sourceXLeft = Math.max(320, x - 185);
      const sourceXRight = Math.min(width - 50, x + 185);

      // Interpolate source based on t
      const targetIdx = (y * width + x) * channels;
      const leftIdx = (y * width + sourceXLeft) * channels;
      const rightIdx = (y * width + sourceXRight) * channels;

      // Calculate border feathering
      let alpha = 1.0;
      const distFromLeft = x - targetX1;
      const distFromRight = targetX2 - x;
      const distFromTop = y - targetY1;
      const distFromBottom = targetY2 - y;

      const minDist = Math.min(distFromLeft, distFromRight, distFromTop, distFromBottom);
      if (minDist < blendWidth) {
        alpha = minDist / blendWidth;
      }

      for (let c = 0; c < 3; c++) {
        // Weighted blend of left source and right source
        const patchVal = (1 - t) * data[leftIdx + c] + t * data[rightIdx + c];
        // Blend patch into original using alpha
        data[targetIdx + c] = Math.round((1 - alpha) * data[targetIdx + c] + alpha * patchVal);
      }
    }
  }

  await sharp(data, {
    raw: {
      width,
      height,
      channels
    }
  })
  .jpeg({ quality: 96 })
  .toFile(outputPath);

  console.log('Saved to', outputPath);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
