import { NextResponse } from 'next/server';
import { checkCloudHealth } from '@/lib/cloud-sync';

export const dynamic = 'force-dynamic';

export async function GET() {
  const health = await checkCloudHealth();
  return NextResponse.json(
    {
      ok: !health.error,
      storage: health.connected ? 'turso' : 'sqlite-local',
      mediaStorage: health.connected ? 'turso-site-media' : 'sqlite-site-media',
      ...health,
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}
