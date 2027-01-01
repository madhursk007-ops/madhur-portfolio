import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const baseUrl = 'http://127.0.0.1:4173/madhur-portfolio/';
const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']
});
const errors = [];
await mkdir('artifacts', { recursive: true });

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const failedAssets = [];
  page.on('response', response => {
    if (response.status() >= 400 && new URL(response.url()).origin === new URL(baseUrl).origin) {
      failedAssets.push({ status: response.status(), url: response.url() });
    }
  });

  const response = await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  assert.equal(response?.status(), 200, 'GitHub Pages base path should serve the app');
  assert.equal(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), false, 'Normal browser context should allow motion');
  await page.locator('.cinematic-intro').waitFor({ state: 'visible' });
  assert.ok(await page.locator('.cinematic-intro').count(), 'The cinematic intro should appear on first load');
  const introStarted = Date.now();
  await page.locator('.cinematic-intro').waitFor({ state: 'detached', timeout: 5000 });
  const introDuration = Date.now() - introStarted;
  assert.ok(introDuration >= 1500 && introDuration < 5000, `The intro should last about two seconds (observed ${introDuration}ms)`);

  const scene = page.locator('.scene-shell');
  await scene.waitFor({ state: 'visible' });
  const desktopState = await scene.evaluate(element => {
    const rect = element.getBoundingClientRect();
    const canvas = element.querySelector('canvas');
    return {
      width: rect.width,
      height: rect.height,
      webgl: element.classList.contains('is-webgl'),
      fallback: element.classList.contains('has-fallback'),
      canvasWidth: canvas?.width ?? 0,
      canvasHeight: canvas?.height ?? 0
    };
  });
  assert.ok(desktopState.width > 300 && desktopState.height > 300, 'Desktop scene must have a real layout size');
  assert.ok(desktopState.webgl || desktopState.fallback, 'Scene must render WebGL or activate its visible fallback');
  if (desktopState.webgl) {
    assert.ok(desktopState.canvasWidth > 100 && desktopState.canvasHeight > 100, 'WebGL canvas must have non-zero backing dimensions');
  }
  await page.screenshot({ path: 'artifacts/portfolio-desktop-1440.png' });

  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(250);
  const tabletState = await scene.evaluate(element => {
    const rect = element.getBoundingClientRect();
    const canvas = element.querySelector('canvas');
    return {
      width: rect.width,
      height: rect.height,
      webgl: element.classList.contains('is-webgl'),
      fallback: element.classList.contains('has-fallback'),
      canvasWidth: canvas?.width ?? 0,
      canvasHeight: canvas?.height ?? 0,
      documentWidth: document.documentElement.scrollWidth
    };
  });
  assert.ok(tabletState.width > 250 && tabletState.height > 350, 'Tablet scene must have usable dimensions');
  assert.ok(tabletState.webgl || tabletState.fallback, 'Tablet scene must render or show its fallback');
  assert.ok(tabletState.documentWidth <= 768, 'Tablet layout must not create horizontal page overflow');
  if (tabletState.webgl) assert.ok(tabletState.canvasWidth > 100 && tabletState.canvasHeight > 100, 'Tablet canvas must have non-zero backing dimensions');
  await page.screenshot({ path: 'artifacts/portfolio-tablet-768.png' });

  for (const width of [390, 360]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForTimeout(250);
    const state = await scene.evaluate(element => {
      const rect = element.getBoundingClientRect();
      const canvas = element.querySelector('canvas');
      return {
        width: rect.width,
        height: rect.height,
        webgl: element.classList.contains('is-webgl'),
        fallback: element.classList.contains('has-fallback'),
        canvasWidth: canvas?.width ?? 0,
        canvasHeight: canvas?.height ?? 0
      };
    });
    assert.ok(state.width >= width - 48, `Scene should fill the mobile content width at ${width}px (actual ${state.width}px)`);
    assert.ok(state.height >= 300, `Scene should have a visible height at ${width}px`);
    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(documentWidth <= width + 2, `The page must not overflow horizontally at ${width}px (document width ${documentWidth}px)`);
    assert.ok(state.webgl || state.fallback, `Scene must render or fall back at ${width}px`);
    if (state.webgl) assert.ok(state.canvasWidth > 100 && state.canvasHeight > 100, 'Mobile canvas must have non-zero backing dimensions');
    await page.screenshot({ path: `artifacts/portfolio-mobile-${width}.png` });
  }

  const fallbackContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  await fallbackContext.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return original.call(this, type, ...args);
    };
  });
  const fallbackPage = await fallbackContext.newPage();
  await fallbackPage.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await fallbackPage.locator('.scene-shell').waitFor({ state: 'visible' });
  await fallbackPage.waitForTimeout(400);
  const fallbackState = await fallbackPage.locator('.scene-shell').evaluate(element => ({
    active: element.classList.contains('has-fallback'),
    opacity: getComputedStyle(element.querySelector('.scene-fallback')).opacity,
    bounds: element.querySelector('.scene-fallback').getBoundingClientRect().toJSON()
  }));
  assert.ok(fallbackState.active, 'Disabling WebGL must activate the fallback');
  assert.equal(fallbackState.opacity, '1', 'The fallback must remain visible when WebGL is unavailable');
  assert.ok(fallbackState.bounds.width > 100 && fallbackState.bounds.height > 100, 'Fallback must occupy the scene area');
  await fallbackContext.close();

  const reducedContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce'
  });
  const reducedPage = await reducedContext.newPage();
  await reducedPage.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await reducedPage.locator('.site-frame').waitFor({ state: 'visible' });
  assert.ok((await reducedPage.locator('.site-frame').getAttribute('class')).includes('intro-ready'), 'Reduced motion must skip the intro immediately');
  assert.equal(await reducedPage.locator('.cinematic-intro').count(), 0, 'Reduced motion must not display the intro overlay');
  await reducedContext.close();

  const sectionCounts = await Promise.all(['home', 'about', 'work', 'experience', 'contact'].map(id => page.locator(`#${id}`).count()));
  assert.deepEqual(sectionCounts, [1, 1, 1, 1, 1], 'Each existing portfolio section must appear exactly once');
  const missingAnchors = await page.locator('a[href^="#"]').evaluateAll(links =>
    links.map(link => link.getAttribute('href')).filter(href => href && href !== '#' && !document.querySelector(href))
  );
  assert.deepEqual(missingAnchors, [], 'In-page navigation targets must exist');
  assert.deepEqual(failedAssets, [], 'No same-origin assets should return HTTP errors');
  assert.deepEqual(errors, [], 'No browser console or uncaught runtime errors should occur');

  console.log(JSON.stringify({
    desktop: desktopState,
    mobile: [390, 360],
    fallback: fallbackState,
    reducedMotion: 'intro skipped',
    failedAssets,
    consoleErrors: errors,
    screenshots: [
      'artifacts/portfolio-desktop-1440.png',
      'artifacts/portfolio-mobile-390.png',
      'artifacts/portfolio-mobile-360.png'
    ]
  }, null, 2));
} finally {
  await browser.close();
}
