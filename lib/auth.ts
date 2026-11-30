import crypto from 'crypto';
import { sql } from './db';

export const COOKIE_NAME = 'ig_admin_session';

function getSecret() {
  return process.env.AUTH_SECRET || 'irsand-gadget-default-secret-key';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, key] = parts;
  const keyBuffer = Buffer.from(key, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

export async function ensureAdminUser() {
  await sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(80) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      display_name VARCHAR(120) DEFAULT 'Irsand',
      store_name VARCHAR(120) DEFAULT 'IRSAND GADGET',
      whatsapp_number VARCHAR(30) DEFAULT '6281234567890',
      instagram_handle VARCHAR(80) DEFAULT '@irsand.gadget',
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const existing = await sql`SELECT id FROM admin_users LIMIT 1`;
  if (existing.length === 0) {
    const defaultUser = process.env.ADMIN_USERNAME || 'irsand';
    const defaultPass = process.env.ADMIN_PASSWORD || 'passwordku123';
    const hashed = hashPassword(defaultPass);

    await sql`
      INSERT INTO admin_users (username, password_hash, display_name, store_name)
      VALUES (${defaultUser}, ${hashed}, 'Irsand', 'IRSAND GADGET')
    `;
  }
}

export function createSessionToken(username: string): string {
  const payload = JSON.stringify({
    username,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  });
  const encoded = Buffer.from(payload).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSecret())
    .update(encoded)
    .digest('base64url');

  return `${encoded}.${signature}`;
}

export function verifySessionToken(
  token?: string
): { username: string } | null {
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSecret())
    .update(encoded)
    .digest('base64url');

  if (signature !== expectedSig) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    );
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return { username: parsed.username };
  } catch {
    return null;
  }
}