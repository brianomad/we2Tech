'use strict';

/**
 * Minimal OpenAI Chat Completions client.
 *
 * Deliberately uses the REST API via fetch rather than the SDK so the bot keeps
 * zero runtime dependencies. Every call asks for a JSON object and validates
 * that the model returned one.
 */

const API_URL = 'https://api.openai.com/v1/chat/completions';

const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const MAX_RETRIES = 3;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractJson(text) {
  if (!text) throw new Error('empty model response');
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch (err) {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw err;
  }
}

async function chatJSON({ system, user, temperature = 0.4, maxTokens = 2000 }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'OPENAI_API_KEY is not set — the bot cannot compose or translate content.'
    );
  }

  const body = {
    model: DEFAULT_MODEL,
    temperature,
    max_tokens: maxTokens,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  };

  let lastError;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
      });

      if (res.status === 429 || res.status >= 500) {
        const detail = await res.text();
        let code = '';
        try {
          const parsed = JSON.parse(detail);
          code = (parsed.error && parsed.error.code) || '';
        } catch (err) {
          // Non-JSON error body; fall through with the raw text.
        }
        lastError = new Error(
          `OpenAI HTTP ${res.status}${code ? ` (${code})` : ''}: ${detail.slice(
            0,
            300
          )}`
        );

        // Retrying will not fix an exhausted quota or a billing problem.
        if (code === 'insufficient_quota' || code === 'billing_hard_limit_reached') {
          throw lastError;
        }

        const retryAfter = Number(res.headers.get('retry-after')) || attempt * 2;
        await sleep(retryAfter * 1000);
        continue;
      }

      if (!res.ok) {
        const detail = await res.text();
        throw new Error(`OpenAI HTTP ${res.status}: ${detail.slice(0, 400)}`);
      }

      const json = await res.json();
      const choice = json.choices && json.choices[0];
      if (!choice || !choice.message) throw new Error('no completion returned');

      return {
        data: extractJson(choice.message.content),
        usage: json.usage || {},
        model: json.model,
      };
    } catch (err) {
      lastError = err;
      if (attempt < MAX_RETRIES) await sleep(attempt * 1500);
    }
  }

  throw lastError || new Error('OpenAI request failed');
}

module.exports = { chatJSON, DEFAULT_MODEL, extractJson };
