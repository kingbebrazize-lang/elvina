import { kv } from '@vercel/kv';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  // GET /api/listings
  if (req.method === 'GET') {
    const ids = (await kv.smembers('listing:ids')) || [];
    if (!ids.length) return res.json([]);
    const items = (await Promise.all(ids.map(id => kv.get('listing:' + id)))).filter(Boolean);
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json(items);
  }

  // POST /api/listings
  if (req.method === 'POST') {
    const body = req.body || {};
    const id = 'lst_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    const listing = { id, ...body, createdAt: new Date().toISOString() };
    await kv.set('listing:' + id, listing);
    await kv.sadd('listing:ids', id);
    return res.status(201).json(listing);
  }

  res.status(405).end();
}
