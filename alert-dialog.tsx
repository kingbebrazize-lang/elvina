import { kv } from '@vercel/kv';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    const raw = (await kv.lrange('donation:history', 0, 49)) || [];
    const history = raw.map(item => typeof item === 'string' ? JSON.parse(item) : item);
    return res.json(history);
  }

  res.status(405).end();
}
