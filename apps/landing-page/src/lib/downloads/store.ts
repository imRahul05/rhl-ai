import {
  type DownloadProductConfig,
  listDownloadProducts,
  sanitizeSourceLabel,
} from '@/lib/downloads/registry';

export interface WebsiteClickStats {
  total: number;
  today: number;
  bySource: Record<string, number>;
}

export interface GitHubReleaseItem {
  tag: string;
  publishedAt: string;
  downloads: number;
}

export interface GitHubDownloadStats {
  totalDownloads: number;
  latestTag: string | null;
  latestDownloads: number;
  releases: GitHubReleaseItem[];
  error: string | null;
}

export interface ProductStatsSummary {
  slug: string;
  name: string;
  repo: string;
  assetName: string;
  productPath: string;
  trackedPath: string;
  websiteClicks: WebsiteClickStats;
  githubReleases: GitHubDownloadStats;
}

export interface LocalDropDailyPoint {
  date: string;
  sessions: number;
  transfers: number;
  calls: number;
  keys: number;
  peak: number;
}

export interface LocalDropUsageStats {
  appUrl: string;
  healthStatus: 'online' | 'unreachable';
  liveDevices: number;
  liveSockets: number;
  totals: {
    sessions: number;
    transfers: number;
    calls: number;
    keys: number;
    peak: number;
  };
  today: LocalDropDailyPoint;
  last7Days: LocalDropDailyPoint[];
  byOs: Record<string, number>;
}

export interface GroundlyDailyPoint {
  date: string;
  users: number;
  chats: number;
  uploads: number;
}

export interface GroundlyUsageStats {
  appUrl: string;
  activeLast15m: number;
  totals: {
    users: number;
    chats: number;
    uploads: number;
  };
  today: GroundlyDailyPoint;
  last7Days: GroundlyDailyPoint[];
  byModel: Record<string, number>;
}

export interface AllStatsPayload {
  generatedAt: string;
  todayKey: string;
  persistence: 'redis' | 'memory';
  authProtected: boolean;
  totals: {
    websiteClicks: number;
    websiteClicksToday: number;
    githubDownloads: number;
  };
  products: ProductStatsSummary[];
  localdrop: LocalDropUsageStats;
  groundly: GroundlyUsageStats;
}

interface RedisConfig {
  url: string;
  token: string;
}

interface RedisCommandResult {
  result: string | number | string[] | null;
}

interface GitHubAssetPayload {
  name: string;
  download_count: number;
}

interface GitHubReleasePayload {
  tag_name: string;
  published_at: string;
  assets: GitHubAssetPayload[];
}

interface MemoryProductBucket {
  total: number;
  byDay: Record<string, number>;
  bySource: Record<string, number>;
}

const memoryStore = new Map<string, MemoryProductBucket>();

function getRedisConfig(): RedisConfig | null {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ''), token };
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isStatsAuthorized(providedKey: string | null): boolean {
  const secret = process.env.STATS_SECRET?.trim();
  if (!secret) {
    return process.env.NODE_ENV !== 'production';
  }
  return Boolean(providedKey && providedKey.trim() === secret);
}

export function inferClickSource(refParam: string | null, refererHeader: string | null): string {
  if (refParam && refParam.trim().length > 0) {
    return sanitizeSourceLabel(refParam);
  }
  if (refererHeader) {
    try {
      const host = new URL(refererHeader).hostname.toLowerCase();
      if (host.includes('twitter.com') || host.includes('x.com') || host === 't.co') return 'x';
      if (host.includes('linkedin.com') || host === 'lnkd.in') return 'linkedin';
      if (host.includes('github.com')) return 'github';
      if (host.includes('rhl-cli.vercel.app') || host.includes('localhost')) return 'website';
      return sanitizeSourceLabel(host.replace(/^www\./, '').split('.')[0] ?? 'referral');
    } catch {
      return 'direct';
    }
  }
  return 'direct';
}

