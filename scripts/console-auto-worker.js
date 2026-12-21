#!/usr/bin/env node
'use strict';

/**
 * Fully automatic content pilot client for /console.
 *
 * Calls the local-only /api/console/auto endpoint, which:
 *   fetch sources -> pick candidate -> create draft -> DeepSeek rewrite ->
 *   compose + upload branded image -> approve -> publish to connected platforms
 *
 * Run one-shot (systemd timer / cron) or with --loop.
 *
 * Env:
 *   CONSOLE_URL=http://127.0.0.1:3130
 *   CONSOLE_AUTO_WORKER_INTERVAL=900   # seconds, only used with --loop
 */

const CONSOLE_URL = (process.env.CONSOLE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const INTERVAL_SECONDS = Math.max(60, Number(process.env.CONSOLE_AUTO_WORKER_INTERVAL) || 900);
const LOOP = process.argv.includes('--loop');

function stamp() {
  return new Date().toISOString();
}

function describe(data) {
  if (!data) return 'no response';
  if (data.dryRun) {
    return `dry-run draft=${data.draft && data.draft.id} title="${data.draft && data.draft.source && data.draft.source.title}" platforms=${(data.selectedPlatforms || []).join(',') || 'none'}`;
  }
  if (data.skipped) {
    if (data.skipped === 'interval') {
      return `skipped=interval nextEligible=${data.nextEligibleAt || '?'}`;
    }
    return `skipped=${data.skipped}${data.stage ? ` stage=${data.stage}` : ''}${data.message ? ` message=${data.message}` : ''}`;
  }
  if (data.draft && data.results) {
    const parts = data.results.map(
      (entry) => `${entry.platform}:${entry.ok ? 'ok' : `err(${entry.error || 'failed'})`}`
    );
    return `published draft=${data.draft.id} status=${data.draft.status} ${parts.join(' ')}`;
  }
  return JSON.stringify(data).slice(0, 300);
}

async function runOnce() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 240000);
  try {
    const res = await fetch(`${CONSOLE_URL}/api/console/auto`, {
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
    if (!res.ok || !data) {
      throw new Error(
        (data && data.message) || `Auto endpoint returned HTTP ${res.status}: ${text.slice(0, 220)}`
      );
    }
    console.log(`[${stamp()}] auto pilot checked ${CONSOLE_URL} — ${describe(data)}`);
    return data;
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('Auto pipeline request timed out after 240 seconds');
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
      console.error(`[${stamp()}] auto pilot error: ${(err && err.message) || err}`);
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
    `[${stamp()}] we2Tech auto pilot loop started — ${CONSOLE_URL} every ${INTERVAL_SECONDS}s`
  );
  while (!stopping) {
    try {
      await runOnce();
    } catch (err) {
      console.error(`[${stamp()}] auto pilot error: ${(err && err.message) || err}`);
    }
    for (let i = 0; i < INTERVAL_SECONDS * 10 && !stopping; i += 1) {
      await sleep(100);
    }
  }
  console.log(`[${stamp()}] auto pilot loop stopped`);
}

main();
