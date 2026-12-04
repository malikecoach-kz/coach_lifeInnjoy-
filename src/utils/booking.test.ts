import assert from 'node:assert/strict';
import test from 'node:test';
import {KLAB_INITIAL_SESSIONS, type LabSession} from '../data/klabCatalog.ts';
import {
  applyBookingToSessions,
  buildIcsCalendarContent,
  buildTelegramBookingMessage,
  buildTelegramChatUrl,
  cancelBookingFromSessions,
  createBookingRecord,
  formatSeatsLabel,
  getNearestAvailableSession,
  getRemainingSeats,
  hasValidationErrors,
  isValidContact,
  mergeBookingsIntoSessions,
  validateBookingInput,
} from './booking.ts';

test('getRemainingSeats calculates remaining seats without dropping below zero', () => {
  const session: LabSession = {...KLAB_INITIAL_SESSIONS[0], capacity: 10, bookedCount: 4};
  assert.equal(getRemainingSeats(session), 6);

  const full: LabSession = {...KLAB_INITIAL_SESSIONS[0], capacity: 10, bookedCount: 12};
  assert.equal(getRemainingSeats(full), 0);
});

test('formatSeatsLabel renders Russian pluralization accurately', () => {
  assert.equal(formatSeatsLabel(0, 10), 'Мест нет (лист ожидания)');
  assert.equal(formatSeatsLabel(1, 10), 'Осталось 1 место из 10');
  assert.equal(formatSeatsLabel(3, 10), 'Осталось 3 места из 10');
  assert.equal(formatSeatsLabel(7, 10), 'Свободно 7 из 10 мест');
});

test('isValidContact validates Telegram handles, phones, and emails', () => {
  assert.equal(isValidContact('@madina_klab'), true);
  assert.equal(isValidContact('+7 701 555 44 33'), true);
  assert.equal(isValidContact('aliya@example.com'), true);
  assert.equal(isValidContact('abc'), false);
  assert.equal(isValidContact('@ab'), false);
});

test('validateBookingInput rejects missing fields and full sessions', () => {
  const fullSessions = KLAB_INITIAL_SESSIONS.map((s) =>
    s.id === 'theme-2' ? {...s, bookedCount: s.capacity} : s,
  );

  const emptyErrors = validateBookingInput(
    {name: '', contact: '12', sessionId: 'unknown'},
    fullSessions,
  );
  assert.equal(hasValidationErrors(emptyErrors), true);
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.contact);
  assert.ok(emptyErrors.sessionId);

  const fullError = validateBookingInput(
    {name: 'Алия', contact: '@aliya_atyrau', sessionId: 'theme-2'},
    fullSessions,
  );
  assert.match(fullError.sessionId ?? '', /заняты/i);

  const validErrors = validateBookingInput(
    {name: 'Алия', contact: '+7 701 234 56 78', sessionId: 'theme-1'},
    fullSessions,
  );
  assert.equal(hasValidationErrors(validErrors), false);
});

test('applyBookingToSessions and cancelBookingFromSessions update counts cleanly', () => {
  const afterBook = applyBookingToSessions(KLAB_INITIAL_SESSIONS, 'theme-2');
  const bookedSession = afterBook.find((s) => s.id === 'theme-2')!;
  assert.equal(bookedSession.bookedCount, 4);

  const afterCancel = cancelBookingFromSessions(afterBook, 'theme-2', KLAB_INITIAL_SESSIONS);
  const restoredSession = afterCancel.find((s) => s.id === 'theme-2')!;
  assert.equal(restoredSession.bookedCount, 3);

  // Never goes below initial baseline
  const floored = cancelBookingFromSessions(
    KLAB_INITIAL_SESSIONS,
    'theme-2',
    KLAB_INITIAL_SESSIONS,
  );
  assert.equal(floored.find((s) => s.id === 'theme-2')!.bookedCount, 3);
});

test('getNearestAvailableSession skips sold-out sessions', () => {
  const soldOutFirst = KLAB_INITIAL_SESSIONS.map((s, idx) =>
    idx === 0 ? {...s, bookedCount: s.capacity} : s,
  );
  const nearest = getNearestAvailableSession(soldOutFirst);
  assert.equal(nearest?.id, 'theme-2');
});

test('createBookingRecord and buildIcsCalendarContent build valid record and ICS invite', () => {
  const session = KLAB_INITIAL_SESSIONS[1];
  const record = createBookingRecord(
    {
      name: '  Алия  ',
      contact: ' @aliya_kz ',
      sessionId: session.id,
      attendanceMode: 'in-person',
      note: 'Буду рада прийти на утренний разбор',
    },
    7,
    session,
    'bk-1',
    '2026-04-01T10:00:00.000Z',
  );

  assert.equal(record.code, 'KLAB-II-007');
  assert.equal(record.name, 'Алия');
  assert.equal(record.contact, '@aliya_kz');

  const ics = buildIcsCalendarContent(record, session);
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /SUMMARY:КЛаб LIFE INNJOY — II\. Внутренний дом/);
  assert.match(ics, /KLAB-II-007/);
});

test('buildTelegramBookingMessage and buildTelegramChatUrl format safe Telegram payloads', () => {
  const session = KLAB_INITIAL_SESSIONS[0];
  const record = createBookingRecord(
    {
      name: 'Марина',
      contact: '+7 701 111 22 33',
      sessionId: session.id,
      attendanceMode: 'gift',
      note: 'Кофе на овсяном молоке',
    },
    12,
    session,
    'bk-tg-1',
    '2026-04-02T08:00:00.000Z',
  );

  const msg = buildTelegramBookingMessage(record, session);
  assert.match(msg, /KLAB-I-012/);
  assert.match(msg, /Искусство быть собой/);
  assert.match(msg, /Открытка в подарок/);
  assert.match(msg, /Кофе на овсяном молоке/);

  const url = buildTelegramChatUrl(record, session, '@coach_life_innjoy');
  assert.ok(url.startsWith('https://t.me/coach_life_innjoy?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1] ?? '');
  assert.match(decoded, /KLAB-I-012/);
  assert.match(decoded, /Марина/);

  const fallbackUrl = buildTelegramChatUrl(record, session, 'javascript:alert(1)');
  assert.ok(fallbackUrl.startsWith('https://t.me/'));
});

test('mergeBookingsIntoSessions preserves local bookings on stateless servers without double counting', () => {
  const session = KLAB_INITIAL_SESSIONS[0]; // baseline bookedCount: 4
  const b1 = createBookingRecord(
    {name: 'Алия', contact: '@aliya', sessionId: session.id},
    1,
    session,
    'id-1',
  );
  const b2 = createBookingRecord(
    {name: 'Дана', contact: '@dana', sessionId: session.id},
    2,
    session,
    'id-2',
  );

  // Stateless server returns baseline (4), local has 2 confirmed -> 6
  const statelessMerged = mergeBookingsIntoSessions(
    KLAB_INITIAL_SESSIONS,
    KLAB_INITIAL_SESSIONS,
    [b1, b2],
  );
  assert.equal(statelessMerged[0].bookedCount, 6);

  // Express stateful server already has 6 -> stays 6 (no double count)
  const expressSessions = KLAB_INITIAL_SESSIONS.map((s, idx) =>
    idx === 0 ? {...s, bookedCount: 6} : s,
  );
  const statefulMerged = mergeBookingsIntoSessions(
    KLAB_INITIAL_SESSIONS,
    expressSessions,
    [b1, b2],
  );
  assert.equal(statefulMerged[0].bookedCount, 6);
});