async function runRedisPipeline(
  config: RedisConfig,
  commands: (string | number)[][],
): Promise<RedisCommandResult[] | null> {
  try {
    const response = await fetch(`${config.url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commands),
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const data = (await response.json()) as RedisCommandResult[];
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

function toSafeNumber(value: string | number | string[] | null | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function parseRedisHash(value: string | number | string[] | null | undefined): Record<string, number> {
  const result: Record<string, number> = {};
  if (!Array.isArray(value)) return result;
  for (let i = 0; i + 1 < value.length; i += 2) {
    const key = value[i];
    const count = Number.parseInt(value[i + 1] ?? '0', 10);
    if (key && Number.isFinite(count)) {
      result[key] = count;
    }
  }
  return result;
}

export async function recordDownloadClick(slug: string, source: string): Promise<void> {
  const cleanSource = sanitizeSourceLabel(source);
  const today = getTodayDateKey();
  const redis = getRedisConfig();

  if (redis) {
    await runRedisPipeline(redis, [
      ['INCR', `rhl:dl:${slug}:total`],
      ['INCR', `rhl:dl:${slug}:day:${today}`],
      ['HINCRBY', `rhl:dl:${slug}:sources`, cleanSource, 1],
    ]);
    return;
  }

  const existing = memoryStore.get(slug) ?? { total: 0, byDay: {}, bySource: {} };
  existing.total += 1;
  existing.byDay[today] = (existing.byDay[today] ?? 0) + 1;
  existing.bySource[cleanSource] = (existing.bySource[cleanSource] ?? 0) + 1;
  memoryStore.set(slug, existing);
}

async function readWebsiteClicks(slug: string, today: string): Promise<WebsiteClickStats> {
  const redis = getRedisConfig();
  if (redis) {
    const results = await runRedisPipeline(redis, [
      ['GET', `rhl:dl:${slug}:total`],
      ['GET', `rhl:dl:${slug}:day:${today}`],
      ['HGETALL', `rhl:dl:${slug}:sources`],
    ]);
    if (results && results.length === 3) {
      return {
        total: toSafeNumber(results[0]?.result),
        today: toSafeNumber(results[1]?.result),
        bySource: parseRedisHash(results[2]?.result),
      };
    }
  }

  const bucket = memoryStore.get(slug);
  if (!bucket) {
    return { total: 0, today: 0, bySource: {} };
  }
  return {
    total: bucket.total,
    today: bucket.byDay[today] ?? 0,
    bySource: { ...bucket.bySource },
  };
}

async function fetchGitHubDownloads(product: DownloadProductConfig): Promise<GitHubDownloadStats> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'rhl-cli-stats',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const response = await fetch(`https://api.github.com/repos/${product.repo}/releases?per_page=20`, {
      headers,
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      return {
        totalDownloads: 0,
        latestTag: null,
        latestDownloads: 0,
        releases: [],
        error: `GitHub API returned ${response.status}`,
      };
    }

    const payload = (await response.json()) as GitHubReleasePayload[];
    const releases: GitHubReleaseItem[] = payload.map((release) => {
      const matched = release.assets.find((asset) => asset.name === product.assetName);
      return {
        tag: release.tag_name,
        publishedAt: release.published_at,
        downloads: matched?.download_count ?? 0,
      };
    });

    const totalDownloads = releases.reduce((sum, item) => sum + item.downloads, 0);
    const latest = releases[0] ?? null;

    return {
      totalDownloads,
      latestTag: latest?.tag ?? null,
      latestDownloads: latest?.downloads ?? 0,
      releases,
      error: null,
    };
  } catch {
    return {
      totalDownloads: 0,
      latestTag: null,
      latestDownloads: 0,
      releases: [],
      error: 'Unable to reach GitHub API',
    };
  }
}

interface LocalDropHealthPayload {
  status?: string;
  clients?: number;
  devices?: number;
}

const DEFAULT_LOCALDROP_URL = 'https://localdrop.up.railway.app';
const DEFAULT_GROUNDLY_URL = 'https://verilens-neon.vercel.app';
const GROUNDLY_ACTIVE_WINDOW_MS = 15 * 60 * 1000;

function getRecentDateKeys(days: number): string[] {
  const keys: string[] = [];
  const now = new Date();
  for (let i = 0; i < days; i += 1) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    keys.push(d.toISOString().slice(0, 10));
  }
  return keys;
}

