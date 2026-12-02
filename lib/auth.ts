import crypto from 'crypto';
import { cookies } from 'next/headers';
import { sql } from './db';

export const COOKIE_NAME = 'ig_admin_session';

export interface CurrentAdminUser {
  id: number;
  username: string;
  display_name: string;
  store_name: string;
  whatsapp_number: string;
  instagram_handle: string;
  role: 'owner' | 'seller';
}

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
      role VARCHAR(20) DEFAULT 'owner',
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;

  await sql`
    ALTER TABLE admin_users
    ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'owner'
  `;

  const existing = await sql`SELECT id FROM admin_users ORDER BY id ASC LIMIT 1`;
  let ownerId: number;

  if (existing.length === 0) {
    const defaultUser = process.env.ADMIN_USERNAME || 'irsand';
    const defaultPass = process.env.ADMIN_PASSWORD || 'passwordku123';
    const hashed = hashPassword(defaultPass);

    const inserted = await sql`
      INSERT INTO admin_users (username, password_hash, display_name, store_name, role)
      VALUES (${defaultUser}, ${hashed}, 'Irsand', 'IRSAND GADGET', 'owner')
      RETURNING id
    `;
    ownerId = Number(inserted[0].id);
  } else {
    ownerId = Number(existing[0].id);
    await sql`
      UPDATE admin_users
      SET role = 'owner'
      WHERE id = ${ownerId} AND (role IS NULL OR role = '')
    `;
  }

  // Tambahkan kolom pemilik akun (admin_id) pada transactions & invoices
  await sql`
    ALTER TABLE transactions
    ADD COLUMN IF NOT EXISTS admin_id INTEGER
  `;
  await sql`
    ALTER TABLE invoices
    ADD COLUMN IF NOT EXISTS admin_id INTEGER
  `;

  // Data lama yang belum punya admin_id otomatis dikunci ke akun owner utama
  await sql`
    UPDATE transactions
    SET admin_id = ${ownerId}
    WHERE admin_id IS NULL
  `;
  await sql`
    UPDATE invoices
    SET admin_id = ${ownerId}
    WHERE admin_id IS NULL
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_transactions_admin_id ON transactions(admin_id)
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_invoices_admin_id ON invoices(admin_id)
  `;
}

export function createSessionToken(username: string, userId?: number): string {
  const payload = JSON.stringify({
    username,
    userId,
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
): { username: string; userId?: number } | null {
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
    return {
      username: parsed.username,
      userId: parsed.userId ? Number(parsed.userId) : undefined,
    };
  } catch {
    return null;
  }
}

export async function getCurrentAdmin(): Promise<CurrentAdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) return null;

  await ensureAdminUser();

  const rows = session.userId
    ? await sql`
        SELECT id, username, display_name, store_name, whatsapp_number, instagram_handle, role
        FROM admin_users
        WHERE id = ${session.userId}
        LIMIT 1
      `
    : await sql`
        SELECT id, username, display_name, store_name, whatsapp_number, instagram_handle, role
        FROM admin_users
        WHERE LOWER(username) = LOWER(${session.username})
        LIMIT 1
      `;

  const row = rows[0];
  if (!row) return null;

  return {
    id: Number(row.id),
    username: String(row.username),
    display_name: String(row.display_name || row.username),
    store_name: String(row.store_name || 'IRSAND GADGET'),
    whatsapp_number: String(row.whatsapp_number || '6281234567890'),
    instagram_handle: String(row.instagram_handle || '@irsand.gadget'),
    role: row.role === 'seller' ? 'seller' : 'owner',
  };
}