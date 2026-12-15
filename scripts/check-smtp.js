#!/usr/bin/env node
/* eslint-disable no-console */
'use strict';

/**
 * Verify the SMTP credentials before/after putting them in Vercel.
 *
 * Reads SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS from the environment,
 * or from .env.local in the project root. Does NOT send an email — it only
 * opens the connection and authenticates (nodemailer verify()).
 *
 *   npm run check:smtp
 */

const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

function loadEnvLocal() {
  const file = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const key = match[1];
    if (process.env[key] !== undefined) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

async function main() {
  loadEnvLocal();

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    console.error('SMTP_USER and SMTP_PASS must be set (env or .env.local).');
    process.exit(1);
  }

  console.log(`Checking ${host}:${port} as ${user} …`);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  try {
    await transporter.verify();
    console.log('SMTP OK — credentials accepted.');
  } catch (err) {
    const code = err.code || '';
    const response = (err.response || err.message || '').slice(0, 200);
    console.error(`SMTP FAIL ${code} ${response}`);
    if (code === 'EAUTH') {
      console.error(
        'The username/password pair was rejected. Make sure the App Password ' +
          'was created while signed in as this exact Google account, and that ' +
          'it has not been revoked.'
      );
    }
    process.exit(1);
  }
}

main();
