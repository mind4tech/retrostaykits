const sharp = require('sharp');

async function testSvgNeonOnCleanWall() {
  const width = 280;
  const height = 160;

  const cleanWallBuf = await sharp('src/assets/images/family_game_room_1793407849451.jpg')
    .extract({ left: 60, top: 85, width: width, height: height })
    .jpeg({ quality: 98 })
    .toBuffer();

  // Angle parallel to TV top: +12.7 degrees
  // Center of sign roughly at (135, 75)
  const neonSvg = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Orange neon glow filters -->
        <filter id="orangeGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <!-- Cyan neon glow filters -->
        <filter id="cyanGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="softSpill" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="14" />
        </filter>
      </defs>

      <g transform="rotate(12.7 135 65)">
        <!-- 1. Ambient wall light spill (warm orange on left, cyan on right) -->
        <ellipse cx="85" cy="65" rx="65" ry="24" fill="#FF7700" opacity="0.32" filter="url(#softSpill)" />
        <ellipse cx="185" cy="65" rx="55" ry="24" fill="#00C8FF" opacity="0.28" filter="url(#softSpill)" />

        <!-- 2. Neon Rounded Border Tube -->
        <!-- Outer orange half border -->
        <rect x="22" y="32" width="226" height="66" rx="14" ry="14"
              fill="none" stroke="#FF8A00" stroke-width="4.5" opacity="0.85" filter="url(#orangeGlow)" />
        <rect x="22" y="32" width="226" height="66" rx="14" ry="14"
              fill="none" stroke="#FFF5E5" stroke-width="1.8" />

        <!-- 3. Neon Letters "GAME" (Orange/Amber) -->
        <!-- Deep glow -->
        <text x="38" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FF5500" stroke-width="7" opacity="0.75" filter="url(#orangeGlow)">GAME</text>
        <!-- Mid glow -->
        <text x="38" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FFA020" stroke-width="4" filter="url(#orangeGlow)">GAME</text>
        <!-- Hot core -->
        <text x="38" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#FFFBF0" stroke-width="1.6">GAME</text>

        <!-- 4. Neon Letters "DEN" (Cyan/Ice Blue) -->
        <!-- Deep glow -->
        <text x="156" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#0088FF" stroke-width="7" opacity="0.75" filter="url(#cyanGlow)">DEN</text>
        <!-- Mid glow -->
        <text x="156" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#00E5FF" stroke-width="4" filter="url(#cyanGlow)">DEN</text>
        <!-- Hot core -->
        <text x="156" y="77" font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="34" letter-spacing="3"
              fill="none" stroke="#F0FCFF" stroke-width="1.6">DEN</text>
      </g>
    </svg>
  `);

  await sharp(cleanWallBuf)
    .composite([
      { input: neonSvg }
    ])
    .jpeg({ quality: 95 })
    .toFile('src/assets/images/crop_svg_neon_wall.jpg');

  console.log('Saved crop_svg_neon_wall.jpg');
}

testSvgNeonOnCleanWall().catch(console.error);
