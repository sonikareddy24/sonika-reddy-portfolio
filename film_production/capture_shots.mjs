import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FFMPEG_PATH = '/opt/homebrew/bin/ffmpeg';
const BASE_URL = 'http://localhost:4173/';
const SHOTS_DIR = path.resolve('film_production/shots');
const FRAMES_TMP = path.resolve('film_production/frames_tmp');

fs.mkdirSync(SHOTS_DIR, { recursive: true });
fs.mkdirSync(FRAMES_TMP, { recursive: true });

// Virtual-clock init script for mathematically smooth, lag-free frame-by-frame capture
const VIRTUAL_CLOCK_SCRIPT = () => {
  let virtualTime = 0;
  let rafIdCounter = 1;
  let rafQueue = new Map();
  let intervalIdCounter = 1;
  const intervals = new Map();
  const baseEpoch = 1765040000000;

  const origNow = performance.now.bind(performance);
  const origSetInterval = window.setInterval.bind(window);
  const origClearInterval = window.clearInterval.bind(window);

  performance.now = () => virtualTime;
  Date.now = () => baseEpoch + Math.floor(virtualTime);

  window.requestAnimationFrame = (cb) => {
    const id = rafIdCounter++;
    rafQueue.set(id, cb);
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    rafQueue.delete(id);
  };

  // Intercept intervals >= 250ms (e.g., pipeline PLAY timer) so they stay synced to virtualTime
  window.setInterval = (fn, delay, ...args) => {
    if (typeof delay === 'number' && delay >= 250) {
      const id = intervalIdCounter++;
      intervals.set(id, { fn, delay, args, nextRun: virtualTime + delay });
      return id;
    }
    return origSetInterval(fn, delay, ...args);
  };
  window.clearInterval = (id) => {
    if (intervals.has(id)) {
      intervals.delete(id);
      return;
    }
    origClearInterval(id);
  };

  window.__advanceFrame = (dtMs = 33.3333) => {
    virtualTime += dtMs;

    // Trigger any due virtual intervals
    for (const [, item] of intervals) {
      while (virtualTime >= item.nextRun) {
        item.nextRun += item.delay;
        try {
          if (typeof item.fn === 'function') item.fn(...item.args);
        } catch (e) {
          console.error(e);
        }
      }
    }

    // Drain current RAF queue
    const current = Array.from(rafQueue.values());
    rafQueue.clear();
    for (const cb of current) {
      try {
        cb(virtualTime);
      } catch (e) {
        console.error(e);
      }
    }
  };

  window.__resetVirtualClock = () => {
    void origNow;
  };
};

async function createShotPage(browser) {
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('sonika-theme', 'dark-orange');
    localStorage.setItem('sonika-sound', 'false');
    localStorage.setItem('sonika-reduce-motion', 'false');
  });
  await page.addInitScript(VIRTUAL_CLOCK_SCRIPT);

  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  // Step a few frames so BootLoader renders, click to skip it, and settle
  await page.evaluate(() => {
    for (let i = 0; i < 6; i++) window.__advanceFrame(33.3333);
  });
  await page.mouse.click(960, 540);
  await page.evaluate(() => {
    for (let i = 0; i < 35; i++) window.__advanceFrame(33.3333);
  });
  // Disable smooth scroll interference on programmatic scrollTo during isolated shot setup
  await page.addStyleTag({
    content: `
      header { display: none !important; }
      ::-webkit-scrollbar { display: none !important; }
    `,
  });
  return { context, page };
}

async function renderFramesAndEncode(page, shotName, totalFrames, stepDtMs, perFrameFn) {
  const dir = path.join(FRAMES_TMP, shotName);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  for (let f = 0; f < totalFrames; f++) {
    if (perFrameFn) {
      await perFrameFn(f, totalFrames);
    }
    await page.evaluate((dt) => window.__advanceFrame(dt), stepDtMs);
    const num = String(f).padStart(5, '0');
    await page.screenshot({
      path: path.join(dir, `f_${num}.jpg`),
      type: 'jpeg',
      quality: 94,
    });
  }

  const outMp4 = path.join(SHOTS_DIR, `${shotName}.mp4`);
  execFileSync(
    FFMPEG_PATH,
    [
      '-y',
      '-framerate',
      '30',
      '-i',
      path.join(dir, 'f_%05d.jpg'),
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '14',
      '-pix_fmt',
      'yuv420p',
      '-an',
      outMp4,
    ],
    { stdio: 'inherit' }
  );
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`Encoded clean shot: ${outMp4}`);
}

