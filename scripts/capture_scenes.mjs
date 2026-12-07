import { chromium } from '../video_build/node_modules/playwright-core/index.mjs';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE_URL = 'http://localhost:5174/';
const CLIPS_DIR = path.resolve('video_build/clips');
const OUT_DIR = path.resolve('output');

fs.mkdirSync(CLIPS_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

async function smoothMouse(page, x1, y1, x2, y2, steps = 32, delayMs = 16) {
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    // Ease in-out cubic
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const x = x1 + (x2 - x1) * e;
    const y = y1 + (y2 - y1) * e;
    await page.mouse.move(x, y);
    await page.waitForTimeout(delayMs);
  }
}

async function centerOf(locator) {
  const box = await locator.boundingBox();
  if (!box) return null;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
}

async function openFreshPage(browser, recordName) {
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: CLIPS_DIR,
      size: { width: 1920, height: 1080 },
    },
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('sonika-theme', 'dark-orange');
    localStorage.setItem('sonika-sound', 'false');
    localStorage.setItem('sonika-reduce-motion', 'false');
  });
  return { context, page, recordName };
}

async function finalizeClip(context, page, targetName) {
  const video = page.video();
  await context.close();
  if (video) {
    const src = await video.path();
    const dest = path.join(CLIPS_DIR, targetName);
    if (fs.existsSync(dest)) fs.unlinkSync(dest);
    fs.renameSync(src, dest);
    console.log(`Saved clip: ${dest}`);
  }
}

async function bootPortfolio(page) {
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  // Skip BootLoader immediately so no loading screen is ever recorded
  await page.mouse.click(960, 540);
  await page.waitForTimeout(650);
}

