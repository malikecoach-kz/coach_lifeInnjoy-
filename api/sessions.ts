import type {IncomingMessage, ServerResponse} from 'node:http';
import {KLAB_INITIAL_SESSIONS} from '../src/data/klabCatalog.ts';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({error: 'Method Not Allowed'}));
    return;
  }

  res.statusCode = 200;
  res.end(JSON.stringify({sessions: KLAB_INITIAL_SESSIONS}));
}
