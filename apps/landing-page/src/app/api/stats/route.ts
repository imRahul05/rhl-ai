import { NextRequest, NextResponse } from 'next/server';
import { getAllProductStats, isStatsAuthorized } from '@/lib/downloads/store';

export const dynamic = 'force-dynamic';

function extractAuthKey(request: NextRequest): string | null {
  const queryKey = request.nextUrl.searchParams.get('key');
  if (queryKey) return queryKey;

  const authHeader = request.headers.get('authorization');
  if (authHeader?.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const key = extractAuthKey(request);

  if (!isStatsAuthorized(key)) {
    return NextResponse.json(
      { error: 'Unauthorized. Pass ?key=<STATS_SECRET> or Authorization: Bearer <STATS_SECRET>.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const stats = await getAllProductStats();
  return NextResponse.json(stats, {
    status: 200,
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}
