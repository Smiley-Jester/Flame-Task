import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#090909"/>
  <path d="M32 8c2.4 7 10 12.2 13.6 18.2 3.2 5.4 2.6 12.6-1.4 17.4C40.6 48.4 35.6 51 32 51s-8.6-2.6-12.2-7.4c-4-4.8-4.6-12-1.4-17.4C22 20.2 29.6 15 32 8z" fill="#e10600"/>
  <path d="M32 22c1.2 3.4 4.4 5.6 6 8.4 1.4 2.4 1.1 5.6-.7 7.8-1.4 1.8-3.6 2.8-5.3 2.8s-3.9-1-5.3-2.8c-1.8-2.2-2.1-5.4-.7-7.8 1.6-2.8 4.8-5 6-8.4z" fill="#ffd0c8"/>
</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const size of [180, 192, 512]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:#090909">${svg.replace('viewBox="0 0 64 64"', `viewBox="0 0 64 64" width="${size}" height="${size}"`)}</body></html>`,
  );
  const buf = await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: size, height: size } });
  writeFileSync(`/workspace/public/icon-${size}.png`, buf);
}
await browser.close();
console.log("icons written");
