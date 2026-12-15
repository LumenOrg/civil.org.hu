import type { NextApiRequest, NextApiResponse } from 'next';
import { organizationWorkCounts, resetOrganizationWorkCounts } from '../../src/testing/isrProbe';

export default function handler(req: NextApiRequest, res: NextApiResponse): void {
  const token = process.env.ISR_PROBE_TOKEN;
  if (!token || req.headers.authorization !== `Bearer ${token}`) {
    res.status(404).end();
    return;
  }
  const organizationId = typeof req.query.organizationId === 'string' ? req.query.organizationId : '';
  if (!organizationId) {
    res.status(400).end();
    return;
  }
  if (req.method === 'POST') resetOrganizationWorkCounts(organizationId);
  else if (req.method !== 'GET') {
    res.status(405).end();
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(organizationWorkCounts(organizationId));
}
