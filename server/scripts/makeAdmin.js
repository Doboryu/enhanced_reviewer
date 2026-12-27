#!/usr/bin/env node
// Promote the user identified by ADMIN_EMAIL to role=admin.
// Usage:  ADMIN_EMAIL=you@example.com node server/scripts/makeAdmin.js
// Idempotent (safe to re-run). Exits 1 if ADMIN_EMAIL is missing or no such user.
// Never prints the email, tokens, or any secret — only the user id/username.

import { fileURLToPath } from 'node:url';
import { dirname, resolve as resolvePath } from 'node:path';

async function loadDotenv() {
  try {
    // Load server/.env relative to THIS script, not process.cwd(): running
    // `node server/scripts/makeAdmin.js` from the repo root must still find
    // server/.env (dotenv/config alone only reads ./.env). Existing env
    // vars always win (dotenv never overrides), missing file is a no-op.
    const dotenv = (await import('dotenv')).default;
    dotenv.config({ path: resolvePath(dirname(fileURLToPath(import.meta.url)), '..', '.env') });
    dotenv.config();
  } catch {
    // dotenv is optional here; env may already be exported / set by the host.
  }
}

async function connectDb() {
  // Agent 1's config/db.js may export connectDB/connectDb/connect/default.
  const dbMod = await import('../src/config/db.js');
  const fn =
    dbMod.connectDB ?? dbMod.connectDb ?? dbMod.connectDatabase ?? dbMod.connect ?? dbMod.default;
  if (typeof fn !== 'function') throw new Error('No DB connect function exported from server/src/config/db.js');
  await fn();
}

async function disconnectDb() {
  try {
    const dbMod = await import('../src/config/db.js');
    const fn = dbMod.disconnectDB ?? dbMod.disconnectDb ?? dbMod.disconnect ?? dbMod.closeDB;
    if (typeof fn === 'function') {
      await fn();
      return;
    }
  } catch { /* fall through to mongoose */ }
  try {
    const mongoose = (await import('mongoose')).default;
    await mongoose.disconnect();
  } catch { /* nothing to close */ }
}

async function repoFindByEmail(email) {
  // Prefer agent 2's repository; fall back to the Mongoose model.
  try {
    const repoMod = await import('../src/repositories/userRepository.js');
    const repo = repoMod.userRepository ?? repoMod.UserRepository ?? repoMod.default;
    const instance = typeof repo === 'function' ? new repo() : repo;
    const finder = instance?.findByEmail ?? instance?.getByEmail;
    if (typeof finder === 'function') return finder.call(instance, email);
  } catch { /* fall through to model */ }
  const modelMod = await import('../src/models/User.js');
  const User = modelMod.default ?? modelMod.User;
  if (!User) throw new Error('Cannot resolve User model or userRepository');
  const q = User.findOne({ email });
  return q && typeof q.lean === 'function' ? q : await q;
}

async function setRoleAdmin(user) {
  const id = user.id ?? user._id;
  try {
    const repoMod = await import('../src/repositories/userRepository.js');
    const repo = repoMod.userRepository ?? repoMod.UserRepository ?? repoMod.default;
    const instance = typeof repo === 'function' ? new repo() : repo;
    const update = instance?.update ?? instance?.updateById ?? instance?.updateFields;
    if (typeof update === 'function') {
      const result = await update.call(instance, id, { role: 'admin' });
      if (result && typeof result === 'object') return result;
    }
  } catch { /* fall through to model */ }
  const modelMod = await import('../src/models/User.js');
  const User = modelMod.default ?? modelMod.User;
  const q = User.findByIdAndUpdate(id, { role: 'admin' }, { new: true });
  return q && typeof q.lean === 'function' ? q.lean() : q;
}

export async function main() {
  await loadDotenv();
  const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  if (!email) {
    console.error('makeAdmin: ADMIN_EMAIL env var is missing or empty.');
    process.exitCode = 1;
    return;
  }
  await connectDb();
  try {
    const user = await repoFindByEmail(email);
    if (!user) {
      console.error('makeAdmin: no user found for ADMIN_EMAIL (register the account first).');
      process.exitCode = 1;
      return;
    }
    const id = String(user.id ?? user._id ?? '');
    if (user.role === 'admin') {
      console.log(`makeAdmin: user ${id} (@${user.username ?? '?'}) is already an admin.`);
      return;
    }
    const updated = await setRoleAdmin(user);
    const finalRole = updated?.role ?? 'admin';
    if (finalRole !== 'admin') {
      console.error('makeAdmin: update did not set role=admin.');
      process.exitCode = 1;
      return;
    }
    console.log(`makeAdmin: user ${id} (@${updated?.username ?? user.username ?? '?'}) promoted to admin.`);
  } finally {
    await disconnectDb();
  }
}

const isMain =
  process.argv[1] && resolvePath(process.argv[1]) === resolvePath(fileURLToPath(import.meta.url));

if (isMain) {
  main().catch((err) => {
    console.error(`makeAdmin failed: ${err?.message ?? err}`);
    process.exitCode = 1;
  });
}
