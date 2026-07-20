import { kv } from '@vercel/kv';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { id } = req.query;

  // PATCH /api/listings/:id
  if (req.method === 'PATCH') {
    const existing = await kv.get('listing:' + id);
    if (!existing) return res.status(404).json({ error: 'Not found' });
    const updated = { ...existing, ...req.body, id, updatedAt: new Date().toISOString() };
    await kv.set('listing:' + id, updated);
    return res.json(updated);
  }

  // DELETE /api/listings/:id
  if (req.method === 'DELETE') {
    await kv.del('listing:' + id);
    await kv.srem('listing:ids', id);
    return res.status(204).end();
  }

  res.status(405).end();
}
