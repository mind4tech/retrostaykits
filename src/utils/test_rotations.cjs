const sharp = require('sharp');

async function testRotations() {
  const angles = [-6, -9, -12];

  for (const angle of angles) {
    const rotated = await sharp('src/assets/images/atari_perfect_isolated.png')
      .rotate(angle, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .trim()
      .resize(118)
      .png()
      .toBuffer();

    await sharp(rotated).toFile(`src/assets/images/atari_rot_${Math.abs(angle)}.png`);
    console.log(`Saved atari_rot_${Math.abs(angle)}.png`);
  }
}

testRotations().catch(console.error);