async function centerOf(locator) {
  const box = await locator.boundingBox();
  if (!box) return { x: 960, y: 540 };
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

async function main() {
  const onlyFlag = process.argv.find((a) => a.startsWith('--only='))?.split('=')[1] ?? null;
  const shouldRun = (name) => !onlyFlag || onlyFlag === name;

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=metal', '--enable-webgl'],
  });

  try {
    // =========================================================
    // SHOT 01: HERO WIDE + VARIABLE TEXT GLIDE (4.5s @ 30fps = 135 frames)
    // =========================================================
    if (shouldRun('hero_intro')) {
      const { context, page } = await createShotPage(browser);
      await renderFramesAndEncode(page, 'shot_hero_intro', 135, 33.3333, async (f, total) => {
        const t = easeInOutCubic(f / total);
        const mx = 180 + t * 880;
        const my = 430 + Math.sin(t * Math.PI) * 35;
        await page.mouse.move(mx, my);
      });
      await context.close();
    }

    // =========================================================
    // SHOT 02: HERO SPHERE FULL-PAGE EXPANSION (6.0s @ 0.72x slow-mo = 180 frames)
    // =========================================================
    if (shouldRun('hero_sphere')) {
      const { context, page } = await createShotPage(browser);
      const sphereBtn = page.locator('button[data-cursor-label="EXPAND SPHERE"]');
      const sPos = await centerOf(sphereBtn);
      await page.mouse.move(sPos.x - 160, sPos.y);

      await renderFramesAndEncode(page, 'shot_hero_sphere', 180, 24.0, async (f) => {
        if (f < 30) {
          const p = easeInOutCubic(f / 30);
          await page.mouse.move(sPos.x - 160 + p * 160, sPos.y);
        } else if (f === 32) {
          await page.mouse.click(sPos.x, sPos.y);
        }
      });
      await context.close();
    }

    // =========================================================
    // SHOT 03: ABOUT MULTIDISCIPLINARY MODES (8.5s = 255 frames)
    // =========================================================
    if (shouldRun('about_modes')) {
      const { context, page } = await createShotPage(browser);
      await page.locator('#about').scrollIntoViewIfNeeded();
      await page.evaluate(() => {
        window.scrollBy(0, 80);
        for (let i = 0; i < 15; i++) window.__advanceFrame(33.3333);
      });
      const roles = ['Engineer', 'Researcher', 'Builder', 'Leader', 'Growth'];
      const rolePositions = [];
      for (const r of roles) {
        const tab = page.locator('#about button[role="tab"]', { hasText: r });
        rolePositions.push(await centerOf(tab));
      }

      await renderFramesAndEncode(page, 'shot_about_modes', 255, 33.3333, async (f) => {
        const seg = Math.floor(f / 51);
        const localF = f % 51;
        const target = rolePositions[Math.min(seg, roles.length - 1)];
        const prev = seg > 0 ? rolePositions[seg - 1] : { x: target.x - 90, y: target.y };
        if (localF <= 12) {
          const p = easeInOutCubic(localF / 12);
          await page.mouse.move(prev.x + (target.x - prev.x) * p, prev.y + (target.y - prev.y) * p);
        }
        if (localF === 13) {
          await page.mouse.click(target.x, target.y);
        }
      });
      await context.close();
    }

    // =========================================================
    // SHOT 04A: NS-IR COMPILER + 5-STAGE PLAY PIPELINE (10.5s = 315 frames)
    // =========================================================
    if (shouldRun('nsir_pipeline')) {
      const { context, page } = await createShotPage(browser);
      const nsirCard = page.locator('[aria-label="View case study for NS-IR Compiler"]');
      await nsirCard.scrollIntoViewIfNeeded();
      await page.evaluate(() => {
        for (let i = 0; i < 10; i++) window.__advanceFrame(33.3333);
      });
      const nPos = await centerOf(nsirCard);
      await nsirCard.click();
      await page.locator('[role="dialog"]').waitFor({ state: 'visible' });
      await page.evaluate(() => {
        for (let i = 0; i < 18; i++) window.__advanceFrame(33.3333);
      });

      const playBtn = page.locator('[role="dialog"] button', { hasText: 'PLAY' });
      const pPos = await centerOf(playBtn);
      await page.mouse.move(nPos.x, nPos.y);

      await renderFramesAndEncode(page, 'shot_nsir_pipeline', 315, 33.3333, async (f) => {
        if (f < 18) {
          const p = easeInOutCubic(f / 18);
          await page.mouse.move(nPos.x + (pPos.x - nPos.x) * p, nPos.y + (pPos.y - nPos.y) * p);
        } else if (f === 20) {
          await playBtn.click();
        } else if (f >= 195 && f <= 235) {
          // Smoothly scroll modal body down toward Metrics (10,000+ kernels, 2.28% MAPE, 62.4% win rate, 1.14x vs LLVM -O3)
          const modalBody = page.locator('[role="dialog"] [data-lenis-prevent]').last();
          await modalBody.evaluate((el) => {
            el.scrollTop += 10;
          });
        }
      });
      await context.close();
    }

    // =========================================================
    // SHOT 04B: NFT TRUST SCORE CASE STUDY (4.0s = 120 frames)
    // =========================================================
    if (shouldRun('nft_project')) {
      const { context, page } = await createShotPage(browser);
      const nftCard = page.locator('[aria-label="View case study for NFT Smart Contract Trust Score"]');
      await nftCard.scrollIntoViewIfNeeded();
      await nftCard.click();
      await page.locator('[role="dialog"]').waitFor({ state: 'visible' });
      await page.evaluate(() => {
        for (let i = 0; i < 16; i++) window.__advanceFrame(33.3333);
      });
      const playBtn = page.locator('[role="dialog"] button', { hasText: 'PLAY' });
      await playBtn.click();
      await renderFramesAndEncode(page, 'shot_nft_project', 120, 33.3333, null);
      await context.close();
    }

    // =========================================================
    // SHOT 04C: DEEPFAKE VOICE SYSTEM & VERIDOCS (4.0s = 120 frames)
    // =========================================================
    if (shouldRun('deepfake_project')) {
      const { context, page } = await createShotPage(browser);
      const dfCard = page.locator('[aria-label="View case study for DeepFake Voice Detection System"]');
      await dfCard.scrollIntoViewIfNeeded();
      await dfCard.click();
      await page.locator('[role="dialog"]').waitFor({ state: 'visible' });
      await page.evaluate(() => {
        for (let i = 0; i < 16; i++) window.__advanceFrame(33.3333);
      });
      const playBtn = page.locator('[role="dialog"] button', { hasText: 'PLAY' });
      await playBtn.click();
      await renderFramesAndEncode(page, 'shot_deepfake_project', 120, 33.3333, null);
      await context.close();
    }

    // =========================================================
    // SHOT 05A: RESEARCH — WAVEFORM SCAN (4.0s = 120 frames)
    // =========================================================
    if (shouldRun('research_waveform')) {
      const { context, page } = await createShotPage(browser);
      await page.locator('#research').scrollIntoViewIfNeeded();
      await page.evaluate(() => {
        window.scrollBy(0, 60);
        for (let i = 0; i < 15; i++) window.__advanceFrame(33.3333);
      });
      const wfSvg = page.locator('#research svg').first();
      const wfBox = (await wfSvg.boundingBox()) ?? { x: 960, y: 500, width: 500, height: 100 };

      await renderFramesAndEncode(page, 'shot_research_waveform', 120, 33.3333, async (f, total) => {
        const p = f / total;
        await page.mouse.move(
          wfBox.x + 20 + p * (wfBox.width - 40),
          wfBox.y + wfBox.height / 2
        );
      });
      await context.close();
    }

    // =========================================================
    // SHOT 05B: RESEARCH — DENSENET121 MRI + GHOST-CBAM UNET++ (8.0s = 240 frames)
    // =========================================================
    if (shouldRun('research_mri_unet')) {
      const { context, page } = await createShotPage(browser);
      const paper2Btn = page.locator('#research article').nth(1).locator('button').first();
      await paper2Btn.scrollIntoViewIfNeeded();
      await paper2Btn.click();
      await page.evaluate(() => {
        window.scrollBy(0, -140);
        for (let i = 0; i < 20; i++) window.__advanceFrame(33.3333);
      });

      const mriStages = page.locator('#research article').nth(1).locator('button:has-text("0")');
      const paper3Btn = page.locator('#research article').nth(2).locator('button').first();
      const unetBtns = page
        .locator('#research article')
        .nth(2)
        .locator('button', { hasText: /Encoder|Nested|Bottleneck|Decoder/ });

      const mriPts = [];
      for (let i = 0; i < Math.min(4, await mriStages.count()); i++) {
        mriPts.push(await centerOf(mriStages.nth(i)));
      }

      await renderFramesAndEncode(page, 'shot_research_mri_unet', 240, 33.3333, async (f) => {
        if (f < 120 && mriPts.length > 0) {
          const idx = Math.min(mriPts.length - 1, Math.floor(f / 30));
          await page.mouse.move(mriPts[idx].x, mriPts[idx].y);
        } else {
          if (f === 120) {
            await paper3Btn.click();
            await page.evaluate(() => {
              for (let i = 0; i < 16; i++) window.__advanceFrame(33.3333);
            });
            await paper3Btn.scrollIntoViewIfNeeded();
            await page.evaluate(() => window.scrollBy(0, -120));
          }
          const uCount = await unetBtns.count();
          if (uCount > 0) {
            const idx = Math.min(uCount - 1, Math.floor((f - 120) / 30));
            const pt = await centerOf(unetBtns.nth(idx));
            await page.mouse.move(pt.x, pt.y);
          }
        }
      });
      await context.close();
    }

    // =========================================================
    // SHOT 06A: EXPERIENCE HIGHLIGHTS (4.5s = 135 frames)
    // =========================================================
    if (shouldRun('experience')) {
      const { context, page } = await createShotPage(browser);
      await page.locator('#exp-nxtwave').scrollIntoViewIfNeeded();
      await page.locator('#exp-nxtwave button').first().click();
      await page.evaluate(() => {
        window.scrollBy(0, -140);
        for (let i = 0; i < 15; i++) window.__advanceFrame(33.3333);
      });
      await renderFramesAndEncode(page, 'shot_experience', 135, 33.3333, null);
      await context.close();
    }

    // =========================================================
    // SHOT 06B: SKILL CONSTELLATION (10.5s = 315 frames)
    // =========================================================
    if (shouldRun('skills_constellation')) {
      const { context, page } = await createShotPage(browser);
      await page.locator('#skills').scrollIntoViewIfNeeded();
      await page.evaluate(() => {
        window.scrollBy(0, 60);
        for (let i = 0; i < 15; i++) window.__advanceFrame(33.3333);
      });
      const canvas = page.locator('#skills canvas');
      const cBox = (await canvas.boundingBox()) ?? { x: 100, y: 250, width: 1700, height: 560 };

      const clusterPts = [
        { x: cBox.x + cBox.width * 0.17, y: cBox.y + cBox.height * 0.28 },
        { x: cBox.x + cBox.width * 0.50, y: cBox.y + cBox.height * 0.28 },
        { x: cBox.x + cBox.width * 0.83, y: cBox.y + cBox.height * 0.28 },
        { x: cBox.x + cBox.width * 0.83, y: cBox.y + cBox.height * 0.72 },
        { x: cBox.x + cBox.width * 0.50, y: cBox.y + cBox.height * 0.72 },
        { x: cBox.x + cBox.width * 0.17, y: cBox.y + cBox.height * 0.72 },
      ];

      await renderFramesAndEncode(page, 'shot_skills_constellation', 315, 28.0, async (f, total) => {
        const segLen = total / clusterPts.length;
        const idx = Math.min(clusterPts.length - 1, Math.floor(f / segLen));
        const nextIdx = Math.min(clusterPts.length - 1, idx + 1);
        const localT = (f - idx * segLen) / segLen;
        const e = easeInOutCubic(localT);
        const x = clusterPts[idx].x + (clusterPts[nextIdx].x - clusterPts[idx].x) * e;
        const y = clusterPts[idx].y + (clusterPts[nextIdx].y - clusterPts[idx].y) * e;
        await page.mouse.move(x, y);
      });
      await context.close();
    }

    // =========================================================
    // SHOT 07: CONTACT CTA (3.5s = 105 frames)
    // =========================================================
    if (shouldRun('contact')) {
      const { context, page } = await createShotPage(browser);
      await page.locator('#contact').scrollIntoViewIfNeeded();
      await page.evaluate(() => {
        for (let i = 0; i < 12; i++) window.__advanceFrame(33.3333);
      });
      const copyBtn = page.locator('#contact button', { hasText: /COPY/i });
      const cPos = await centerOf(copyBtn);
      await renderFramesAndEncode(page, 'shot_contact', 105, 33.3333, async (f) => {
        if (f === 40) {
          await page.mouse.move(cPos.x, cPos.y);
          await copyBtn.click();
        }
      });
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
