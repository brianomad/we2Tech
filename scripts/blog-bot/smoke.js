'use strict';

const { chatJSON, DEFAULT_MODEL } = require('./lib/openai');

/**
 * Cheap end-to-end check: proves the API key works, the model is reachable and
 * the JSON contract is honoured — without composing or publishing anything.
 *
 * Run it from GitHub Actions, because OpenAI blocks API traffic from Hong Kong.
 */
async function runSmokeTest(log) {
  const started = Date.now();
  log(`Smoke test — model=${DEFAULT_MODEL}`);

  const { data, usage, model } = await chatJSON({
    system:
      'You are a health check for the we2Tech content pipeline. Reply with JSON only.',
    user: 'Return exactly {"ok": true, "message": "content bot online"}.',
    temperature: 0,
    maxTokens: 40,
  });

  const elapsed = Date.now() - started;
  const tokens = usage && usage.total_tokens ? usage.total_tokens : '?';
  log(
    `OpenAI OK — model=${model || DEFAULT_MODEL} tokens=${tokens} latency=${elapsed}ms`
  );
  log(`Reply: ${JSON.stringify(data)}`);
  return { ok: true, model, tokens, elapsed };
}

module.exports = { runSmokeTest };
