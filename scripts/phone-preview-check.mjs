import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const errors = [];
page.on('console', message => { if (message.type() === 'error') errors.push('console: ' + message.text()); });
page.on('pageerror', error => errors.push('pageerror: ' + error.message));
page.on('requestfailed', request => errors.push('requestfailed: ' + request.url() + ' — ' + (request.failure()?.errorText || 'unknown')));
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(3500);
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
    webgl: (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })()
  };
});
await page.screenshot({ path: '/tmp/cinematic-arrival-phone.png', fullPage: false });
await fs.writeFile('/tmp/cinematic-arrival-browser-check.json', JSON.stringify({ state, errors }, null, 2));
await browser.close();
if (!state.canvasPresent || !state.canvasSize?.width || !state.canvasSize?.height) throw new Error('3D canvas did not mount: ' + JSON.stringify(state));
if (!state.webgl) throw new Error('WebGL unavailable in Chromium: ' + JSON.stringify(state));
if (errors.length) throw new Error('Browser errors detected: ' + errors.join('\\n'));
console.log(JSON.stringify({ state, errors }, null, 2));
