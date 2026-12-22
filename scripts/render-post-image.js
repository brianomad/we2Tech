#!/usr/bin/env node
'use strict';

/**
 * Render scripts/post-image.html to an exact-size JPG (quality 90) using
 * headless Chromium via the DevTools Protocol.
 *
 * Usage:
 *   node scripts/render-post-image.js \
 *     --platform instagram --theme insight \
 *     --title "18–28 字中文標題" --kicker "TECH INSIGHT • 科技洞察" \
 *     --image "https://..." --position "50% 40%" \
 *     --output /tmp/out.jpg [--logo path] [--timeout 25000]
 *
 * Env:
 *   CHROME_BIN=/path/to/chrome
 */

const fs = require('fs');
const http = require('http');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const WebSocket = require('ws');

const SIZES = {
  instagram: { width: 1080, height: 1350 },
  threads: { width: 1080, height: 1080 },
  linkedin: { width: 1200, height: 627 },
};

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) continue;
    const key = arg.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) {
      out[key] = 'true';
    } else {
      out[key] = next;
      i += 1;
    }
  }
  return out;
}

function findChrome() {
  const candidates = [
    process.env.CHROME_BIN,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error(
    `Chrome/Chromium not found. Set CHROME_BIN. Checked: ${candidates.join(', ')}`
  );
}

function isOwnSiteImage(url) {
  if (!url) return false;
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host === 'we2tech.pro' || host.endsWith('.we2tech.pro')) return true;
    const siteHost = process.env.PUBLIC_SITE_URL
      ? new URL(process.env.PUBLIC_SITE_URL).hostname.toLowerCase()
      : '';
    return Boolean(siteHost) && host === siteHost;
  } catch (err) {
    return false;
  }
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function startStaticServer(html, logoBuffer) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath === '/post-image.html' || urlPath === '/') {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        res.end(html);
        return;
      }
      if (urlPath === '/logo.png') {
        res.writeHead(200, {
          'content-type': 'image/png',
          'cache-control': 'no-store',
        });
        res.end(logoBuffer);
        return;
      }
      res.writeHead(404);
      res.end('not found');
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function waitForTarget(debugPort, timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      if (res.ok) {
        const targets = await res.json();
        const page = targets.find((target) => target.type === 'page');
        if (page && page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
      }
    } catch (err) {
      // keep waiting
    }
    await sleep(150);
  }
  throw new Error('Timed out waiting for Chrome DevTools endpoint');
}

function connectCdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const pending = new Map();
    let nextId = 1;
    ws.on('open', () => {
      resolve({
        ws,
        send(method, params) {
          return new Promise((res, rej) => {
            const id = nextId;
            nextId += 1;
            const timer = setTimeout(() => {
              pending.delete(id);
              rej(new Error(`CDP ${method} timed out`));
            }, 30000);
            pending.set(id, { res, rej, timer });
            ws.send(JSON.stringify({ id, method, params: params || {} }));
          });
        },
      });
    });
    ws.on('message', (data) => {
      let message;
      try {
        message = JSON.parse(String(data));
      } catch (err) {
        return;
      }
      if (message.id && pending.has(message.id)) {
        const entry = pending.get(message.id);
        pending.delete(message.id);
        clearTimeout(entry.timer);
        if (message.error) entry.rej(new Error(message.error.message || 'CDP error'));
        else entry.res(message.result || {});
      }
    });
    ws.on('error', reject);
  });
}

