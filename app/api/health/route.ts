import { NextResponse } from 'next/server';
import { checkCloudHealth } from '@/lib/cloud-sync';
import { getMediaStorageStatus } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

export async function GET() {
  const health = await checkCloudHealth();
  const media = getMediaStorageStatus();
  return NextResponse.json(
    {
      ok: !health.error && !media.warning,
      storage: health.connected ? 'turso' : 'sqlite-local',
      ...health,
      media,
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}
