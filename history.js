import { kv } from '@vercel/kv';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  // PATCH /api/users/:id/donation
  if (req.method === 'PATCH') {
    const { id } = req.query;
    const { donation } = req.body || {};
    if (donation === undefined) return res.status(400).json({ error: 'donation required' });

    const key = 'user:' + id;
    const user = await kv.get(key);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const prev = user.donation || 0;
    user.donation = Number(donation);
    await kv.set(key, user);

    // Record in donation history
    if (user.donation !== prev) {
      const histItem = {
        userId: Number(id),
        changedBy: user.name || ('User ' + id),
        previousAmount: prev,
        currentAmount: user.donation,
        changedAt: new Date().toISOString(),
      };
      await kv.lpush('donation:history', JSON.stringify(histItem));

      // Recalculate total from all users
      const allIds = (await kv.smembers('user:ids')) || [];
      const allUsers = (await Promise.all(allIds.map(uid => kv.get('user:' + uid)))).filter(Boolean);
      const total = allUsers.reduce((sum, u) => sum + (u.donation || 0), 0);
      const campaign = (await kv.get('donation:campaign')) || {
        title: 'Общий фонд',
        targetAmount: 10000,
        currency: 'USD',
      };
      campaign.currentAmount = total;
      campaign.progressPercent = campaign.targetAmount > 0
        ? Math.round((total / campaign.targetAmount) * 100)
        : 0;
      await kv.set('donation:campaign', campaign);
    }

    return res.json({ ok: true, donation: user.donation });
  }

  res.status(405).end();
}
