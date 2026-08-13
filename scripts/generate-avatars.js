#!/usr/bin/env node
// Generates placeholder SVG avatar files for each person/entity in data.json
// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require('fs');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require('path');

const avatars = [
  { file: 'emma-richardson.jpg', initials: 'ER', color: '#277C78' },
  { file: 'savory-bites-bistro.jpg', initials: 'SB', color: '#F2CDAC' },
  { file: 'daniel-carter.jpg', initials: 'DC', color: '#626070' },
  { file: 'sun-park.jpg', initials: 'SP', color: '#82C9D7' },
  { file: 'urban-services-hub.jpg', initials: 'US', color: '#3F82B2' },
  { file: 'liam-hughes.jpg', initials: 'LH', color: '#826CB0' },
  { file: 'lily-ramirez.jpg', initials: 'LR', color: '#934F6F' },
  { file: 'ethan-clark.jpg', initials: 'EC', color: '#93674F' },
  { file: 'james-thompson.jpg', initials: 'JT', color: '#597C7C' },
  { file: 'rina-sato.jpg', initials: 'RS', color: '#CAB361' },
  { file: 'serenity-spa-and-wellness.jpg', initials: 'SS', color: '#97A0AC' },
  { file: 'mark-edwards.jpg', initials: 'ME', color: '#7F9161' },
  { file: 'yuki-tanaka.jpg', initials: 'YT', color: '#BE6C49' },
  { file: 'piper-rose.jpg', initials: 'PR', color: '#C94736' },
  { file: 'sofia-chen.jpg', initials: 'SC', color: '#277C78' },
  { file: 'elevate-education.jpg', initials: 'EE', color: '#3F82B2' },
  { file: 'mason-martinez.jpg', initials: 'MM', color: '#626070' },
  { file: 'the-corner-diner.jpg', initials: 'CD', color: '#F2CDAC' },
  { file: 'swift-ride-share.jpg', initials: 'SR', color: '#82C9D7' },
  { file: 'aisha-patel.jpg', initials: 'AP', color: '#826CB0' },
  { file: 'pixel-palace.jpg', initials: 'PP', color: '#597C7C' },
  { file: 'green-plate-eatery.jpg', initials: 'GP', color: '#7F9161' },
  { file: 'ella-phillips.jpg', initials: 'EP', color: '#934F6F' },
  { file: 'technova-hardware.jpg', initials: 'TH', color: '#93674F' },
  { file: 'fresh-harvest-market.jpg', initials: 'FH', color: '#CAB361' },
  { file: 'spark-electric-solutions.jpg', initials: 'SE', color: '#BE6C49' },
  { file: 'harper-living.jpg', initials: 'HL', color: '#97A0AC' },
  { file: 'just-finance.jpg', initials: 'JF', color: '#3F82B2' },
  { file: 'aqua-flow-utilities.jpg', initials: 'AF', color: '#277C78' },
];

const outDir = path.join(__dirname, '../public/avatars');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

for (const av of avatars) {
  // We'll write an SVG file with the .jpg extension trick — browsers read SVGs
  // regardless of extension when served with correct MIME type from Next.js.
  // However since we set unoptimized:true, we can just write real SVG content.
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
  <rect width="40" height="40" rx="20" fill="${av.color}"/>
  <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle"
    font-family="Public Sans, system-ui, sans-serif" font-size="14" font-weight="700"
    fill="white">${av.initials}</text>
</svg>`;

  // Write as .svg but name with requested .jpg filename
  // (next/image with unoptimized will serve whatever the server returns)
  // Save both .svg and the .jpg filename (as svg content)
  const outPath = path.join(outDir, av.file.replace('.jpg', '.svg'));
  fs.writeFileSync(outPath, svgContent);

  // Also write with .jpg name (just the svg bytes, browsers tolerate it)
  const outPathJpg = path.join(outDir, av.file);
  fs.writeFileSync(outPathJpg, svgContent);

  console.log(`✓ ${av.file}`);
}

console.log(`\nGenerated ${avatars.length} avatar files in ${outDir}`);
