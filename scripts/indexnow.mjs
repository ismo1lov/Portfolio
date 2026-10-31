/**
 * Submit every URL from client/public/sitemap.xml to IndexNow.
 *
 * IndexNow distributes the URLs to participating search engines
 * (Bing, Yandex, Seznam, Naver, ...). Run it after a production deploy:
 *
 *   npm run indexnow
 *
 * The key file must be deployed and publicly reachable at:
 *   https://ismo1lov.uz/<KEY>.txt
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const SITEMAP = path.join(ROOT, "client", "public", "sitemap.xml");

const HOST = "ismo1lov.uz";
const KEY = "d149d57ad4c8033da66bfc6acb508fb3";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const xml = await readFile(SITEMAP, "utf8");
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());

if (urlList.length === 0) {
  console.error(`No <loc> entries found in ${SITEMAP}`);
  process.exit(1);
}

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
});

console.log(`Submitted ${urlList.length} URL(s) to IndexNow: HTTP ${response.status}`);

if (!response.ok) {
  console.error(await response.text());
  process.exit(1);
}
