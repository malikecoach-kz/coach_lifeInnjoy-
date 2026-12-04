import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {createServer as createViteServer} from 'vite';
import {
  KLAB_INITIAL_SESSIONS,
  type BookingRecord,
  type LabSession,
  type SessionId,
} from './src/data/klabCatalog.ts';
import {
  applyBookingToSessions,
  cancelBookingFromSessions,
  createBookingRecord,
  hasValidationErrors,
  validateBookingInput,
} from './src/utils/booking.ts';
import {sendBookingToTelegram} from './src/utils/telegramServer.ts';

interface StoreState {
  sessions: LabSession[];
  bookings: BookingRecord[];
  sequence: number;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'klab-store.json');

function loadInitialStore(): StoreState {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreState>;
      if (Array.isArray(parsed.sessions) && Array.isArray(parsed.bookings)) {
        // Merge catalog updates cleanly while preserving live bookedCount
        const bookedById = new Map(
          parsed.sessions.map((s) => [s.id, s.bookedCount]),
        );
        const mergedSessions = KLAB_INITIAL_SESSIONS.map((base) => {
          const savedBooked = bookedById.get(base.id);
          return {
            ...base,
            bookedCount:
              typeof savedBooked === 'number'
                ? Math.max(base.bookedCount, Math.min(base.capacity, savedBooked))
                : base.bookedCount,
          };
        });
        return {
          sessions: mergedSessions,
          bookings: parsed.bookings,
          sequence: typeof parsed.sequence === 'number' ? parsed.sequence : 1,
        };
      }
    }
  } catch {
    // Fall back to clean initial catalog
  }
  return {
    sessions: structuredClone(KLAB_INITIAL_SESSIONS),
    bookings: [],
    sequence: 1,
  };
}

function saveStore(state: StoreState): void {
  fs.mkdirSync(DATA_DIR, {recursive: true});
  fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), 'utf8');
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '100kb'}));

  let store = loadInitialStore();

  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  app.get('/api/sessions', (_req, res) => {
    res.json({sessions: store.sessions});
  });

  app.get('/api/bookings', (req, res) => {
    const idsParam = typeof req.query.ids === 'string' ? req.query.ids : '';
    const requestedIds = idsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (requestedIds.length === 0) {
      res.json({bookings: []});
      return;
    }

    const idSet = new Set(requestedIds);
    const matching = store.bookings.filter(
      (b) => idSet.has(b.id) && b.status === 'confirmed',
    );
    res.json({bookings: matching});
  });

  app.post('/api/bookings', async (req, res) => {
    const body = req.body ?? {};
    const input = {
      name: typeof body.name === 'string' ? body.name : '',
      contact: typeof body.contact === 'string' ? body.contact : '',
      sessionId: typeof body.sessionId === 'string' ? body.sessionId : '',
      attendanceMode: body.attendanceMode === 'gift' ? ('gift' as const) : ('in-person' as const),
      note: typeof body.note === 'string' ? body.note : '',
    };

    const errors = validateBookingInput(input, store.sessions);
    if (hasValidationErrors(errors)) {
      res.status(400).json({
        error: 'Проверьте корректность полей заявки.',
        errors,
      });
      return;
    }

    const chosenSession = store.sessions.find((s) => s.id === input.sessionId);
    if (!chosenSession) {
      res.status(404).json({error: 'Встреча не найдена.'});
      return;
    }

    const bookingId = crypto.randomUUID();
    const record = createBookingRecord(
      input,
      store.sequence,
      chosenSession,
      bookingId,
    );

    store = {
      sessions: applyBookingToSessions(store.sessions, chosenSession.id as SessionId),
      bookings: [record, ...store.bookings],
      sequence: store.sequence + 1,
    };
    saveStore(store);

    const tgResult = await sendBookingToTelegram(record, chosenSession);

    res.status(201).json({
      booking: record,
      sessions: store.sessions,
      telegramDelivered: tgResult.delivered,
    });
  });

  app.delete('/api/bookings/:id', (req, res) => {
    const {id} = req.params;
    const target = store.bookings.find((b) => b.id === id && b.status === 'confirmed');
    if (!target) {
      res.status(404).json({error: 'Запись не найдена или уже отменена.'});
      return;
    }

    store = {
      ...store,
      sessions: cancelBookingFromSessions(
        store.sessions,
        target.sessionId,
        KLAB_INITIAL_SESSIONS,
      ),
      bookings: store.bookings.map((b) =>
        b.id === id ? {...b, status: 'cancelled' as const} : b,
      ),
    };
    saveStore(store);

    res.json({
      cancelledId: id,
      sessions: store.sessions,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`KLab server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
