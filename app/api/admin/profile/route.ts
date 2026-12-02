import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { sql } from '../../../../lib/db';
import {
  COOKIE_NAME,
  createSessionToken,
  getCurrentAdmin,
  hashPassword,
  verifyPassword,
} from '../../../../lib/auth';

export async function PATCH(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const cookieStore = await cookies();

  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'update_profile') {
      const nextUsername = String(body.username || '').trim();
      const nextDisplayName =
        String(body.display_name || '').trim() || admin.display_name;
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

      const duplicateUser = await sql`
        SELECT id FROM admin_users
        WHERE LOWER(username) = LOWER(${nextUsername}) AND id <> ${admin.id}
        LIMIT 1
      `;
      if (duplicateUser.length > 0) {
        return NextResponse.json(
          { error: 'Username tersebut sudah dipakai akun lain.' },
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
        WHERE id = ${admin.id}
      `;

      const newToken = createSessionToken(nextUsername, admin.id);
      cookieStore.set(COOKIE_NAME, newToken, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 12,
      });

      return NextResponse.json({
        profile: {
          id: admin.id,
          username: nextUsername,
          display_name: nextDisplayName,
          store_name: nextStoreName,
          whatsapp_number: nextWa,
          instagram_handle: nextIg,
          role: admin.role,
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

      const rows = await sql`
        SELECT password_hash FROM admin_users WHERE id = ${admin.id} LIMIT 1
      `;
      const row = rows[0];
      if (!row || !verifyPassword(currentPassword, String(row.password_hash))) {
        return NextResponse.json(
          { error: 'Password lama yang dimasukkan salah.' },
          { status: 400 }
        );
      }

      const newHash = hashPassword(newPassword);
      await sql`
        UPDATE admin_users
        SET password_hash = ${newHash}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${admin.id}
      `;

      return NextResponse.json({ ok: true });
    }

    // FITUR KHUSUS OWNER: Buat Akun Penjual Terpisah (Adek)
    if (action === 'create_seller') {
      if (admin.role !== 'owner') {
        return NextResponse.json(
          { error: 'Hanya pemilik utama yang bisa menambah akun.' },
          { status: 403 }
        );
      }

      const sellerUsername = String(body.username || '').trim();
      const sellerDisplayName = String(body.display_name || '').trim();
      const sellerPassword = String(body.password || '');

      if (!sellerUsername || sellerUsername.length < 3) {
        return NextResponse.json(
          { error: 'Username akun baru minimal 3 karakter.' },
          { status: 400 }
        );
      }
      if (!sellerDisplayName) {
        return NextResponse.json(
          { error: 'Nama tampilan penjual wajib diisi.' },
          { status: 400 }
        );
      }
      if (!sellerPassword || sellerPassword.length < 6) {
        return NextResponse.json(
          { error: 'Password akun baru minimal 6 karakter.' },
          { status: 400 }
        );
      }

      const existing = await sql`
        SELECT id FROM admin_users
        WHERE LOWER(username) = LOWER(${sellerUsername})
        LIMIT 1
      `;
      if (existing.length > 0) {
        return NextResponse.json(
          { error: 'Username sudah terdaftar, pilih username lain.' },
          { status: 400 }
        );
      }

      const hashed = hashPassword(sellerPassword);
      const inserted = await sql`
        INSERT INTO admin_users (
          username, password_hash, display_name, store_name, whatsapp_number, instagram_handle, role
        )
        VALUES (
          ${sellerUsername},
          ${hashed},
          ${sellerDisplayName},
          ${admin.store_name},
          ${admin.whatsapp_number},
          ${admin.instagram_handle},
          'seller'
        )
        RETURNING id, username, display_name, role
      `;

      return NextResponse.json({
        account: {
          id: Number(inserted[0].id),
          username: String(inserted[0].username),
          display_name: String(inserted[0].display_name),
          role: 'seller',
        },
      });
    }

    // FITUR KHUSUS OWNER: Reset Password Akun Adek jika lupa
    if (action === 'reset_seller_password') {
      if (admin.role !== 'owner') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      const targetId = Number(body.target_id);
      const newPassword = String(body.new_password || '');
      if (!targetId || newPassword.length < 6) {
        return NextResponse.json(
          { error: 'Password baru minimal 6 karakter.' },
          { status: 400 }
        );
      }

      const hashed = hashPassword(newPassword);
      await sql`
        UPDATE admin_users
        SET password_hash = ${hashed}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${targetId} AND role = 'seller'
      `;

      return NextResponse.json({ ok: true });
    }

    // FITUR KHUSUS OWNER: Hapus Akun Seller
    if (action === 'delete_seller') {
      if (admin.role !== 'owner') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      const targetId = Number(body.target_id);
      if (!targetId || targetId === admin.id) {
        return NextResponse.json({ error: 'ID tidak valid.' }, { status: 400 });
      }

      await sql`
        DELETE FROM admin_users
        WHERE id = ${targetId} AND role = 'seller'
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