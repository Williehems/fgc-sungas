import sharp from "sharp";

// Builds the 1200x630 social share card from the site's own brand colors.
// Run with: node scripts/generate-og.mjs
// The old public/og.jpg was a generic cloud-and-desert stock photo, so every
// WhatsApp and Twitter preview showed an unrelated landscape.

const W = 1200;
const H = 630;

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#1C2B3A"/>
  <circle cx="1060" cy="120" r="260" fill="#2b3948" opacity="0.55"/>
  <circle cx="1120" cy="560" r="200" fill="#2b3948" opacity="0.35"/>

  <!-- Four logo quadrants: Savior, Baptizer, Healer, King. -->
  <g transform="translate(90 78)">
    <rect x="0" y="0" width="16" height="16" rx="2" fill="#EE3B41"/>
    <rect x="22" y="0" width="16" height="16" rx="2" fill="#F2A646"/>
    <rect x="0" y="22" width="16" height="16" rx="2" fill="#2867AE"/>
    <rect x="22" y="22" width="16" height="16" rx="2" fill="#CD4695"/>
  </g>

  <text x="150" y="94" fill="#F2A646" font-family="Georgia, 'Times New Roman', serif"
        font-size="20" letter-spacing="5">FOURSQUARE GOSPEL CHURCH</text>

  <text x="90" y="290" fill="#FFFFFF" font-family="Georgia, 'Times New Roman', serif"
        font-size="72" font-weight="bold">Foursquare Gospel</text>
  <text x="90" y="380" fill="#FFFFFF" font-family="Georgia, 'Times New Roman', serif"
        font-size="72" font-weight="bold">Church, Sungas</text>

  <rect x="90" y="424" width="92" height="4" rx="2" fill="#F2A646"/>

  <text x="90" y="486" fill="#F2A646" font-family="Georgia, 'Times New Roman', serif"
        font-size="24" letter-spacing="6">LAND OF FULFILLED DESTINY</text>

  <text x="90" y="552" fill="#F7F7F7" opacity="0.72"
        font-family="Arial, Helvetica, sans-serif" font-size="20">
    8th Kadiri Street, Bariga, Shomolu, Lagos, Nigeria
  </text>
</svg>
`;

await sharp(Buffer.from(svg))
  .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
  .toFile("public/og.jpg");

const meta = await sharp("public/og.jpg").metadata();
console.log(`public/og.jpg ${meta.width}x${meta.height} ${meta.format}`);