async function render(options) {
  const platform = SIZES[options.platform] ? options.platform : 'instagram';
  const size = SIZES[platform];
  const theme = ['project', 'insight', 'tip'].includes(options.theme)
    ? options.theme
    : 'insight';
  const output = path.resolve(options.output);
  fs.mkdirSync(path.dirname(output), { recursive: true });

  const htmlPath = path.join(__dirname, 'post-image.html');
  const logoPath =
    options.logo && fs.existsSync(options.logo)
      ? options.logo
      : path.join(__dirname, '..', 'src', 'assets', 'we2Tech', 'we2Tech_logo.png');
  const html = fs.readFileSync(htmlPath, 'utf8');
  const logoBuffer = fs.readFileSync(logoPath);
  const { server, port: staticPort } = await startStaticServer(html, logoBuffer);

  const mockup = options.mockup === 'phone' ? 'phone' : '';
  const layout = mockup
    ? 'card'
    : options.layout === 'overlay' || options.layout === 'card'
      ? options.layout
      : isOwnSiteImage(options.image)
        ? 'overlay'
        : 'card';
  const params = new URLSearchParams({
    platform,
    theme,
    layout,
    title: options.title || '',
    kicker: options.kicker || '',
  });
  if (mockup) params.set('mockup', 'phone');
  if (options.badges) params.set('badges', options.badges);
  if (options.question) params.set('question', options.question);
  if (options.image && !mockup) params.set('image', options.image);
  if (options.position) params.set('position', options.position);
  const pageUrl = `http://127.0.0.1:${staticPort}/post-image.html?${params.toString()}`;

  const chromePath = findChrome();
  const debugPort = await freePort();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'we2-render-'));
  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--hide-scrollbars',
      '--mute-audio',
      '--disable-extensions',
      '--disable-background-networking',
      '--force-color-profile=srgb',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );
  let chromeErr = '';
  chrome.stderr.on('data', (chunk) => {
    chromeErr = `${chromeErr}${String(chunk)}`.slice(-2000);
  });

  let cdp = null;
  try {
    const timeout = Math.max(8000, Number(options.timeout) || 25000);
    const wsUrl = await waitForTarget(debugPort, timeout);
    cdp = await connectCdp(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: size.width,
      height: size.height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Page.navigate', { url: pageUrl });

    const start = Date.now();
    let ready = false;
    let lastState = null;
    while (Date.now() - start < timeout) {
      const result = await cdp.send('Runtime.evaluate', {
        expression:
          "JSON.stringify({ready: !!(document.body && document.body.dataset && document.body.dataset.ready === '1'), fonts: document.fonts ? document.fonts.status : 'n/a', image: document.getElementById('imageCard') ? document.getElementById('imageCard').dataset.image || 'fallback' : ''})",
        returnByValue: true,
      });
      try {
        lastState = JSON.parse(result.result.value);
      } catch (err) {
        lastState = null;
      }
      if (lastState && lastState.ready && lastState.fonts !== 'loading') {
        ready = true;
        break;
      }
      await sleep(100);
    }
    if (!ready) {
      throw new Error(
        `Timed out waiting for render ready (${JSON.stringify(lastState)})`
      );
    }
    await sleep(120);

    const shot = await cdp.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 90,
      fromSurface: true,
      captureBeyondViewport: false,
      clip: { x: 0, y: 0, width: size.width, height: size.height, scale: 1 },
    });
    if (!shot || !shot.data) throw new Error('Chrome returned no screenshot data');
    fs.writeFileSync(output, Buffer.from(shot.data, 'base64'), { mode: 0o600 });
    console.log(
      JSON.stringify({
        ok: true,
        platform,
        theme,
        layout,
        mockup: mockup || null,
        width: size.width,
        height: size.height,
        image: lastState ? lastState.image : null,
        output,
      })
    );
  } catch (err) {
    const detail = chromeErr ? ` | chrome stderr: ${chromeErr.slice(-300)}` : '';
    throw new Error(`${(err && err.message) || err}${detail}`);
  } finally {
    if (cdp && cdp.ws) {
      try {
        cdp.ws.close();
      } catch (err) {
        // ignore
      }
    }
    try {
      chrome.kill('SIGKILL');
    } catch (err) {
      // ignore
    }
    server.close();
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch (err) {
      // ignore
    }
  }
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.output) {
    throw new Error('--output is required');
  }
  await render({
    platform: args.platform || 'instagram',
    theme: args.theme || 'insight',
    title: args.title || '',
    kicker: args.kicker || '',
    image: args.image || '',
    position: args.position || '',
    layout: args.layout || '',
    mockup: args.mockup || '',
    badges: args.badges || '',
    question: args.question || '',
    output: args.output,
    logo: args.logo || '',
    timeout: args.timeout || '',
  });
}

main().catch((err) => {
  console.error(`render-post-image error: ${(err && err.message) || err}`);
  process.exit(1);
});
