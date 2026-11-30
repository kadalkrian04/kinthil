import { Suspense } from 'react';
import { connection } from 'next/server';
import { DEFAULT_LANDING_CONTENT, getLandingContent } from '../lib/landing';
import LandingClient from './LandingClient';

async function DynamicLanding() {
  await connection();
  const content = await getLandingContent();
  return <LandingClient content={content} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<LandingClient content={DEFAULT_LANDING_CONTENT} />}>
      <DynamicLanding />
    </Suspense>
  );
}