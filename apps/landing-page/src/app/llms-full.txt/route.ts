import { buildLlmsFullTxt } from '@/lib/llms';
import { getVelaSizes } from '@/lib/vela-release';

/** Plain-text Markdown for LLMs and coding agents (https://llmstxt.org). Rebuilt hourly so live Vela sizes stay current. */
export const revalidate = 3600;

export async function GET(): Promise<Response> {
  return new Response(buildLlmsFullTxt(await getVelaSizes()), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
