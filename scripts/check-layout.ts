// Opens every deck in the built site and reports the slides whose content is
// clipped, leaves the slide or runs into the footer. It reads the print layout,
// which holds every slide of a deck at 1600x900 in its final state. Content
// must stay 16px above the footer, or its last line reads as part of it.
import { createReadStream, existsSync, globSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join } from "node:path";
import { chromium } from "playwright";

const out = join(import.meta.dirname, "../site/out");
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? "/", "http://local").pathname);
  const file = join(out, path, path.endsWith("/") ? "index.html" : "");
  if (!existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await page.emulateMedia({ media: "print" });

let slides = 0;
const problems: string[] = [];
for (const file of globSync("**/index.html", { cwd: out }).toSorted()) {
  const route = `/${file.slice(0, -"index.html".length)}`;
  await page.goto(origin + route, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const found = await page.evaluate(() =>
    [...document.querySelectorAll(".print .slide")].map((slide) => {
      const box = slide.getBoundingClientRect();
      const foot = slide.querySelector(".foot");
      const floor = foot ? foot.getBoundingClientRect().top - 16 : box.bottom;
      for (const el of slide.querySelectorAll<HTMLElement>("*")) {
        if (el.closest(".grain, .foot")) continue;
        const r = el.getBoundingClientRect();
        const name = `${el.tagName.toLowerCase()} "${el.textContent?.trim().slice(0, 40)}"`;
        if (r.height && r.bottom > floor + 1)
          return `${name} ends ${Math.round(r.bottom - floor)}px below the content area`;
        if (r.width && r.right > box.right + 1)
          return `${name} ends ${Math.round(r.right - box.right)}px past the right edge`;
        if (
          el.tagName === "PRE" &&
          (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
        )
          return `${name} is cut off`;
      }
      return "";
    }),
  );
  slides += found.length;
  found.forEach((problem, k) => {
    if (problem) problems.push(`${route}#${k + 1}: ${problem}`);
  });
}
await browser.close();
server.close();

console.log(problems.join("\n") || "no overflow");
console.log(`${slides} slides checked`);
if (problems.length > 0 || slides === 0) process.exitCode = 1;
