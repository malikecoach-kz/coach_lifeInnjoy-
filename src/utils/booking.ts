import type {BookingRecord, LabSession, SessionId} from '../data/klabCatalog.ts';

export interface BookingInput {
  name: string;
  contact: string;
  sessionId: string;
  attendanceMode?: 'in-person' | 'gift';
  note?: string;
}

export interface ValidationErrors {
  name?: string;
  contact?: string;
  sessionId?: string;
}

export function getRemainingSeats(session: LabSession): number {
  return Math.max(0, session.capacity - session.bookedCount);
}

export function isSessionAvailable(session: LabSession): boolean {
  return getRemainingSeats(session) > 0;
}

export function getNearestAvailableSession(sessions: LabSession[]): LabSession | undefined {
  return sessions.find((s) => isSessionAvailable(s)) ?? sessions[0];
}

export function formatSeatsLabel(remaining: number, capacity: number): string {
  if (remaining <= 0) {
    return 'Мест нет (лист ожидания)';
  }
  if (remaining === 1) {
    return `Осталось 1 место из ${capacity}`;
  }
  if (remaining >= 2 && remaining <= 4) {
    return `Осталось ${remaining} места из ${capacity}`;
  }
  return `Свободно ${remaining} из ${capacity} мест`;
}

export function isValidContact(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 4 || trimmed.length > 80) {
    return false;
  }
  const telegramPattern = /^@[a-zA-Z0-9_]{3,32}$/;
  const digits = trimmed.replace(/\D/g, '');
  const phonePattern = digits.length >= 10 && digits.length <= 15;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return telegramPattern.test(trimmed) || phonePattern || emailPattern.test(trimmed);
}

