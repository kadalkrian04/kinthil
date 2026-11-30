import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { sql } from '../../../../lib/db';
import {
  COOKIE_NAME,
  createSessionToken,
  ensureAdminUser,
  hashPassword,
  verifyPassword,
  verifySessionToken,
} from '../../../../lib/auth';

export async function PATCH(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureAdminUser();
    const body = await request.json();
    const { action } = body;

    const rows = await sql`
      SELECT id, username, password_hash, display_name, store_name, whatsapp_number, instagram_handle
      FROM admin_users
      ORDER BY id ASC
      LIMIT 1
    `;

    const admin = rows[0];
    if (!admin) {
      return NextResponse.json(
        { error: 'Akun admin tidak ditemukan.' },
        { status: 404 }
      );
    }

    const adminId = Number(admin.id);

    if (action === 'update_profile') {
      const nextUsername = String(body.username || '').trim();
      const nextDisplayName = String(body.display_name || '').trim() || 'Irsand';
      const nextStoreName =
        String(body.store_name || '').trim() || 'IRSAND GADGET';
      const nextWa = String(body.whatsapp_number || '').trim();
      const nextIg = String(body.instagram_handle || '').trim();

      if (!nextUsername || nextUsername.length < 3) {
        return NextResponse.json(
          { error: 'Username minimal 3 karakter.' },
          { status: 400 }
        );
      }

      await sql`
        UPDATE admin_users
        SET
          username = ${nextUsername},
          display_name = ${nextDisplayName},
          store_name = ${nextStoreName},
          whatsapp_number = ${nextWa},
          instagram_handle = ${nextIg},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${adminId}
      `;

      // Perbarui cookie sesi jika username berubah
      const newToken = createSessionToken(nextUsername);
      cookieStore.set(COOKIE_NAME, newToken, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 12,
      });

      return NextResponse.json({
        profile: {
          username: nextUsername,
          display_name: nextDisplayName,
          store_name: nextStoreName,
          whatsapp_number: nextWa,
          instagram_handle: nextIg,
        },
      });
    }

    if (action === 'change_password') {
      const currentPassword = String(body.current_password || '');
      const newPassword = String(body.new_password || '');

      if (!currentPassword || !newPassword) {
        return NextResponse.json(
          { error: 'Password lama dan password baru wajib diisi.' },
          { status: 400 }
        );
      }

      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: 'Password baru minimal 6 karakter.' },
          { status: 400 }
        );
      }

      const isMatch = verifyPassword(
        currentPassword,
        String(admin.password_hash)
      );
      if (!isMatch) {
        return NextResponse.json(
          { error: 'Password lama yang dimasukkan salah.' },
          { status: 400 }
        );
      }

      const newHash = hashPassword(newPassword);
      await sql`
        UPDATE admin_users
        SET password_hash = ${newHash}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${adminId}
      `;

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Aksi tidak valid.' }, { status: 400 });
  } catch (err) {
    console.error('Update profile error:', err);
    return NextResponse.json(
      { error: 'Gagal memperbarui pengaturan profil.' },
      { status: 500 }
    );
  }
}