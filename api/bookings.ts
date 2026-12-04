import crypto from 'node:crypto';
import type {IncomingMessage, ServerResponse} from 'node:http';
import {KLAB_INITIAL_SESSIONS, type SessionId} from '../src/data/klabCatalog.ts';
import {
  applyBookingToSessions,
  createBookingRecord,
  hasValidationErrors,
  validateBookingInput,
} from '../src/utils/booking.ts';
import {sendBookingToTelegram} from '../src/utils/telegramServer.ts';

type ReqWithBody = IncomingMessage & {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
};

const MAX_BODY_BYTES = 100 * 1024;

async function readJsonBody(req: ReqWithBody): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }

  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      throw new Error('Payload too large');
    }
    chunks.push(buf);
  }
  if (chunks.length === 0) {
    return {};
  }
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export default async function handler(req: ReqWithBody, res: ServerResponse): Promise<void> {
  const url = new URL(req.url || '/api/bookings', 'http://localhost');

  if (req.method === 'GET') {
    // Client merges localStorage bookings cleanly for stateless Vercel deployments
    sendJson(res, 200, {bookings: []});
    return;
  }

  if (req.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 413, {error: 'Слишком большой размер запроса.'});
      return;
    }

    const input = {
      name: typeof body.name === 'string' ? body.name : '',
      contact: typeof body.contact === 'string' ? body.contact : '',
      sessionId: typeof body.sessionId === 'string' ? body.sessionId : '',
      attendanceMode:
        body.attendanceMode === 'gift' ? ('gift' as const) : ('in-person' as const),
      note: typeof body.note === 'string' ? body.note : '',
    };

    const errors = validateBookingInput(input, KLAB_INITIAL_SESSIONS);
    if (hasValidationErrors(errors)) {
      sendJson(res, 400, {
        error: 'Проверьте корректность полей заявки.',
        errors,
      });
      return;
    }

    const chosenSession = KLAB_INITIAL_SESSIONS.find((s) => s.id === input.sessionId);
    if (!chosenSession) {
      sendJson(res, 404, {error: 'Встреча не найдена.'});
      return;
    }

    const bookingId = crypto.randomUUID();
    const sequenceNumber = Math.floor(10 + Math.random() * 890);
    const record = createBookingRecord(input, sequenceNumber, chosenSession, bookingId);

    const tgResult = await sendBookingToTelegram(record, chosenSession);
    const updatedSessions = applyBookingToSessions(
      KLAB_INITIAL_SESSIONS,
      chosenSession.id as SessionId,
    );

    sendJson(res, 201, {
      booking: record,
      sessions: updatedSessions,
      telegramDelivered: tgResult.delivered,
    });
    return;
  }

  if (req.method === 'DELETE') {
    const queryId = url.searchParams.get('id');
    const pathMatch = url.pathname.match(/\/api\/bookings\/([^/?#]+)/);
    const bookingId = queryId || (pathMatch ? decodeURIComponent(pathMatch[1]) : '');

    if (!bookingId) {
      sendJson(res, 400, {error: 'Не указан идентификатор записи.'});
      return;
    }

    sendJson(res, 200, {
      cancelledId: bookingId,
      ok: true,
    });
    return;
  }

  sendJson(res, 405, {error: 'Method Not Allowed'});
}
