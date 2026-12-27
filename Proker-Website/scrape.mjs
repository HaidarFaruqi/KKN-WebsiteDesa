import scrape from 'website-scraper';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('./site');

// Clean previous output so retries are deterministic
if (fs.existsSync(OUT_DIR)) {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
}

const TARGET_HOST = 'lengkongkulon.desa.id';
const ALLOWED_ASSET_HOSTS = new Set([
  TARGET_HOST,
  'majalengka.easydes.id',
  'easydes.id',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdnjs.cloudflare.com',
  'cdn.jsdelivr.net',
  'unpkg.com',
  'code.jquery.com',
]);

// Exclude PII/private or form-submission paths
const BLOCKED_PATH_PREFIXES = ['/bansos', '/form_ptt', '/aspirasi', '/login', '/admin', '/auth'];

const STATIC_EXT = /\.(css|js|mjs|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|eot|otf|json|map)(\?|$)/i;

const SEED_URLS = [
  'https://lengkongkulon.desa.id/',
  'https://lengkongkulon.desa.id/page/sejarah',
  'https://lengkongkulon.desa.id/page/visi--misi',
  'https://lengkongkulon.desa.id/page/kondisi-geografis',
  'https://lengkongkulon.desa.id/page/struktur-organisasi',
  'https://lengkongkulon.desa.id/pemerintahan/desa',
  'https://lengkongkulon.desa.id/pemerintahan/pkk',
  'https://lengkongkulon.desa.id/pemerintahan/rw',
  'https://lengkongkulon.desa.id/statistik/8',
  'https://lengkongkulon.desa.id/page/layanan-manual',
  'https://lengkongkulon.desa.id/page/panduan-layanan-online-cepat',
  'https://lengkongkulon.desa.id/rekap_layanan',
  'https://lengkongkulon.desa.id/lapak',
  'https://lengkongkulon.desa.id/peta',
  'https://lengkongkulon.desa.id/album',
  'https://lengkongkulon.desa.id/berita',
];

const options = {
  urls: SEED_URLS,
  directory: OUT_DIR,
  recursive: true,
  maxRecursiveDepth: 1, // Keep polite & bounded: seed pages + their direct article/asset links
  requestConcurrency: 4,
  ignoreErrors: true,
  prettifyUrls: true,
  filenameGenerator: 'bySiteStructure',
  plugins: [
    {
      apply(registerAction) {
        registerAction('onResourceError', async ({ resource, error }) => {
          console.error('[RESOURCE ERROR]', resource?.url, '->', error?.message || error);
        });
      },
    },
  ],
  request: {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
    },
  },
  urlFilter: (rawUrl) => {
    try {
      const u = new URL(rawUrl);
      if (!['http:', 'https:'].includes(u.protocol)) return false;
      const host = u.hostname.toLowerCase();
      const pathname = u.pathname.toLowerCase();

      if (host === TARGET_HOST) {
        if (BLOCKED_PATH_PREFIXES.some((p) => pathname.startsWith(p))) return false;
        return true;
      }
      // For external hosts, only download static frontend assets (CSS/JS/images/fonts)
      if (ALLOWED_ASSET_HOSTS.has(host)) {
        return STATIC_EXT.test(pathname) || host === 'fonts.googleapis.com' || host === 'fonts.gstatic.com';
      }
      return false;
    } catch {
      return false;
    }
  },
};

console.log('Starting polite frontend mirror of https://lengkongkulon.desa.id/ ...');
const result = await scrape(options);
const savedCount = result.filter((r) => r.saved).length;
console.log(`Seed entries: ${result.length}, saved: ${savedCount}`);
for (const r of result) {
  console.log(` - [${r.saved ? 'OK' : 'FAIL'}] ${r.url} -> ${r.filename || '(none)'}`);
}
