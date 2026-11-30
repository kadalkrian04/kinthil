import crypto from 'crypto';

export const COOKIE_NAME = 'ig_admin_session';

function getSecret() {
  return process.env.AUTH_SECRET || 'irsand-gadget-default-secret-key';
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