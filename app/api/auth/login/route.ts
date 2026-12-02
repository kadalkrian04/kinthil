import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { sql } from '../../../../lib/db';
import {
  COOKIE_NAME,
  createSessionToken,
  ensureAdminUser,
  verifyPassword,
} from '../../../../lib/auth';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username dan password wajib diisi.' },
        { status: 400 }
      );
    }

    await ensureAdminUser();

    const rows = await sql`
      SELECT id, username, password_hash
      FROM admin_users
      WHERE LOWER(username) = LOWER(${String(username).trim()})
      LIMIT 1
    `;

    const user = rows[0];
    if (!user || !verifyPassword(String(password), String(user.password_hash))) {
      return NextResponse.json(
        { error: 'Username atau password salah.' },
        { status: 401 }
      );
    }

    const token = createSessionToken(String(user.username), Number(user.id));
    const cookieStore = await cookies();

    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 12,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses login.' },
      { status: 500 }
    );
  }
}