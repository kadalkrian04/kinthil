import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sql } from '../../lib/db';
import {
  COOKIE_NAME,
  ensureAdminUser,
  verifySessionToken,
} from '../../lib/auth';
import {
  DEFAULT_LANDING_CONTENT,
  getLandingContent,
} from '../../lib/landing';
import AdminDashboardClient, {
  TransactionItem,
  InvoiceRecord,
  InvoiceProductItem,
  AdminProfileData,
} from './AdminDashboardClient';

function formatDateISO(val: unknown): string {
  if (val instanceof Date) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const str = String(val || '');
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return str.slice(0, 10);
}

async function AdminContent() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    redirect('/login');
  }

  await ensureAdminUser();

  await sql`
    ALTER TABLE invoices
    ADD COLUMN IF NOT EXISTS payment_method VARCHAR(30) DEFAULT 'TRANSFER',
    ADD COLUMN IF NOT EXISTS buyer_signature TEXT,
    ADD COLUMN IF NOT EXISTS seller_signature TEXT
  `;

  const [txRows, invoiceRows, itemRows, adminRows, initialLanding] =
    await Promise.all([
      sql`
        SELECT id, type, category, title, imei, amount, payment_method, notes, transaction_date
        FROM transactions
        ORDER BY transaction_date DESC, id DESC
      `,
      sql`
        SELECT id, invoice_number, customer_name, customer_phone, payment_method, status, total_amount, notes, invoice_date, buyer_signature, seller_signature
        FROM invoices
        ORDER BY invoice_date DESC, id DESC
      `,
      sql`
        SELECT id, invoice_id, item_name, imei_sn, condition, warranty, qty, price
        FROM invoice_items
        ORDER BY id ASC
      `,
      sql`
        SELECT username, display_name, store_name, whatsapp_number, instagram_handle
        FROM admin_users
        ORDER BY id ASC
        LIMIT 1
      `,
      getLandingContent(),
    ]);

  const initialTransactions: TransactionItem[] = txRows.map((r) => ({
    id: Number(r.id),
    type: r.type as 'IN' | 'OUT',
    category: String(r.category),
    title: String(r.title),
    imei: r.imei ? String(r.imei) : null,
    amount: Number(r.amount),
    payment_method: String(r.payment_method || 'TRANSFER'),
    notes: r.notes ? String(r.notes) : null,
    transaction_date: formatDateISO(r.transaction_date),
  }));

  const itemsByInvoice = new Map<number, InvoiceProductItem[]>();
  for (const r of itemRows) {
    const invId = Number(r.invoice_id);
    const list = itemsByInvoice.get(invId) || [];
    list.push({
      id: Number(r.id),
      invoice_id: invId,
      item_name: String(r.item_name),
      imei_sn: r.imei_sn ? String(r.imei_sn) : null,
      condition: String(r.condition || 'SECOND'),
      warranty: String(r.warranty || '7 Hari'),
      qty: Number(r.qty),
      price: Number(r.price),
    });
    itemsByInvoice.set(invId, list);
  }

  const initialInvoices: InvoiceRecord[] = invoiceRows.map((r) => {
    const id = Number(r.id);
    return {
      id,
      invoice_number: String(r.invoice_number),
      customer_name: String(r.customer_name),
      customer_phone: r.customer_phone ? String(r.customer_phone) : null,
      payment_method: String(r.payment_method || 'TRANSFER'),
      status: String(r.status || 'LUNAS'),
      total_amount: Number(r.total_amount),
      notes: r.notes ? String(r.notes) : null,
      invoice_date: formatDateISO(r.invoice_date),
      buyer_signature: r.buyer_signature ? String(r.buyer_signature) : null,
      seller_signature: r.seller_signature ? String(r.seller_signature) : null,
      items: itemsByInvoice.get(id) || [],
    };
  });

  const adminRow = adminRows[0];
  const initialProfile: AdminProfileData = {
    username: adminRow ? String(adminRow.username) : session.username,
    display_name: adminRow ? String(adminRow.display_name || 'Irsand') : 'Irsand',
    store_name: adminRow
      ? String(adminRow.store_name || 'IRSAND GADGET')
      : 'IRSAND GADGET',
    whatsapp_number: adminRow
      ? String(adminRow.whatsapp_number || '6281234567890')
      : '6281234567890',
    instagram_handle: adminRow
      ? String(adminRow.instagram_handle || '@irsand.gadget')
      : '@irsand.gadget',
  };

  return (
    <AdminDashboardClient
      initialTransactions={initialTransactions}
      initialInvoices={initialInvoices}
      initialProfile={initialProfile}
      initialLanding={initialLanding}
      defaultLanding={DEFAULT_LANDING_CONTENT}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f5f8fd] text-sm font-semibold text-blue-600">
          Memuat Dashboard Admin...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}