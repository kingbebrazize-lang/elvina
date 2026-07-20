import { kv } from '@vercel/kv';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  // PATCH /api/users/:id/role
  if (req.method === 'PATCH') {
    const { id } = req.query;
    const { role } = req.body || {};
    if (!role) return res.status(400).json({ error: 'role required' });

    const key = 'user:' + id;
    const user = await kv.get(key);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.role = role;
    await kv.set(key, user);
    return res.json({ ok: true, role });
  }

  res.status(405).end();
}
