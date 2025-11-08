import axios from 'axios';
import { Request, Response } from 'express';

export async function chatWithData(req: Request, res: Response) {
  const { query } = req.body || {};
  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Body must include { query: string }' });
  }

  const base = process.env.VANNA_API_BASE_URL;
  if (!base) return res.status(500).json({ error: 'VANNA_API_BASE_URL is not configured' });

  try {
    const r = await axios.post(
      `${base.replace(/\/$/, '')}/ask`,
      { question: query, limit: 500 },
      {
        timeout: 60_000,
        headers: process.env.VANNA_API_KEY ? { Authorization: `Bearer ${process.env.VANNA_API_KEY}` } : undefined,
      }
    );
    res.json(r.data);
  } catch (err: any) {
    const msg = err?.response?.data || err?.message || 'Vanna service error';
    res.status(502).json({ error: msg });
  }
}