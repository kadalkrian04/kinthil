import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { sql } from '../../../../lib/db';
import { COOKIE_NAME, verifySessionToken } from '../../../../lib/auth';
import {
  DEFAULT_LANDING_CONTENT,
  ensureLandingTable,
  LandingContent,
} from '../../../../lib/landing';

export async function PATCH(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureLandingTable();
    const body = (await request.json()) as Partial<LandingContent>;

    const merged: LandingContent = {
      ...DEFAULT_LANDING_CONTENT,
      ...body,
      showcase: {
        iphone: {
          ...DEFAULT_LANDING_CONTENT.showcase.iphone,
          ...(body.showcase?.iphone || {}),
        },
        android: {
          ...DEFAULT_LANDING_CONTENT.showcase.android,
          ...(body.showcase?.android || {}),
        },
        tradein: {
          ...DEFAULT_LANDING_CONTENT.showcase.tradein,
          ...(body.showcase?.tradein || {}),
        },
      },
      services: [
        {
          ...DEFAULT_LANDING_CONTENT.services[0],
          ...(body.services?.[0] || {}),
        },
        {
          ...DEFAULT_LANDING_CONTENT.services[1],
          ...(body.services?.[1] || {}),
        },
        {
          ...DEFAULT_LANDING_CONTENT.services[2],
          ...(body.services?.[2] || {}),
        },
      ],
    };

    await sql`
      INSERT INTO landing_settings (id, content, updated_at)
      VALUES (1, ${JSON.stringify(merged)}::jsonb, CURRENT_TIMESTAMP)
      ON CONFLICT (id)
      DO UPDATE SET
        content = EXCLUDED.content,
        updated_at = CURRENT_TIMESTAMP
    `;

    return NextResponse.json({ ok: true, content: merged });
  } catch (err) {
    console.error('Error save landing settings:', err);
    return NextResponse.json(
      { error: 'Gagal menyimpan pengaturan landing page.' },
      { status: 500 }
    );
  }
}