import type { NextApiRequest, NextApiResponse } from 'next';
import { pageWorkCounts, resetPageWorkCounts } from '../../src/testing/isrProbe';
import { updateScenario, type Scenario } from './isr-scenario';

export default function handler(req: NextApiRequest, res: NextApiResponse): void {
  const token = process.env.ISR_PROBE_TOKEN;
  if (!token || req.headers.authorization !== `Bearer ${token}`) {
    res.status(404).end();
    return;
  }
  const entityId = typeof req.query.entityId === 'string' ? req.query.entityId : '';
  if (!entityId) {
    res.status(400).end();
    return;
  }
  if (req.method === 'POST') resetPageWorkCounts(entityId);
  else if (req.method === 'PUT') {
    const body: unknown = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) { res.status(400).end(); return; }
    const revision = 'revision' in body ? body.revision : undefined;
    const available = 'available' in body ? body.available : undefined;
    const fail = 'fail' in body ? body.fail : undefined;
    const delayMs = 'delayMs' in body ? body.delayMs : undefined;
    if ((revision !== undefined && (typeof revision !== 'number' || !Number.isInteger(revision) || revision < 1))
      || (available !== undefined && typeof available !== 'boolean')
      || (fail !== undefined && typeof fail !== 'boolean')
      || (delayMs !== undefined && (typeof delayMs !== 'number' || !Number.isInteger(delayMs) || delayMs < 0 || delayMs > 5000))) {
      res.status(400).end(); return;
    }
    const change: Partial<Scenario> = {};
    if (typeof revision === 'number') change.revision = revision;
    if (typeof available === 'boolean') change.available = available;
    if (typeof fail === 'boolean') change.fail = fail;
    if (typeof delayMs === 'number') change.delayMs = delayMs;
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(updateScenario(entityId, change));
    return;
  } else if (req.method !== 'GET') {
    res.status(405).end();
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(pageWorkCounts(entityId));
}
