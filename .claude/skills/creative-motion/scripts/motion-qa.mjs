#!/usr/bin/env node
// QA visual de páginas animadas: screenshots ao longo do scroll (desktop + mobile),
// long tasks, CLS, erros de console e checagem de prefers-reduced-motion.
// Uso: node motion-qa.mjs <url> [outDir] [--steps 8] [--wait 450] [--hd] [--frames "<seletor>"]
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require("playwright"); }
catch { playwright = require(require.resolve("playwright", { paths: [process.cwd()] })); }
const { chromium } = playwright;

const args = process.argv.slice(2);
const url = args.find((a) => /^https?:|^file:/.test(a));
if (!url) { console.error("Uso: node motion-qa.mjs <url> [outDir] [--steps 8] [--wait 450] [--hd] [--frames sel]"); process.exit(1); }
const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const outDir = args.find((a, i) => i > 0 && !a.startsWith("--") && a !== url && !args[i - 1]?.startsWith("--")) || ".qa-motion";
const STEPS = Number(flag("steps", 8));
const WAIT = Number(flag("wait", 450));
const HD = args.includes("--hd");
const FRAMES_SEL = flag("frames", null);
fs.mkdirSync(outDir, { recursive: true });

const profiles = [
  { name: "desktop", viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false },
  { name: "mobile", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

const INIT = () => {
  window.__qa = { longTasks: [], cls: 0 };
  try {
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__qa.longTasks.push(Math.round(e.duration))))
      .observe({ type: "longtask", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__qa.cls += e.value; }))
      .observe({ type: "layout-shift", buffered: true });
  } catch {}
};

const hiddenText = () => [...document.querySelectorAll("h1,h2,h3,h4,p,li,a,button,span")]
  .filter((el) => el.textContent.trim().length > 2 && el.getClientRects().length)
  .filter((el) => { const s = getComputedStyle(el); return s.visibility === "hidden" || Number(s.opacity) < 0.05; })
  .slice(0, 20).map((el) => `${el.tagName.toLowerCase()}: ${el.textContent.trim().slice(0, 60)}`);

async function run(browser, profile, reduced) {
  const tag = `${profile.name}${reduced ? "-reduced" : ""}`;
  const ctx = await browser.newContext({ ...profile, deviceScaleFactor: HD ? 2 : 1, reducedMotion: reduced ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  const errors = []; const failed = [];
  page.on("pageerror", (e) => errors.push(String(e.message)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("requestfailed", (r) => failed.push(`${r.failure()?.errorText} ${r.url()}`));
  await page.addInitScript(INIT);
  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch(() => page.goto(url, { waitUntil: "load" }));
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForTimeout(800);
  const clsLoad = await page.evaluate(() => window.__qa?.cls ?? 0);
  const shots = [];
  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let i = 0; i <= STEPS; i++) {
    const target = Math.round((total * i) / STEPS);
    const cur = await page.evaluate(() => scrollY);
    if (profile.isMobile) await page.evaluate((y) => scrollTo(0, y), target);
    else { const dy = target - cur; const n = Math.max(1, Math.ceil(Math.abs(dy) / 120));
      for (let k = 0; k < n; k++) { await page.mouse.wheel(0, dy / n); await page.waitForTimeout(16); } }
    await page.waitForTimeout(WAIT);
    const f = path.join(outDir, `${tag}-${String(i).padStart(2, "0")}.png`);
    await page.screenshot({ path: f });
    shots.push(f);
  }
  let frames = [];
  if (FRAMES_SEL && !reduced) {
    const el = page.locator(FRAMES_SEL).first();
    if (await el.count()) { await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
      for (let i = 0; i < 12; i++) { const f = path.join(outDir, `${tag}-frame-${String(i).padStart(2, "0")}.png`);
        await el.screenshot({ path: f }); frames.push(f); await page.waitForTimeout(83); } }
  }
  const metrics = await page.evaluate(() => window.__qa);
  const hidden = await page.evaluate(hiddenText);
  await ctx.close();
  const lt = metrics?.longTasks ?? [];
  return { tag, shots, frames, errors: [...new Set(errors)].slice(0, 15), failedRequests: failed.slice(0, 15),
    longTasks: { count: lt.length, over100: lt.filter((d) => d > 100).length, max: Math.max(0, ...lt) },
    clsLoad: Number(clsLoad.toFixed(4)), clsDuringScroll: Number(((metrics?.cls ?? 0) - clsLoad).toFixed(4)), hiddenTextAtEnd: hidden };
}

const browser = await chromium.launch();
const results = [];
for (const p of profiles) for (const reduced of [false, true]) results.push(await run(browser, p, reduced));
await browser.close();
const report = { url, date: new Date().toISOString(), results };
fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
for (const r of results) {
  console.log(`${r.tag.padEnd(16)} shots=${r.shots.length} longTasks=${r.longTasks.count} (>100ms: ${r.longTasks.over100}, max ${r.longTasks.max}ms) CLS(load)=${r.clsLoad} CLS(scroll)=${r.clsDuringScroll} errors=${r.errors.length} failed=${r.failedRequests.length} hiddenText=${r.hiddenTextAtEnd.length}`);
  r.errors.slice(0, 3).forEach((e) => console.log(`   ! ${e.slice(0, 160)}`));
  r.hiddenTextAtEnd.slice(0, 3).forEach((e) => console.log(`   ? oculto: ${e}`));
}
console.log("Nota: CLS(scroll) com pins/scroll suave costuma ser falso positivo; avalie pelas screenshots. CLS(load) deve ser < 0.05.");
console.log(`Relatório: ${path.resolve(outDir, "report.json")}`);
