#!/usr/bin/env node
'use strict';

/**
 * Local scheduled-publish worker for /console.
 *
 * Calls the local-only /api/console/worker endpoint, which publishes scheduled
 * drafts that are due. Run one-shot (systemd timer / cron) or with --loop.
 *
 * Env:
 *   CONSOLE_URL=http://127.0.0.1:3130
 *   CONSOLE_WORKER_INTERVAL=60      # seconds, only used with --loop
 */

const CONSOLE_URL = (process.env.CONSOLE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const INTERVAL_SECONDS = Math.max(15, Number(process.env.CONSOLE_WORKER_INTERVAL) || 60);
const LOOP = process.argv.includes('--loop');

function stamp() {
  return new Date().toISOString();
}

async function runOnce() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000);
  try {
    const res = await fetch(`${CONSOLE_URL}/api/console/worker`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
      signal: controller.signal,
    });
    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch (err) {
      data = null;
    }
    if (!res.ok || !data || !data.ok) {
      const message =
        (data && data.message) || `Worker endpoint returned HTTP ${res.status}: ${text.slice(0, 200)}`;
      throw new Error(message);
    }
    const summary = (data.processed || [])
      .map((item) => {
        const platforms = Array.isArray(item.results)
          ? item.results.map((entry) => `${entry.platform}:${entry.ok ? 'ok' : 'err'}`).join(',')
          : item.status;
        return `${item.id}(${platforms})`;
      })
      .join(' ');
    console.log(
      `[${stamp()}] worker checked ${CONSOLE_URL} — due=${data.due || 0}${
        summary ? ` processed: ${summary}` : ''
      }`
    );
    return data;
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('Worker request timed out after 120 seconds');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  if (!LOOP) {
    try {
      await runOnce();
    } catch (err) {
      console.error(`[${stamp()}] worker error: ${(err && err.message) || err}`);
      process.exitCode = 1;
    }
    return;
  }

  let stopping = false;
  const stop = () => {
    stopping = true;
  };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);

  console.log(
    `[${stamp()}] we2Tech console worker loop started — ${CONSOLE_URL} every ${INTERVAL_SECONDS}s`
  );
  while (!stopping) {
    try {
      await runOnce();
    } catch (err) {
      console.error(`[${stamp()}] worker error: ${(err && err.message) || err}`);
    }
    for (let i = 0; i < INTERVAL_SECONDS * 10 && !stopping; i += 1) {
      await sleep(100);
    }
  }
  console.log(`[${stamp()}] worker loop stopped`);
}

main();
