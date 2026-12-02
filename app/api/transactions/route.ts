import { NextResponse } from 'next/server';
import { sql } from '../../../lib/db';
import { getCurrentAdmin } from '../../../lib/auth';

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      type,
      category,
      title,
      imei,
      amount,
      payment_method,
      notes,
      transaction_date,
    } = body;

    if (!type || !['IN', 'OUT'].includes(type)) {
      return NextResponse.json({ error: 'Tipe tidak valid' }, { status: 400 });
    }
    if (!title || !amount || Number(amount) <= 0) {
      return NextResponse.json(
        { error: 'Nama item dan nominal wajib diisi' },
        { status: 400 }
      );
    }

    const rows = await sql`
      INSERT INTO transactions (
        admin_id, type, category, title, imei, amount, payment_method, notes, transaction_date
      )
      VALUES (
        ${admin.id},
        ${type},
        ${category || (type === 'IN' ? 'Penjualan HP' : 'Kulakan HP')},
        ${title},
        ${imei || null},
        ${Number(amount)},
        ${payment_method || 'TRANSFER'},
        ${notes || null},
        ${transaction_date || new Date().toISOString().slice(0, 10)}
      )
      RETURNING id, type, category, title, imei, amount, payment_method, notes, transaction_date
    `;

    const created = rows[0];
    return NextResponse.json({
      transaction: {
        ...created,
        id: Number(created.id),
        amount: Number(created.amount),
        transaction_date: String(created.transaction_date).slice(0, 10),
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Gagal menyimpan transaksi ke database' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    if (!id) {
      return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 });
    }

    await sql`
      DELETE FROM transactions
      WHERE id = ${id} AND admin_id = ${admin.id}
    `;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'Gagal menghapus transaksi' },
      { status: 500 }
    );
  }
}