import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sql } from '../../lib/db';
import { COOKIE_NAME, verifySessionToken } from '../../lib/auth';
import AdminDashboardClient, {
  TransactionItem,
} from './AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    redirect('/login');
  }

  const rows = await sql`
    SELECT id, type, category, title, imei, amount, payment_method, notes, transaction_date
    FROM transactions
    ORDER BY transaction_date DESC, id DESC
  `;

  const initialTransactions: TransactionItem[] = rows.map((r) => ({
    id: Number(r.id),
    type: r.type as 'IN' | 'OUT',
    category: String(r.category),
    title: String(r.title),
    imei: r.imei ? String(r.imei) : null,
    amount: Number(r.amount),
    payment_method: String(r.payment_method || 'TRANSFER'),
    notes: r.notes ? String(r.notes) : null,
    transaction_date: String(r.transaction_date).slice(0, 10),
  }));

  return (
    <AdminDashboardClient
      initialTransactions={initialTransactions}
      adminName={session.username}
    />
  );
}