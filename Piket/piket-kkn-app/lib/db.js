// Hash sederhana: Upstash Redis kalau dikonfigurasi, selain itu file di .data/ (pengembangan).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const DIR = path.join(process.cwd(), '.data');

async function redis(...command) {
  const res = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Redis gagal (${res.status})`);
  return (await res.json()).result;
}

const file = (key) => path.join(DIR, `${key.replaceAll(':', '-')}.json`);

async function read(key) {
  try {
    return JSON.parse(await readFile(file(key), 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return {};
    throw err;
  }
}

// Perubahan file diantrekan supaya dua permintaan bersamaan tidak saling menimpa.
let queue = Promise.resolve();
function update(key, change) {
  const run = queue.then(async () => {
    const data = await read(key);
    change(data);
    await mkdir(DIR, { recursive: true });
    await writeFile(file(key), JSON.stringify(data, null, 2));
  });
  queue = run.catch(() => {});
  return run;
}

export async function hset(key, field, value) {
  if (URL_) return redis('HSET', key, field, JSON.stringify(value));
  return update(key, (data) => {
    data[field] = value;
  });
}

export async function hdel(key, ...fields) {
  if (!fields.length) return;
  if (URL_) return redis('HDEL', key, ...fields);
  return update(key, (data) => fields.forEach((f) => delete data[f]));
}

export async function hget(key, field) {
  if (URL_) {
    const raw = await redis('HGET', key, field);
    return raw ? JSON.parse(raw) : null;
  }
  return (await read(key))[field] ?? null;
}

export async function hvals(key) {
  if (URL_) return ((await redis('HVALS', key)) ?? []).map((raw) => JSON.parse(raw));
  return Object.values(await read(key));
}

export async function hkeys(key) {
  if (URL_) return (await redis('HKEYS', key)) ?? [];
  return Object.keys(await read(key));
}