async function renderMotionGraphicsHtml(browser, htmlContent, durationMs, targetName) {
  const { context, page } = await openFreshPage(browser, targetName);
  await page.setContent(htmlContent, { waitUntil: 'load' });
  await page.waitForTimeout(durationMs);
  await finalizeClip(context, page, targetName);
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-gpu-sandbox',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
    ],
  });

  try {
    // ---------------------------------------------------------
    // 0. THUMBNAIL (1920x1080 PNG)
    // ---------------------------------------------------------
    {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      await page.setContent(`<!doctype html><html><head>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            width: 1920px; height: 1080px; background: #0A0A0B; color: #EDEAE3;
            font-family: 'Space Grotesk', sans-serif; overflow: hidden; position: relative;
            background-image: radial-gradient(circle, rgba(237,234,227,0.09) 1.2px, transparent 1.2px);
            background-size: 32px 32px;
          }
          .glow {
            position: absolute; right: -120px; top: -120px; width: 920px; height: 920px;
            background: radial-gradient(circle, rgba(255,90,31,0.22), transparent 65%);
          }
          .frame {
            position: absolute; inset: 48px; border: 1px solid rgba(237,234,227,0.16);
            padding: 80px; display: flex; flex-direction: column; justify-content: space-between;
          }
          .top { font-family: 'JetBrains Mono', monospace; font-size: 22px; letter-spacing: 0.18em; color: #FF5A1F; }
          .title { font-size: 164px; font-weight: 700; line-height: 0.9; letter-spacing: -0.04em; }
          .sub { font-size: 38px; color: rgba(237,234,227,0.85); margin-top: 28px; max-width: 1100px; }
          .bottom { display: flex; justify-content: space-between; align-items: center; font-family: 'JetBrains Mono', monospace; font-size: 20px; color: #8E8C84; border-top: 1px solid rgba(237,234,227,0.16); padding-top: 28px; }
          .accent-bar { width: 120px; height: 4px; background: #FF5A1F; margin-bottom: 24px; }
          .sphere { position: absolute; right: 110px; top: 50%; transform: translateY(-50%); width: 380px; height: 380px; border: 1.5px solid rgba(255,90,31,0.55); border-radius: 50%; display: flex; align-items: center; justify-content: center; }
          .sphere-in { width: 230px; height: 230px; border: 1px solid rgba(255,90,31,0.8); transform: rotate(45deg); }
        </style></head><body>
        <div class="glow"></div>
        <div class="frame">
          <div class="top">PORTFOLIO SHOWREEL // 2026</div>
          <div>
            <div class="accent-bar"></div>
            <div class="title">SONIKA<br/>REDDY</div>
            <div class="sub">Software Engineer · AI/ML · Full-Stack · Systems</div>
          </div>
          <div class="bottom">
            <span>ENGINEERING. RESEARCH. CREATIVITY.</span>
            <span style="color:#FF5A1F;">github.com/sonikareddy24</span>
          </div>
        </div>
        <div class="sphere"><div class="sphere-in"></div></div>
      </body></html>`, { waitUntil: 'networkidle' });
      await page.screenshot({ path: path.join(OUT_DIR, 'sonika-reddy-thumbnail.png') });
      await page.close();
      console.log('Saved thumbnail: output/sonika-reddy-thumbnail.png');
    }

    // Skip 01-03 if already captured
    if (!fs.existsSync(path.join(CLIPS_DIR, 'scene01_opening.webm'))) {
      // ---------------------------------------------------------
      // SCENE 01 — THE OPENING (0–8s)
      // ---------------------------------------------------------
      await renderMotionGraphicsHtml(
      browser,
      `<!doctype html><html><head>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            width: 1920px; height: 1080px; background: #0A0A0B; color: #EDEAE3;
            font-family: 'Space Grotesk', sans-serif; overflow: hidden; position: relative;
            display: flex; align-items: center; justify-content: center;
          }
          canvas { position: absolute; inset: 0; }
          .scan {
            position: absolute; left: 0; right: 0; height: 2px; background: #FF5A1F;
            box-shadow: 0 0 24px #FF5A1F;
            animation: scanMove 2.2s cubic-bezier(0.16,1,0.3,1) forwards;
          }
          @keyframes scanMove {
            0% { top: 0%; opacity: 0; }
            20% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
          }
          .wrap {
            position: relative; z-index: 2; text-align: center;
            animation: zoomSlow 8s cubic-bezier(0.16,1,0.3,1) forwards;
          }
          @keyframes zoomSlow {
            0% { transform: scale(0.94); }
            100% { transform: scale(1.06); }
          }
          .line {
            width: 0px; height: 3px; background: #FF5A1F; margin: 0 auto 36px;
            animation: lineGrow 1.1s 0.4s cubic-bezier(0.16,1,0.3,1) forwards;
          }
          @keyframes lineGrow { to { width: 180px; } }
          .name { font-size: 168px; font-weight: 700; letter-spacing: -0.04em; line-height: 0.92; }
          .char {
            display: inline-block; opacity: 0; transform: translateY(44px);
            animation: charIn 0.7s cubic-bezier(0.16,1,0.3,1) forwards;
          }
          @keyframes charIn { to { opacity: 1; transform: translateY(0); } }
          .sub {
            margin-top: 34px; font-family: 'JetBrains Mono', monospace; font-size: 24px;
            letter-spacing: 0.28em; color: #FF5A1F; opacity: 0;
            animation: fadeIn 1s 2.2s ease forwards;
          }
          @keyframes fadeIn { to { opacity: 1; } }
        </style></head><body>
        <canvas id="c" width="1920" height="1080"></canvas>
        <div class="scan"></div>
        <div class="wrap">
          <div class="line"></div>
          <div class="name" id="name"></div>
          <div class="sub">ENGINEERING. RESEARCH. CREATIVITY.</div>
        </div>
        <script>
          const text = "SONIKA REDDY";
          const container = document.getElementById("name");
          [...text].forEach((ch, i) => {
            const span = document.createElement("span");
            span.className = "char";
            span.style.animationDelay = (0.8 + i * 0.07) + "s";
            span.textContent = ch === " " ? "\\u00A0" : ch;
            container.appendChild(span);
          });
          const c = document.getElementById("c"), ctx = c.getContext("2d");
          const pts = Array.from({length: 120}, () => ({
            x: Math.random()*1920, y: Math.random()*1080,
            vx: (Math.random()-0.5)*0.6, vy: (Math.random()-0.5)*0.6
          }));
          function tick() {
            ctx.clearRect(0,0,1920,1080);
            ctx.fillStyle = "rgba(255,90,31,0.45)";
            for (const p of pts) {
              p.x = (p.x + p.vx + 1920) % 1920;
              p.y = (p.y + p.vy + 1080) % 1080;
              ctx.fillRect(p.x, p.y, 2, 2);
            }
            requestAnimationFrame(tick);
          }
          tick();
        </script>
      </body></html>`,
      8000,
      'scene01_opening.webm'
    );
    }

    if (!fs.existsSync(path.join(CLIPS_DIR, 'scene02_hero.webm'))) {
    // ---------------------------------------------------------
    // SCENE 02 — HERO EXPERIENCE (8–18s)
    // ---------------------------------------------------------
    {
      const { context, page } = await openFreshPage(browser, 'scene02_hero.webm');
      await bootPortfolio(page);
      await page.waitForTimeout(800);
      // Glide cursor across SONIKA REDDY to show variable-font proximity
      await smoothMouse(page, 220, 420, 740, 380, 40, 22);
      await page.waitForTimeout(500);
      // Move toward the interactive sphere and click to trigger full-page expansion
      const sphereBtn = page.locator('button[data-cursor-label="EXPAND SPHERE"]');
      const sPos = await centerOf(sphereBtn);
      if (sPos) {
        await smoothMouse(page, 740, 380, sPos.x, sPos.y, 35, 20);
        await page.waitForTimeout(300);
        await page.mouse.click(sPos.x, sPos.y);
        // Let full-page sphere expand, hold, and contract completely
        await page.waitForTimeout(2600);
      }
      // Move to CTA button briefly
      const workBtn = page.getByRole('button', { name: /VIEW MY WORK/i });
      const wPos = await centerOf(workBtn);
      if (wPos && sPos) {
        await smoothMouse(page, sPos.x, sPos.y, wPos.x, wPos.y, 28, 18);
      }
      await page.waitForTimeout(1200);
      await finalizeClip(context, page, 'scene02_hero.webm');
    }
    }

    if (!fs.existsSync(path.join(CLIPS_DIR, 'scene03_about.webm'))) {
    // ---------------------------------------------------------
    // SCENE 03 — ABOUT / MULTIDISCIPLINARY MODES (18–28s)
    // ---------------------------------------------------------
    {
      const { context, page } = await openFreshPage(browser, 'scene03_about.webm');
      await bootPortfolio(page);
      await page.locator('#about').scrollIntoViewIfNeeded();
      await page.waitForTimeout(700);

      const roles = ['Engineer', 'Researcher', 'Builder', 'Leader', 'Growth'];
      let prev = { x: 960, y: 540 };
      for (const r of roles) {
        const tab = page.locator('#about button[role="tab"]', { hasText: r });
        const pos = await centerOf(tab);
        if (pos) {
          await smoothMouse(page, prev.x, prev.y, pos.x, pos.y, 22, 16);
          await page.mouse.click(pos.x, pos.y);
          prev = pos;
          await page.waitForTimeout(1150);
        }
      }
      await page.waitForTimeout(600);
      await finalizeClip(context, page, 'scene03_about.webm');
    }
    }

    // ---------------------------------------------------------
    // SCENE 04A — NS-IR COMPILER + 5-STAGE PLAY PIPELINE
    // ---------------------------------------------------------
    {
      const { context, page } = await openFreshPage(browser, 'scene04_nsir.webm');
      await bootPortfolio(page);
      await page.locator('#projects').scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);

      const nsirCard = page.locator('[aria-label="View case study for NS-IR Compiler"]');
      await nsirCard.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      const nPos = await centerOf(nsirCard);
      if (nPos) {
        await smoothMouse(page, 400, 300, nPos.x, nPos.y, 26, 16);
        await page.waitForTimeout(300);
        await nsirCard.click();
        await page.locator('[role="dialog"]').waitFor({ state: 'visible', timeout: 10000 });
        await page.waitForTimeout(600);

        // Click PLAY inside modal
        const playBtn = page.locator('[role="dialog"] button', { hasText: 'PLAY' });
        const pPos = await centerOf(playBtn);
        if (pPos) {
          await smoothMouse(page, nPos.x, nPos.y, pPos.x, pPos.y, 22, 16);
          await playBtn.click();
          // Watch all 5 stages cycle sequentially!
          await page.waitForTimeout(4600);
        }
        // Scroll modal slightly to show Metrics (10,000+ kernels, 2.28% MAPE, 62.4% win rate, 1.14x vs LLVM -O3)
        const modalBody = page.locator('[role="dialog"] [data-lenis-prevent]').last();
        await modalBody.evaluate((el) => el.scrollBy({ top: 380, behavior: 'smooth' }));
        await page.waitForTimeout(1800);
      }
      await finalizeClip(context, page, 'scene04_nsir.webm');
    }

    // ---------------------------------------------------------
    // SCENE 04B — OTHER PROJECTS (VeriDocs, NFT Trust Score, DeepFake Voice)
    // ---------------------------------------------------------
    {
      const { context, page } = await openFreshPage(browser, 'scene04b_projects.webm');
      await bootPortfolio(page);
      await page.locator('#projects').scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);

      const veridocs = page.locator('[aria-label="View case study for VeriDocs AI"]');
      const vPos = await centerOf(veridocs);
      if (vPos) {
        await smoothMouse(page, 200, 300, vPos.x, vPos.y, 24, 15);
        await page.waitForTimeout(600);
      }

      const nft = page.locator('[aria-label="View case study for NFT Smart Contract Trust Score"]');
      await nft.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      const nftPos = await centerOf(nft);
      if (nftPos) {
        await smoothMouse(page, vPos?.x ?? 500, vPos?.y ?? 500, nftPos.x, nftPos.y, 24, 15);
        await page.waitForTimeout(500);
      }

      const df = page.locator('[aria-label="View case study for DeepFake Voice Detection System"]');
      await df.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      const dfPos = await centerOf(df);
      if (dfPos) {
        await smoothMouse(page, nftPos?.x ?? 500, nftPos?.y ?? 500, dfPos.x, dfPos.y, 24, 15);
        await df.click();
        await page.waitForTimeout(2200);
      }
      await finalizeClip(context, page, 'scene04b_projects.webm');
    }

    // ---------------------------------------------------------
    // SCENE 05 — RESEARCH & INTERACTIVE FIGURES (45–58s)
    // ---------------------------------------------------------
    {
      const { context, page } = await openFreshPage(browser, 'scene05_research.webm');
      await bootPortfolio(page);
      await page.locator('#research').scrollIntoViewIfNeeded();
      await page.waitForTimeout(700);

      // 1. Hover across Deepfake Voice Detection waveform
      const wfSvg = page.locator('#research svg').first();
      const wfBox = await wfSvg.boundingBox();
      if (wfBox) {
        await smoothMouse(
          page,
          wfBox.x + 20,
          wfBox.y + wfBox.height / 2,
          wfBox.x + wfBox.width - 20,
          wfBox.y + wfBox.height / 2,
          45,
          35
        );
      }
      await page.waitForTimeout(600);

      // 2. Expand DenseNet121 & hover stages
      const paper2Btn = page.locator('#research article').nth(1).locator('button').first();
      const p2Pos = await centerOf(paper2Btn);
      if (p2Pos) {
        await smoothMouse(page, 960, 500, p2Pos.x, p2Pos.y, 20, 14);
        await page.mouse.click(p2Pos.x, p2Pos.y);
        await page.waitForTimeout(500);
        const stages = page.locator('#research article').nth(1).locator('button:has-text("0")');
        const count = await stages.count();
        for (let i = 0; i < Math.min(4, count); i++) {
          const stPos = await centerOf(stages.nth(i));
          if (stPos) {
            await smoothMouse(page, p2Pos.x, p2Pos.y, stPos.x, stPos.y, 14, 14);
            await page.waitForTimeout(450);
          }
        }
      }

      // 3. Expand Ghost-CBAM U-Net++ & hover architecture
      const paper3Btn = page.locator('#research article').nth(2).locator('button').first();
      await paper3Btn.scrollIntoViewIfNeeded();
      const p3Pos = await centerOf(paper3Btn);
      if (p3Pos) {
        await smoothMouse(page, 960, 500, p3Pos.x, p3Pos.y, 20, 14);
        await page.mouse.click(p3Pos.x, p3Pos.y);
        await page.waitForTimeout(500);
        const unetBtns = page.locator('#research article').nth(2).locator('button', { hasText: /Encoder|Nested|Bottleneck|Decoder/ });
        const uCount = await unetBtns.count();
        for (let i = 0; i < uCount; i++) {
          const uPos = await centerOf(unetBtns.nth(i));
          if (uPos) {
            await smoothMouse(page, p3Pos.x, p3Pos.y, uPos.x, uPos.y, 14, 14);
            await page.waitForTimeout(450);
          }
        }
      }

      await page.waitForTimeout(700);
      await finalizeClip(context, page, 'scene05_research.webm');
    }

    // ---------------------------------------------------------
    // SCENE 06 — EXPERIENCE & SKILL CONSTELLATION (58–72s)
    // ---------------------------------------------------------
    {
      const { context, page } = await openFreshPage(browser, 'scene06_exp_skills.webm');
      await bootPortfolio(page);

      // Brief focus on NxtWave Growth Intern in Experience
      await page.locator('#exp-nxtwave').scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      const nxtBtn = page.locator('#exp-nxtwave button').first();
      const nxtPos = await centerOf(nxtBtn);
      if (nxtPos) {
        await smoothMouse(page, 600, 400, nxtPos.x, nxtPos.y, 24, 16);
        await page.mouse.click(nxtPos.x, nxtPos.y);
        await page.waitForTimeout(2200);
      }

      // Transition to Skill Constellation
      await page.locator('#skills').scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);
      const canvas = page.locator('#skills canvas');
      const cBox = await canvas.boundingBox();
      if (cBox) {
        // Sweep across the 6 clusters: Programming -> AI/ML -> Frontend -> Backend -> Databases -> Tools
        const points = [
          { x: cBox.x + cBox.width * 0.17, y: cBox.y + cBox.height * 0.28 },
          { x: cBox.x + cBox.width * 0.50, y: cBox.y + cBox.height * 0.28 },
          { x: cBox.x + cBox.width * 0.83, y: cBox.y + cBox.height * 0.28 },
          { x: cBox.x + cBox.width * 0.17, y: cBox.y + cBox.height * 0.72 },
          { x: cBox.x + cBox.width * 0.50, y: cBox.y + cBox.height * 0.72 },
          { x: cBox.x + cBox.width * 0.83, y: cBox.y + cBox.height * 0.72 },
        ];
        let prev = { x: cBox.x + 100, y: cBox.y + 100 };
        for (const pt of points) {
          await smoothMouse(page, prev.x, prev.y, pt.x, pt.y, 32, 22);
          await page.waitForTimeout(750);
          prev = pt;
        }
      }
      await page.waitForTimeout(800);
      await finalizeClip(context, page, 'scene06_exp_skills.webm');
    }

    // ---------------------------------------------------------
    // SCENE 07A — CONTACT SECTION + SCENE 07B — CLOSING CARD
    // ---------------------------------------------------------
    {
      const { context, page } = await openFreshPage(browser, 'scene07_contact.webm');
      await bootPortfolio(page);
      await page.locator('#contact').scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);
      const copyBtn = page.locator('#contact button', { hasText: /COPY/i });
      const cPos = await centerOf(copyBtn);
      if (cPos) {
        await smoothMouse(page, 400, 400, cPos.x, cPos.y, 28, 18);
        await page.waitForTimeout(400);
        await page.mouse.click(cPos.x, cPos.y);
      }
      await page.waitForTimeout(2200);
      await finalizeClip(context, page, 'scene07_contact.webm');
    }

    await renderMotionGraphicsHtml(
      browser,
      `<!doctype html><html><head>
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            width: 1920px; height: 1080px; background: #0A0A0B; color: #EDEAE3;
            font-family: 'Space Grotesk', sans-serif; overflow: hidden;
            display: flex; align-items: center; justify-content: center; text-align: center;
            background-image: radial-gradient(circle, rgba(237,234,227,0.08) 1px, transparent 1px);
            background-size: 28px 28px;
          }
          .box { max-width: 1400px; padding: 60px; }
          .name {
            font-size: 136px; font-weight: 700; letter-spacing: -0.04em; line-height: 0.95;
            opacity: 0; transform: translateY(20px);
            animation: up 0.9s 0.2s cubic-bezier(0.16,1,0.3,1) forwards;
          }
          .tag {
            margin-top: 28px; font-size: 32px; color: rgba(237,234,227,0.82);
            opacity: 0; animation: up 0.9s 0.9s cubic-bezier(0.16,1,0.3,1) forwards;
          }
          .cta {
            margin-top: 56px; font-family: 'JetBrains Mono', monospace; font-size: 28px;
            letter-spacing: 0.22em; color: #FF5A1F; font-weight: 700;
            opacity: 0; animation: up 0.9s 1.6s cubic-bezier(0.16,1,0.3,1) forwards;
          }
          .urls {
            margin-top: 32px; display: flex; justify-content: center; gap: 48px;
            font-family: 'JetBrains Mono', monospace; font-size: 22px; color: #EDEAE3;
            border-top: 1px solid rgba(237,234,227,0.16); padding-top: 28px;
            opacity: 0; animation: up 0.9s 2.1s cubic-bezier(0.16,1,0.3,1) forwards;
          }
          @keyframes up { to { opacity: 1; transform: translateY(0); } }
        </style></head><body>
        <div class="box">
          <div class="name">SONIKA REDDY</div>
          <div class="tag">Building intelligent systems. Exploring ideas. Creating things that matter.</div>
          <div class="cta">LET'S CONNECT.</div>
          <div class="urls">
            <span>github.com/sonikareddy24</span>
            <span style="color:#FF5A1F;">·</span>
            <span>linkedin.com/in/vakasonikareddy</span>
            <span style="color:#FF5A1F;">·</span>
            <span>sonikareddyv@gmail.com</span>
          </div>
        </div>
      </body></html>`,
      7500,
      'scene07_closing.webm'
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
