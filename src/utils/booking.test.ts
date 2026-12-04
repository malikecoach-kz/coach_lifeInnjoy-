import assert from 'node:assert/strict';
import test from 'node:test';
import {KLAB_INITIAL_SESSIONS, type LabSession} from '../data/klabCatalog.ts';
import {
  applyBookingToSessions,
  buildIcsCalendarContent,
  cancelBookingFromSessions,
  createBookingRecord,
  formatSeatsLabel,
  getNearestAvailableSession,
  getRemainingSeats,
  hasValidationErrors,
  isValidContact,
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