async function fetchLocalDropHealth(
  appUrl: string,
): Promise<{ online: boolean; devices: number; clients: number }> {
  try {
    const response = await fetch(`${appUrl}/healthz`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return { online: false, devices: 0, clients: 0 };
    const data = (await response.json()) as LocalDropHealthPayload;
    const clients = typeof data.clients === 'number' ? data.clients : 0;
    const devices = typeof data.devices === 'number' ? data.devices : clients;
    return { online: data.status === 'ok', devices, clients };
  } catch {
    return { online: false, devices: 0, clients: 0 };
  }
}

async function readLocalDropUsageStats(
  today: string,
): Promise<LocalDropUsageStats> {
  const appUrl = (
    process.env.LOCALDROP_APP_URL?.trim() || DEFAULT_LOCALDROP_URL
  ).replace(/\/$/, '');
  const recentDays = getRecentDateKeys(7);
  const redis = getRedisConfig();

  const [health, redisResults] = await Promise.all([
    fetchLocalDropHealth(appUrl),
    redis
      ? runRedisPipeline(redis, [
          ['GET', 'rhl:localdrop:total:sessions'],
          ['GET', 'rhl:localdrop:total:transfers'],
          ['GET', 'rhl:localdrop:total:calls'],
          ['GET', 'rhl:localdrop:total:keys'],
          ['GET', 'rhl:localdrop:peak'],
          ['GET', 'rhl:localdrop:live'],
          ['HGETALL', 'rhl:localdrop:os'],
          ...recentDays.flatMap((day) => [
            ['GET', `rhl:localdrop:day:${day}:sessions`],
            ['GET', `rhl:localdrop:day:${day}:transfers`],
            ['GET', `rhl:localdrop:day:${day}:calls`],
            ['GET', `rhl:localdrop:day:${day}:keys`],
            ['GET', `rhl:localdrop:day:${day}:peak`],
          ]),
        ])
      : Promise.resolve(null),
  ]);

  const emptyDay = (date: string): LocalDropDailyPoint => ({
    date,
    sessions: 0,
    transfers: 0,
    calls: 0,
    keys: 0,
    peak: 0,
  });

  if (!redisResults || redisResults.length < 7) {
    const todayPoint = emptyDay(today);
    return {
      appUrl,
      healthStatus: health.online ? 'online' : 'unreachable',
      liveDevices: health.devices,
      liveSockets: health.clients,
      totals: {
        sessions: 0,
        transfers: 0,
        calls: 0,
        keys: 0,
        peak: health.devices,
      },
      today: todayPoint,
      last7Days: recentDays.map(emptyDay),
      byOs: {},
    };
  }

  const totalSessions = toSafeNumber(redisResults[0]?.result);
  const totalTransfers = toSafeNumber(redisResults[1]?.result);
  const totalCalls = toSafeNumber(redisResults[2]?.result);
  const totalKeys = toSafeNumber(redisResults[3]?.result);
  const storedPeak = toSafeNumber(redisResults[4]?.result);
  const redisLive = toSafeNumber(redisResults[5]?.result);
  const byOs = parseRedisHash(redisResults[6]?.result);

  const last7Days: LocalDropDailyPoint[] = recentDays.map((day, idx) => {
    const base = 7 + idx * 5;
    return {
      date: day,
      sessions: toSafeNumber(redisResults[base]?.result),
      transfers: toSafeNumber(redisResults[base + 1]?.result),
      calls: toSafeNumber(redisResults[base + 2]?.result),
      keys: toSafeNumber(redisResults[base + 3]?.result),
      peak: toSafeNumber(redisResults[base + 4]?.result),
    };
  });

  const liveDevices = health.online ? health.devices : redisLive;
  const todayPoint = last7Days[0] ?? emptyDay(today);

  return {
    appUrl,
    healthStatus: health.online ? 'online' : 'unreachable',
    liveDevices,
    liveSockets: health.online ? health.clients : redisLive,
    totals: {
      sessions: totalSessions,
      transfers: totalTransfers,
      calls: totalCalls,
      keys: totalKeys,
      peak: Math.max(storedPeak, liveDevices),
    },
    today: {
      ...todayPoint,
      peak: Math.max(todayPoint.peak, liveDevices),
    },
    last7Days,
    byOs,
  };
}

async function readGroundlyUsageStats(
  today: string,
): Promise<GroundlyUsageStats> {
  const appUrl = (
    process.env.GROUNDLY_APP_URL?.trim() || DEFAULT_GROUNDLY_URL
  ).replace(/\/$/, '');
  const recentDays = getRecentDateKeys(7);
  const redis = getRedisConfig();
  const activeCutoff = Date.now() - GROUNDLY_ACTIVE_WINDOW_MS;

  const emptyDay = (date: string): GroundlyDailyPoint => ({
    date,
    users: 0,
    chats: 0,
    uploads: 0,
  });

  if (!redis) {
    return {
      appUrl,
      activeLast15m: 0,
      totals: { users: 0, chats: 0, uploads: 0 },
      today: emptyDay(today),
      last7Days: recentDays.map(emptyDay),
      byModel: {},
    };
  }

  const results = await runRedisPipeline(redis, [
    ['ZCOUNT', 'rhl:groundly:active', activeCutoff, '+inf'],
    ['PFCOUNT', 'rhl:groundly:users:total'],
    ['GET', 'rhl:groundly:total:chats'],
    ['GET', 'rhl:groundly:total:uploads'],
    ['HGETALL', 'rhl:groundly:models'],
    ...recentDays.flatMap((day) => [
      ['PFCOUNT', `rhl:groundly:day:${day}:users`],
      ['GET', `rhl:groundly:day:${day}:chats`],
      ['GET', `rhl:groundly:day:${day}:uploads`],
    ]),
  ]);

  if (!results || results.length < 5) {
    return {
      appUrl,
      activeLast15m: 0,
      totals: { users: 0, chats: 0, uploads: 0 },
      today: emptyDay(today),
      last7Days: recentDays.map(emptyDay),
      byModel: {},
    };
  }

  const activeLast15m = toSafeNumber(results[0]?.result);
  const totalUsers = toSafeNumber(results[1]?.result);
  const totalChats = toSafeNumber(results[2]?.result);
  const totalUploads = toSafeNumber(results[3]?.result);
  const byModel = parseRedisHash(results[4]?.result);

  const last7Days: GroundlyDailyPoint[] = recentDays.map((day, idx) => {
    const base = 5 + idx * 3;
    return {
      date: day,
      users: toSafeNumber(results[base]?.result),
      chats: toSafeNumber(results[base + 1]?.result),
      uploads: toSafeNumber(results[base + 2]?.result),
    };
  });

  return {
    appUrl,
    activeLast15m,
    totals: {
      users: totalUsers,
      chats: totalChats,
      uploads: totalUploads,
    },
    today: last7Days[0] ?? emptyDay(today),
    last7Days,
    byModel,
  };
}

export async function getAllProductStats(): Promise<AllStatsPayload> {
  const today = getTodayDateKey();
  const products = listDownloadProducts();

  const [summaries, localdrop, groundly] = await Promise.all([
    Promise.all(
      products.map(async (product): Promise<ProductStatsSummary> => {
        const [websiteClicks, githubReleases] = await Promise.all([
          readWebsiteClicks(product.slug, today),
          fetchGitHubDownloads(product),
        ]);

        return {
          slug: product.slug,
          name: product.name,
          repo: product.repo,
          assetName: product.assetName,
          productPath: product.productPath,
          trackedPath: `/api/download/${product.slug}`,
          websiteClicks,
          githubReleases,
        };
      }),
    ),
    readLocalDropUsageStats(today),
    readGroundlyUsageStats(today),
  ]);

  const totals = summaries.reduce(
    (acc, item) => ({
      websiteClicks: acc.websiteClicks + item.websiteClicks.total,
      websiteClicksToday: acc.websiteClicksToday + item.websiteClicks.today,
      githubDownloads: acc.githubDownloads + item.githubReleases.totalDownloads,
    }),
    { websiteClicks: 0, websiteClicksToday: 0, githubDownloads: 0 },
  );

  return {
    generatedAt: new Date().toISOString(),
    todayKey: today,
    persistence: getRedisConfig() ? 'redis' : 'memory',
    authProtected: Boolean(process.env.STATS_SECRET?.trim()),
    totals,
    products: summaries,
    localdrop,
    groundly,
  };
}
