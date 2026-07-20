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
    const campaign = (await kv.get('donation:campaign')) || {
      title: 'Общий фонд',
      currentAmount: 0,
      targetAmount: 10000,
      progressPercent: 0,
      currency: 'USD',
    };
    return res.json(campaign);
  }

  res.status(405).end();
}
