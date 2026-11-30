import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { sql } from '../../../lib/db';
import { COOKIE_NAME, verifySessionToken } from '../../../lib/auth';

async function checkAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function POST(request: Request) {
  const session = await checkAuth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Pastikan kolom payment_method tersedia di tabel invoices
    await sql`
      ALTER TABLE invoices
      ADD COLUMN IF NOT EXISTS payment_method VARCHAR(30) DEFAULT 'TRANSFER'
    `;

    const body = await request.json();
    const {
      invoice_number,
      customer_name,
      customer_phone,
      payment_method,
      status,
      notes,
      invoice_date,
      items,
      auto_record_cash,
    } = body;

    if (!customer_name || !String(customer_name).trim()) {
      return NextResponse.json(
        { error: 'Nama pembeli wajib diisi.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Minimal masukkan 1 item HP atau aksesoris.' },
        { status: 400 }
      );
    }

    const validItems = items.filter(
      (i) => i.item_name && String(i.item_name).trim() && Number(i.price) > 0
    );

    if (validItems.length === 0) {
      return NextResponse.json(
        { error: 'Nama barang dan harga satuan wajib diisi.' },
        { status: 400 }
      );
    }

    const totalAmount = validItems.reduce(
      (sum, item) => sum + (Number(item.qty) || 1) * Number(item.price),
      0
    );

    const finalInvoiceNumber =
      (invoice_number && String(invoice_number).trim()) ||
      `INV-IG-${Date.now().toString().slice(-6)}`;
    const finalDate =
      invoice_date || new Date().toISOString().slice(0, 10);
    const finalPayment = payment_method || 'TRANSFER';
    const finalStatus = status || 'LUNAS';

    // 1. Simpan Header Invoice
    const invRows = await sql`
      INSERT INTO invoices (
        invoice_number, customer_name, customer_phone, payment_method, status, total_amount, notes, invoice_date
      )
      VALUES (
        ${finalInvoiceNumber},
        ${String(customer_name).trim()},
        ${customer_phone ? String(customer_phone).trim() : null},
        ${finalPayment},
        ${finalStatus},
        ${totalAmount},
        ${notes ? String(notes).trim() : null},
        ${finalDate}
      )
      RETURNING id, invoice_number, customer_name, customer_phone, payment_method, status, total_amount, notes, invoice_date
    `;

    const createdInvoice = invRows[0];
    const invoiceId = Number(createdInvoice.id);

    // 2. Simpan Detail Item Invoice
    const insertedItems = [];
    for (const item of validItems) {
      const qty = Number(item.qty) || 1;
      const price = Number(item.price);
      const itemRows = await sql`
        INSERT INTO invoice_items (
          invoice_id, item_name, imei_sn, condition, warranty, qty, price
        )
        VALUES (
          ${invoiceId},
          ${String(item.item_name).trim()},
          ${item.imei_sn ? String(item.imei_sn).trim() : null},
          ${item.condition || 'SECOND'},
          ${item.warranty || '7 Hari'},
          ${qty},
          ${price}
        )
        RETURNING id, invoice_id, item_name, imei_sn, condition, warranty, qty, price
      `;

      const row = itemRows[0];
      insertedItems.push({
        id: Number(row.id),
        invoice_id: Number(row.invoice_id),
        item_name: String(row.item_name),
        imei_sn: row.imei_sn ? String(row.imei_sn) : null,
        condition: String(row.condition || 'SECOND'),
        warranty: String(row.warranty || '7 Hari'),
        qty: Number(row.qty),
        price: Number(row.price),
      });
    }

    // 3. Otomatis Catat ke Arus Kas (Uang Masuk) jika dicentang
    let createdTransaction = null;
    if (auto_record_cash && totalAmount > 0) {
      const txTitle =
        insertedItems.length === 1
          ? insertedItems[0].item_name
          : `${insertedItems[0].item_name} (+${insertedItems.length - 1} item)`;
      const txImei =
        insertedItems
          .map((i) => i.imei_sn)
          .filter(Boolean)
          .join(', ') || null;

      const txRows = await sql`
        INSERT INTO transactions (
          type, category, title, imei, amount, payment_method, notes, transaction_date
        )
        VALUES (
          'IN',
          'Penjualan HP',
          ${txTitle},
          ${txImei},
          ${totalAmount},
          ${finalPayment},
          ${`Invoice ${finalInvoiceNumber} • Pembeli: ${String(customer_name).trim()}`},
          ${finalDate}
        )
        RETURNING id, type, category, title, imei, amount, payment_method, notes, transaction_date
      `;

      const tx = txRows[0];
      createdTransaction = {
        id: Number(tx.id),
        type: 'IN' as const,
        category: String(tx.category),
        title: String(tx.title),
        imei: tx.imei ? String(tx.imei) : null,
        amount: Number(tx.amount),
        payment_method: String(tx.payment_method),
        notes: tx.notes ? String(tx.notes) : null,
        transaction_date: String(tx.transaction_date).slice(0, 10),
      };
    }

    return NextResponse.json({
      invoice: {
        id: invoiceId,
        invoice_number: String(createdInvoice.invoice_number),
        customer_name: String(createdInvoice.customer_name),
        customer_phone: createdInvoice.customer_phone
          ? String(createdInvoice.customer_phone)
          : null,
        payment_method: String(createdInvoice.payment_method || 'TRANSFER'),
        status: String(createdInvoice.status || 'LUNAS'),
        total_amount: Number(createdInvoice.total_amount),
        notes: createdInvoice.notes ? String(createdInvoice.notes) : null,
        invoice_date: String(createdInvoice.invoice_date).slice(0, 10),
        items: insertedItems,
      },
      transaction: createdTransaction,
    });
  } catch (err) {
    console.error('Error create invoice:', err);
    return NextResponse.json(
      { error: 'Gagal menyimpan invoice ke database.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await checkAuth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    if (!id) {
      return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 });
    }

    await sql`DELETE FROM invoices WHERE id = ${id}`;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'Gagal menghapus invoice' },
      { status: 500 }
    );
  }
}