export function validateBookingInput(
  input: BookingInput,
  sessions: LabSession[],
): ValidationErrors {
  const errors: ValidationErrors = {};
  const trimmedName = input.name.trim();
  if (trimmedName.length < 2) {
    errors.name = 'Укажите ваше имя (минимум 2 буквы).';
  } else if (trimmedName.length > 60) {
    errors.name = 'Имя не должно быть длиннее 60 символов.';
  }

  if (!isValidContact(input.contact)) {
    errors.contact = 'Укажите @username в Telegram, телефон или email для связи.';
  }

  const chosen = sessions.find((s) => s.id === input.sessionId);
  if (!chosen) {
    errors.sessionId = 'Выберите тему и дату встречи из расписания.';
  } else if (!isSessionAvailable(chosen)) {
    errors.sessionId = 'На эту встречу все места уже заняты. Выберите другую дату.';
  }

  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function generateBookingCode(sequenceNumber: number, roman: string): string {
  const padded = String(Math.max(1, sequenceNumber)).padStart(3, '0');
  return `KLAB-${roman}-${padded}`;
}

export function applyBookingToSessions(
  sessions: LabSession[],
  sessionId: SessionId,
): LabSession[] {
  return sessions.map((session) => {
    if (session.id !== sessionId) {
      return session;
    }
    const nextBooked = Math.min(session.capacity, session.bookedCount + 1);
    return {
      ...session,
      bookedCount: nextBooked,
    };
  });
}

export function cancelBookingFromSessions(
  sessions: LabSession[],
  sessionId: SessionId,
  initialSessions: LabSession[],
): LabSession[] {
  return sessions.map((session) => {
    if (session.id !== sessionId) {
      return session;
    }
    const baseline = initialSessions.find((item) => item.id === sessionId)?.bookedCount ?? 0;
    return {
      ...session,
      bookedCount: Math.max(baseline, session.bookedCount - 1),
    };
  });
}

export function createBookingRecord(
  input: BookingInput,
  sequenceNumber: number,
  session: LabSession,
  id: string,
  createdAt = new Date().toISOString(),
): BookingRecord {
  return {
    id,
    code: generateBookingCode(sequenceNumber, session.roman),
    sessionId: session.id,
    name: input.name.trim(),
    contact: input.contact.trim(),
    attendanceMode: input.attendanceMode ?? 'in-person',
    note: (input.note ?? '').trim().slice(0, 280),
    createdAt,
    status: 'confirmed',
  };
}

function formatIcsUtc(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

export function buildIcsCalendarContent(
  booking: BookingRecord,
  session: LabSession,
): string {
  // Treat isoStart as local Atyrau time (UTC+5) and convert cleanly to UTC for ICS
  const [datePart, timePart] = session.isoStart.split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute] = timePart.split(':').map(Number);
  const startUtcMs = Date.UTC(year, month - 1, day, hour - 5, minute, 0);
  const endUtcMs = startUtcMs + session.durationMinutes * 60 * 1000;

  const summary = `КЛаб LIFE INNJOY — ${session.roman}. ${session.title}`;
  const description = `${session.formatLabel} с психологом Мадиной. Код записи: ${booking.code}. Контакт: ${booking.contact}`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//COACH LIFE INNJOY//KLab//RU',
    'BEGIN:VEVENT',
    `UID:${booking.id}@lifeinnjoy.klab`,
    `DTSTAMP:${formatIcsUtc(new Date(booking.createdAt))}`,
    `DTSTART:${formatIcsUtc(new Date(startUtcMs))}`,
    `DTEND:${formatIcsUtc(new Date(endUtcMs))}`,
    `SUMMARY:${summary}`,
    `LOCATION:${session.venue}, Атырау`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export const MADINA_TELEGRAM_HANDLE = 'coach_life_innjoy';

export function buildTelegramBookingMessage(
  booking: BookingRecord,
  session: LabSession,
): string {
  const attendanceLabel =
    booking.attendanceMode === 'gift' ? 'Открытка в подарок' : 'Приду сама';

  const lines = [
    'Новая запись на арт-завтрак КЛаб (COACH LIFE INNJOY)',
    `Код записи: ${booking.code}`,
    `Встреча: ${session.roman}. ${session.title} (${session.formatLabel})`,
    `Когда: ${session.dateLabel}, ${session.timeLabel}`,
    `Место: ${session.venue}`,
    `Участник: ${booking.name}`,
    `Контакт: ${booking.contact}`,
    `Формат: ${attendanceLabel}`,
  ];

  if (booking.note.trim()) {
    lines.push(`Пожелание: ${booking.note.trim()}`);
  }

  return lines.join('\n');
}

export function buildTelegramChatUrl(
  booking: BookingRecord,
  session: LabSession,
  handle: string = MADINA_TELEGRAM_HANDLE,
): string {
  const cleanedHandle = handle.replace(/^@/, '').replace(/[^a-zA-Z0-9_]/g, '');
  const safeHandle = cleanedHandle.length >= 3 ? cleanedHandle : MADINA_TELEGRAM_HANDLE;

  const attendanceLabel =
    booking.attendanceMode === 'gift' ? 'Открытка в подарок' : 'Приду сама';

  const lines = [
    'Здравствуйте, Мадина! Я записалась на встречу КЛаб:',
    `Код: ${booking.code}`,
    `Тема: ${session.roman}. ${session.title} (${session.dateLabel}, ${session.timeLabel})`,
    `Имя: ${booking.name}`,
    `Контакт: ${booking.contact}`,
    `Формат: ${attendanceLabel}`,
  ];

  if (booking.note.trim()) {
    lines.push(`Пожелание: ${booking.note.trim()}`);
  }

  return `https://t.me/${safeHandle}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function mergeBookingsIntoSessions(
  initialSessions: LabSession[],
  serverSessions: LabSession[],
  confirmedBookings: BookingRecord[],
): LabSession[] {
  const localCountBySession = new Map<string, number>();
  for (const booking of confirmedBookings) {
    if (booking.status !== 'confirmed') continue;
    localCountBySession.set(
      booking.sessionId,
      (localCountBySession.get(booking.sessionId) ?? 0) + 1,
    );
  }

  return initialSessions.map((base) => {
    const serverMatch = serverSessions.find((s) => s.id === base.id) ?? base;
    const localExtra = localCountBySession.get(base.id) ?? 0;
    const mergedBooked = Math.min(
      base.capacity,
      Math.max(serverMatch.bookedCount, base.bookedCount + localExtra),
    );
    return {
      ...serverMatch,
      bookedCount: mergedBooked,
    };
  });
}

