import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader'] });
await fs.mkdir('/tmp/arrival-recording', { recursive: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, recordVideo: { dir: '/tmp/arrival-recording', size: { width: 390, height: 844 } } });
const page = await context.newPage();
const errors = [];
page.on('console', message => { if (message.type() === 'error') errors.push('console: ' + message.text()); });
page.on('pageerror', error => errors.push('pageerror: ' + (error.stack || error.message)));
page.on('requestfailed', request => errors.push('requestfailed: ' + request.url() + ' — ' + (request.failure()?.errorText || 'unknown')));
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForFunction(() => window.__arrivalModelsLoaded === true, { timeout: 30000 }).catch(() => {});
await page.waitForTimeout(1200);
await page.screenshot({ path: '/tmp/cinematic-arrival-phone.png', fullPage: false });
const liftSamples = [];
await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.body.style.scrollBehavior = 'auto'; });
for (let i = 1; i <= 5; i++) { await page.evaluate((n) => window.scrollTo({ top: (document.querySelector('.arrival').offsetHeight - innerHeight) * n / 5, behavior: 'auto' }), i); await page.waitForFunction((n) => (window.__arrivalLiftProgress || 0) >= n / 5 - .04, i, { timeout: 10000 }); await page.waitForTimeout(250); liftSamples.push(await page.evaluate(() => window.__arrivalLiftProgress || 0)); }
for (let i = 4; i >= 0; i--) { await page.evaluate((n) => window.scrollTo({ top: (document.querySelector('.arrival').offsetHeight - innerHeight) * n / 5, behavior: 'instant' }), i); await page.waitForFunction((n) => (window.__arrivalLiftProgress || 0) <= n / 5 + .04, i, { timeout: 10000 }); await page.waitForTimeout(250); }
await page.waitForFunction(() => (window.__arrivalLiftProgress || 0) < 0.12, { timeout: 10000 });
await page.waitForTimeout(400);
const finalLiftProgress = await page.evaluate(() => window.__arrivalLiftProgress || 0);
const state = await page.evaluate(() => {
  const canvas = document.querySelector('.arrival-world canvas');
  const section = document.querySelector('.arrival');
  const title = document.querySelector('.arrival-name');
  const style = canvas ? getComputedStyle(canvas.parentElement) : null;
  return {
    title: title?.innerText?.replace(/\\s+/g, ' ').trim() || null,
    canvasPresent: !!canvas,
    canvasSize: canvas ? { width: canvas.width, height: canvas.height, clientWidth: canvas.clientWidth, clientHeight: canvas.clientHeight } : null,
    canvasStacking: style?.zIndex || null,
    sectionSize: section ? { width: section.clientWidth, height: section.clientHeight } : null,
    webgl: (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })(),
    modelsLoaded: window.__arrivalModelsLoaded === true,
    modelCount: window.__arrivalModelCount || 0,
    initError: window.__arrivalInitError || null,
    liftProgress: window.__arrivalLiftProgress || 0
  };
});
state.liftSamples = liftSamples;
state.finalLiftProgress = finalLiftProgress;
await fs.writeFile('/tmp/cinematic-arrival-browser-check.json', JSON.stringify({ state, errors }, null, 2));
const video = page.video();
await context.close();
await browser.close();
if (!video) throw new Error('Playwright did not create a mobile screen recording');
await fs.copyFile(await video.path(), '/tmp/cinematic-arrival-scroll.mp4');
const videoInfo = await fs.stat('/tmp/cinematic-arrival-scroll.mp4');
if (videoInfo.size < 10000) throw new Error('Mobile screen recording is unexpectedly small: ' + videoInfo.size);
if (!state.canvasPresent || !state.canvasSize?.width || !state.canvasSize?.height) throw new Error('3D canvas did not mount: ' + JSON.stringify(state));
if (!state.webgl) throw new Error('WebGL unavailable in Chromium: ' + JSON.stringify(state));
if (!state.modelsLoaded || state.modelCount !== 3) throw new Error('All three CC0 GLB building models did not load: ' + JSON.stringify(state));
if (state.liftSamples[state.liftSamples.length - 1] < 0.92) throw new Error('Lift did not reach full height: ' + JSON.stringify(state.liftSamples));
if (state.liftSamples.some((value, index, values) => index > 0 && value < values[index - 1] - 0.03)) throw new Error('Lift did not rise monotonically with scroll: ' + JSON.stringify(state.liftSamples));
if (state.finalLiftProgress >= state.liftSamples[state.liftSamples.length - 1] - 0.08) throw new Error('Lift did not descend when scrolling back up: ' + JSON.stringify(state));
if (errors.length) throw new Error('Browser errors detected: ' + errors.join('\\n'));
console.log(JSON.stringify({ state, errors }, null, 2));
