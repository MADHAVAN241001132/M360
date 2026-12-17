import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    const k = t.slice(0, i).trim();
    const v = t.slice(i + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

loadEnvLocal();

const BASE_URL = process.env.M360_BASE_URL || 'http://localhost:5173';
const EMAIL = process.env.M360_OWNER_EMAIL || 'madhavanraja01@gmail.com';
const PASSWORD = process.env.M360_OWNER_PASSWORD || 'Maddy07@01';

const VIEWPORTS = [
  { name: 'mobile-320x568', width: 320, height: 568 },
  { name: 'mobile-360x800', width: 360, height: 800 },
  { name: 'mobile-375x667', width: 375, height: 667 },
  { name: 'mobile-390x844', width: 390, height: 844 },
  { name: 'mobile-393x852', width: 393, height: 852 },
  { name: 'mobile-412x915', width: 412, height: 915 },
  { name: 'mobile-430x932', width: 430, height: 932 },
  { name: 'tablet-768x1024', width: 768, height: 1024 },
  { name: 'tablet-820x1180', width: 820, height: 1180 },
  { name: 'tablet-1024x768', width: 1024, height: 768 },
  { name: 'desktop-1280x800', width: 1280, height: 800 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'desktop-1920x1080', width: 1920, height: 1080 },
];

const ROUTES = [
  '/',
  '/planner',
  '/goals',
  '/habits',
  '/zentro/projects',
  '/tuition/students',
  '/eduspark',
  '/placement',
  '/ai',
  '/settings',
  '/system/reports',
];

async function main() {
  const screenshotDir = path.resolve(process.cwd(), 'docs', 'screenshots');
  fs.mkdirSync(screenshotDir, { recursive: true });

  let browser;
  try {
    browser = await chromium.launch({ headless: true, channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ headless: true, channel: 'msedge' });
  }
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();

  // Sign in via /login
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  await page.fill('input[type="email"]', EMAIL);
  await page.fill('input[type="password"]', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL(`${BASE_URL}/`, { timeout: 20_000 });
  await page.waitForTimeout(800);

  const overflowFailures = [];

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const routesToCheck =
      vp.name === 'mobile-390x844' || vp.name === 'mobile-320x568' || vp.name === 'desktop-1440x900'
        ? ROUTES
        : ['/', '/zentro/projects', '/tuition/students', '/ai'];

    for (const route of routesToCheck) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      if (metrics.scrollWidth > metrics.innerWidth) {
        overflowFailures.push({
          viewport: vp.name,
          route,
          scrollWidth: metrics.scrollWidth,
          innerWidth: metrics.innerWidth,
        });
      }
    }
  }

  // Mobile interactive drawer + screenshots at 390x844
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(screenshotDir, 'mobile-command-centre-390x844.png') });

  await page.click('button[aria-label="Open navigation menu"]');
  await page.waitForSelector('div[role="dialog"][aria-label="M360 Navigation Drawer"]');
  await page.screenshot({ path: path.join(screenshotDir, 'mobile-drawer-390x844.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  await page.goto(`${BASE_URL}/tuition/students`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(screenshotDir, 'mobile-tuition-students-390x844.png') });

  // Live AI chat verification in browser at 390x844
  await page.goto(`${BASE_URL}/ai`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.fill('input[placeholder="Ask M360 AI Assistant..."]', 'Reply with exactly: M360_BROWSER_AI_OK');
  await page.click('button[type="submit"]');
  await page.waitForSelector('text=M360_BROWSER_AI_OK', { timeout: 25_000 });
  await page.screenshot({ path: path.join(screenshotDir, 'mobile-ai-390x844.png') });

  // Desktop screenshots at 1440x900 across redesigned modules
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const shot of [
    { route: '/', file: 'desktop-command-centre-1440x900.png' },
    { route: '/tuition', file: 'desktop-tuition-1440x900.png' },
    { route: '/zentro', file: 'desktop-zentro-1440x900.png' },
    { route: '/placement', file: 'desktop-placement-1440x900.png' },
    { route: '/eduspark', file: 'desktop-eduspark-1440x900.png' },
    { route: '/settings', file: 'desktop-settings-1440x900.png' },
  ]) {
    await page.goto(`${BASE_URL}${shot.route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(screenshotDir, shot.file) });
  }

  await browser.close();

  console.log(
    JSON.stringify(
      {
        viewportsTested: VIEWPORTS.length,
        overflowFailures,
        browserAiVerified: true,
        screenshots: fs.readdirSync(screenshotDir),
      },
      null,
      2,
    ),
  );

  if (overflowFailures.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
