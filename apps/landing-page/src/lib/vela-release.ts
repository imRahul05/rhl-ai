/**
 * Live Vela release facts (version + download/installed sizes) for server components.
 *
 * Order of trust: `vela-meta.json` release asset (v1.9.0+) -> GitHub REST latest release
 * (DMG size only) -> static constants. Never throws; cached for an hour via Next fetch.
 */

const REPO = 'imRahul05/vela';
const META_URL = `https://github.com/${REPO}/releases/latest/download/vela-meta.json`;
const API_URL = `https://api.github.com/repos/${REPO}/releases/latest`;
const DMG_ASSET = 'Vela.dmg';
const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 4000;

/** Last known-good values (v1.10.0), used when both network sources fail. */
export const VELA_FALLBACK = {
  version: '1.10.0',
  dmgBytes: 1_696_181,
  installedBytes: 4_584_780,
} as const;

export interface VelaRelease {
  version: string;
  dmgBytes: number;
  installedBytes: number;
  source: 'meta' | 'github-api' | 'fallback';
}

/** Display strings, safe to pass to client components. */
export interface VelaSizes {
  version: string;
  dmg: string;
  installed: string;
}

/** Decimal MB with one decimal, like Finder and browsers: 1673169 -> "1.7 MB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1_000_000) return `${Math.max(1, Math.round(bytes / 1000))} KB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

export function toVelaSizes(release: VelaRelease): VelaSizes {
  return {
    version: release.version,
    dmg: formatBytes(release.dmgBytes),
    installed: formatBytes(release.installedBytes),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function cleanVersion(raw: string): string | null {
  const v = raw.trim().replace(/^v/i, '');
  return /^\d+\.\d+\.\d+([-+][\w.]+)?$/.test(v) ? v : null;
}

function parseMeta(data: unknown): VelaRelease | null {
  if (!isRecord(data)) return null;
  const { version, dmgBytes, installedBytes } = data;
  if (typeof version !== 'string' || !isPositiveNumber(dmgBytes) || !isPositiveNumber(installedBytes)) {
    return null;
  }
  const clean = cleanVersion(version);
  return clean ? { version: clean, dmgBytes, installedBytes, source: 'meta' } : null;
}

function parseGithubRelease(data: unknown): VelaRelease | null {
  if (!isRecord(data) || typeof data.tag_name !== 'string' || !Array.isArray(data.assets)) {
    return null;
  }
  const version = cleanVersion(data.tag_name);
  const dmg = data.assets.find(
    (asset): asset is Record<string, unknown> => isRecord(asset) && asset.name === DMG_ASSET,
  );
  if (!version || !dmg || !isPositiveNumber(dmg.size)) return null;
  return {
    version,
    dmgBytes: dmg.size,
    installedBytes: VELA_FALLBACK.installedBytes,
    source: 'github-api',
  };
}

async function fetchJson(url: string): Promise<unknown> {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  }
}

export async function getVelaRelease(): Promise<VelaRelease> {
  const meta = parseMeta(await fetchJson(META_URL));
  if (meta) return meta;
  const api = parseGithubRelease(await fetchJson(API_URL));
  if (api) return api;
  return { ...VELA_FALLBACK, source: 'fallback' };
}

export async function getVelaSizes(): Promise<VelaSizes> {
  return toVelaSizes(await getVelaRelease());
}
