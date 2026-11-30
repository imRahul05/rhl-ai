import { NextRequest, NextResponse } from 'next/server';
import { getDownloadProduct } from '@/lib/downloads/registry';
import { inferClickSource, recordDownloadClick } from '@/lib/downloads/store';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const { slug } = await context.params;
  const product = getDownloadProduct(slug);

  if (!product) {
    return NextResponse.json(
      { error: `Unknown product slug "${slug}".` },
      { status: 404, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const refParam = request.nextUrl.searchParams.get('ref');
  const refererHeader = request.headers.get('referer');
  const source = inferClickSource(refParam, refererHeader);

  try {
    await recordDownloadClick(product.slug, source);
  } catch {
    // Never block the user's download if the counter backend is unreachable.
  }

  const response = NextResponse.redirect(product.downloadUrl, 302);
  response.headers.set('Cache-Control', 'no-store, max-age=0');
  return response;
}
