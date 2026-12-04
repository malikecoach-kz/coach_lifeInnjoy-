import React, {useEffect, useRef, useState} from 'react';
import {CalendarPlus, Check, Gift, Send, Trash2, User} from 'lucide-react';
import type {BookingRecord, LabSession} from '../data/klabCatalog';
import {
  buildIcsCalendarContent,
  buildTelegramChatUrl,
  formatSeatsLabel,
  getRemainingSeats,
  hasValidationErrors,
  isSessionAvailable,
  validateBookingInput,
  type ValidationErrors,
} from '../utils/booking';
import {PostageStamp, Postmark} from './CollageMotifs';

interface BookingPostcardProps {
  sessions: LabSession[];
  selectedSessionId: string;
  onChangeSessionId: (id: string) => void;
  myBookings: BookingRecord[];
  onCreateBooking: (payload: {
    name: string;
    contact: string;
    sessionId: string;
    attendanceMode: 'in-person' | 'gift';
    note: string;
  }) => Promise<{booking: BookingRecord; telegramDelivered?: boolean}>;
  onCancelBooking: (bookingId: string) => Promise<void>;
}

export const BookingPostcard: React.FC<BookingPostcardProps> = ({
  sessions,
  selectedSessionId,
  onChangeSessionId,
  myBookings,
  onCreateBooking,
  onCancelBooking,
}) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [attendanceMode, setAttendanceMode] = useState<'in-person' | 'gift'>('in-person');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [latestConfirmed, setLatestConfirmed] = useState<BookingRecord | null>(null);
  const [latestTelegramDelivered, setLatestTelegramDelivered] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const confirmationRef = useRef<HTMLDivElement | null>(null);

  const selectedSession =
    sessions.find((s) => s.id === selectedSessionId) ?? sessions[0];
  const remainingSeats = selectedSession ? getRemainingSeats(selectedSession) : 0;

  useEffect(() => {
    if (latestConfirmed && confirmationRef.current) {
      confirmationRef.current.focus();
    }
  }, [latestConfirmed]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const validation = validateBookingInput(
      {
        name,
        contact,
        sessionId: selectedSessionId,
        attendanceMode,
        note,
      },
      sessions,
    );

    if (hasValidationErrors(validation)) {
      setErrors(validation);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const result = await onCreateBooking({
        name,
        contact,
        sessionId: selectedSessionId,
        attendanceMode,
        note,
      });
      setLatestConfirmed(result.booking);
      setLatestTelegramDelivered(Boolean(result.telegramDelivered));
      setName('');
      setContact('');
      setNote('');
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Не удалось отправить заявку. Попробуйте ещё раз.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadIcs = (booking: BookingRecord) => {
    const session = sessions.find((s) => s.id === booking.sessionId) ?? selectedSession;
    if (!session) return;
    const ics = buildIcsCalendarContent(booking, session);
    const blob = new Blob([ics], {type: 'text/calendar;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${booking.code.toLowerCase()}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      await onCancelBooking(bookingId);
      if (latestConfirmed?.id === bookingId) {
        setLatestConfirmed(null);
      }
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Не удалось отменить запись.',
      );
    } finally {
      setCancellingId(null);
    }
  };

  const confirmedSession = latestConfirmed
    ? sessions.find((s) => s.id === latestConfirmed.sessionId)
    : undefined;

  return (
    <section id="signup" className="relative py-[96px] pb-[126px] overflow-hidden">
      <i
        className="wash"
        style={{
          width: 560,
          height: 480,
          right: -160,
          bottom: -100,
          background: '#D97904',
          opacity: 0.32,
        }}
      />

      <div className="wrap">
        <div className="text-center max-w-[820px] mx-auto mb-14">
          <h2 className="serif text-[clamp(38px,5.4vw,68px)] leading-[1.08] m-0 mb-4">
            Займите свой час
          </h2>
          <p className="text-[19px] m-0 mx-auto max-w-[580px] text-[#6F6155]">
            В группе всего 10 мест, чтобы сохранить тихий и живой разговор. Выберите встречу в
            открытке — место закрепится за вами сразу, а Мадина пришлёт приглашение в течение дня.
          </p>
        </div>

        <div className="relative max-w-[980px] mx-auto">
          <div className="shd relative w-full" style={{'--r': '0.6deg'} as React.CSSProperties}>
            <div className="hidden sm:block absolute -top-2.5 right-7 z-20 rotate-[5deg] pointer-events-none">
              <PostageStamp id="signup-k" label="К" bg="#8FA07F" />
            </div>
            <div className="hidden sm:block absolute -top-5 right-[92px] z-20 -rotate-12 pointer-events-none">
              <Postmark id="signup-pm" />
            </div>
            <div className="sheet t3 relative flex flex-wrap py-10 px-4 sm:py-12 sm:px-6">

              {/* Left half of postcard: Session details + Payment info + Saved bookings */}
              <div className="flex-1 basis-[340px] px-3 sm:px-8 pb-8 md:pb-0 flex flex-col justify-between gap-6">
                <div>
                  <span className="hand text-[26px] block mb-2">приглашение на арт-завтрак</span>
                  <h3 className="serif text-[clamp(28px,3vw,38px)] leading-[1.15] m-0 mb-4 font-medium">
                    Оставьте контакт, остальное я сделаю сама
                  </h3>
                  <p className="m-0 mb-5 text-[16px] leading-[1.6] text-[#4A3F35]">
                    Стоимость участия — <strong className="font-medium">12 000 ₸</strong>. В эту
                    сумму уже включены завтрак, кофе или чай, плотная бумага, карандаши и все
                    материалы. Оплата 50% после подтверждения, бесплатный перенос — за 24 часа.
                  </p>

                  {selectedSession && (
                    <div className="border-t border-b border-[#4A3F35]/20 py-4 space-y-1.5 text-[15px]">
                      <div className="text-[12px] uppercase tracking-[0.14em] text-[#965000] font-medium">
                        Выбранная встреча · Тема {selectedSession.roman}
                      </div>
                      <div className="serif text-[25px] leading-[1.15] text-[#4A3F35]">
                        {selectedSession.title}
                      </div>
                      <div className="text-[#4A3F35]">
                        {selectedSession.dateLabel} · {selectedSession.timeLabel}
                      </div>
                      <div className="text-[#6F6155]">{selectedSession.venue}</div>
                      <div className="pt-1 font-medium text-[#965000]">
                        {formatSeatsLabel(remainingSeats, selectedSession.capacity)}
                      </div>
                    </div>
                  )}
                </div>

                {myBookings.length > 0 && (
                  <div className="bg-[#EFE8DA]/75 border border-[#4A3F35]/15 p-4 space-y-3">
                    <div className="text-[13px] uppercase tracking-[0.12em] font-medium text-[#4A3F35]">
                      Ваши активные записи ({myBookings.length})
                    </div>
                    <ul className="m-0 p-0 list-none space-y-2.5">
                      {myBookings.map((bk) => {
                        const sess = sessions.find((s) => s.id === bk.sessionId);
                        return (
                          <li
                            key={bk.id}
                            className="flex items-start justify-between gap-3 text-[14px] border-b border-[#4A3F35]/10 pb-2.5 last:border-b-0 last:pb-0"
                          >
                            <div className="min-w-0">
                              <div className="font-medium text-[#4A3F35]">
                                {sess ? `${sess.roman}. ${sess.title}` : bk.sessionId}
                              </div>
                              <div className="text-[#6F6155]">
                                {sess?.dateLabel} · код {bk.code} · {bk.name}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {sess && (
                                <a
                                  href={buildTelegramChatUrl(bk, sess)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Написать Мадине в Telegram"
                                  aria-label={`Написать Мадине в Telegram по записи ${bk.code}`}
                                  className="p-2 rounded-full border border-[#4A3F35]/25 bg-[#FBF7EE] text-[#4A3F35] hover:bg-[#4A3F35] hover:text-[#FBF7EE] transition-colors"
                                >
                                  <Send className="w-4 h-4" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDownloadIcs(bk)}
                                title="Скачать напоминание в календарь"
                                aria-label={`Добавить ${bk.code} в календарь`}
                                className="p-2 rounded-full border border-[#4A3F35]/25 bg-[#FBF7EE] text-[#4A3F35] hover:bg-[#4A3F35] hover:text-[#FBF7EE] cursor-pointer transition-colors"
                              >
                                <CalendarPlus className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                disabled={cancellingId === bk.id}
                                onClick={() => handleCancel(bk.id)}
                                title="Отменить запись"
                                aria-label={`Отменить запись ${bk.code}`}
                                className="p-2 rounded-full border border-[#4A3F35]/25 bg-[#FBF7EE] text-[#965000] hover:bg-[#965000] hover:text-[#FBF7EE] cursor-pointer transition-colors disabled:opacity-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>

              {/* Right half of postcard: Interactive Booking Form OR Confirmation */}
              <div className="flex-1 basis-[360px] px-3 sm:px-8 pt-8 md:pt-10 border-t md:border-t-0 md:border-l border-dotted border-[#4A3F35]/45">
                {latestConfirmed ? (
                  <div
                    ref={confirmationRef}
                    tabIndex={-1}
                    role="status"
                    aria-live="polite"
                    className="py-4 text-center space-y-4 outline-none"
                  >
                    <span className="hand text-[38px] block">Открытка улетела!</span>
                    <div className="seal-thump">подтверждено</div>

                    <div className="bg-[#EFE8DA]/70 border border-[#4A3F35]/18 p-4 text-left text-[15px] space-y-1.5 mt-4">
                      <div>
                        <span className="text-[#6F6155]">Код записи:</span>{' '}
                        <strong className="font-medium text-[#4A3F35]">
                          {latestConfirmed.code}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#6F6155]">Встреча:</span>{' '}
                        <strong className="font-medium text-[#4A3F35]">
                          {confirmedSession
                            ? `${confirmedSession.roman}. ${confirmedSession.title}`
                            : latestConfirmed.sessionId}
                        </strong>
                      </div>
                      {confirmedSession && (
                        <>
                          <div>
                            <span className="text-[#6F6155]">Когда:</span>{' '}
                            {confirmedSession.dateLabel}, {confirmedSession.timeLabel}
                          </div>
                          <div>
                            <span className="text-[#6F6155]">Где:</span> {confirmedSession.venue}
                          </div>
                        </>
                      )}
                      <div>
                        <span className="text-[#6F6155]">Участник:</span> {latestConfirmed.name} (
                        {latestConfirmed.contact})
                      </div>
                    </div>

                    <p className="text-[15px] text-[#6F6155] m-0">
                      {latestTelegramDelivered
                        ? 'Заявка уже отправлена Мадине в Telegram! При желании вы можете сразу открыть диалог по кнопке ниже.'
                        : 'Место закреплено на открытке! Напишите Мадине в Telegram одним нажатием, чтобы сразу передать детали и получить приглашение.'}
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      {confirmedSession && (
                        <a
                          href={buildTelegramChatUrl(latestConfirmed, confirmedSession)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-cta !py-3 !px-5 !text-[15px]"
                        >
                          <Send className="w-4 h-4" />
                          Написать Мадине в Telegram
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDownloadIcs(latestConfirmed)}
                        className="btn btn-out !py-3 !px-5 !text-[15px]"
                      >
                        <CalendarPlus className="w-4 h-4" />
                        Добавить в календарь
                      </button>
                      <button
                        type="button"
                        onClick={() => setLatestConfirmed(null)}
                        className="btn btn-out !py-3 !px-5 !text-[15px]"
                      >
                        Записать ещё человека
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                    <div>
                      <label htmlFor="f-session" className="block text-[14px] text-[#4A3F35] mb-1">
                        Тема и дата встречи
                      </label>
                      <select
                        id="f-session"
                        name="sessionId"
                        value={selectedSessionId}
                        onChange={(e) => {
                          onChangeSessionId(e.target.value);
                          setErrors((prev) => ({...prev, sessionId: undefined}));
                        }}
                        className="field-line cursor-pointer"
                      >
                        {sessions.map((sess) => {
                          const rem = getRemainingSeats(sess);
                          const ok = isSessionAvailable(sess);
                          const shortDate = sess.dateLabel.split(',')[0];
                          return (
                            <option key={sess.id} value={sess.id} disabled={!ok}>
                              {`${sess.roman}. ${sess.title} · ${shortDate} (${
                                ok ? `${rem} мест` : 'нет мест'
                              })`}
                            </option>
                          );
                        })}
                      </select>
                      {errors.sessionId && (
                        <p className="text-[13px] text-[#965000] mt-1 mb-0" role="alert">
                          {errors.sessionId}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="f-name" className="block text-[14px] text-[#4A3F35] mb-1">
                        Имя
                      </label>
                      <input
                        id="f-name"
                        name="name"
                        type="text"
                        autoComplete="given-name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({...prev, name: undefined}));
                        }}
                        placeholder="Как к вам обращаться"
                        aria-invalid={Boolean(errors.name)}
                        className="field-line"
                      />
                      {errors.name && (
                        <p className="text-[13px] text-[#965000] mt-1 mb-0" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="f-contact" className="block text-[14px] text-[#4A3F35] mb-1">
                        Telegram или телефон
                      </label>
                      <input
                        id="f-contact"
                        name="contact"
                        type="text"
                        autoComplete="tel"
                        value={contact}
                        onChange={(e) => {
                          setContact(e.target.value);
                          if (errors.contact) setErrors((prev) => ({...prev, contact: undefined}));
                        }}
                        placeholder="@username или +7 701 000 00 00"
                        aria-invalid={Boolean(errors.contact)}
                        className="field-line"
                      />
                      {errors.contact && (
                        <p className="text-[13px] text-[#965000] mt-1 mb-0" role="alert">
                          {errors.contact}
                        </p>
                      )}
                    </div>

                    <div>
                      <span className="block text-[14px] text-[#4A3F35] mb-2">
                        Формат записи
                      </span>
                      <div className="flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => setAttendanceMode('in-person')}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[14px] border cursor-pointer transition-colors ${
                            attendanceMode === 'in-person'
                              ? 'bg-[#4A3F35] text-[#FBF7EE] border-[#4A3F35]'
                              : 'bg-transparent text-[#4A3F35] border-[#4A3F35]/30 hover:border-[#4A3F35]'
                          }`}
                        >
                          <User className="w-3.5 h-3.5" />
                          Приду сама
                          {attendanceMode === 'in-person' && <Check className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttendanceMode('gift')}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[14px] border cursor-pointer transition-colors ${
                            attendanceMode === 'gift'
                              ? 'bg-[#4A3F35] text-[#FBF7EE] border-[#4A3F35]'
                              : 'bg-transparent text-[#4A3F35] border-[#4A3F35]/30 hover:border-[#4A3F35]'
                          }`}
                        >
                          <Gift className="w-3.5 h-3.5" />
                          Открытка в подарок
                          {attendanceMode === 'gift' && <Check className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="f-note" className="block text-[14px] text-[#4A3F35] mb-1">
                        Пожелание к завтраку или вопрос (необязательно)
                      </label>
                      <input
                        id="f-note"
                        name="note"
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Например: кофе на альтернативном молоке"
                        className="field-line"
                      />
                    </div>

                    {serverError && (
                      <div
                        role="alert"
                        className="text-[14px] text-[#965000] bg-[#D97904]/15 px-3 py-2 border border-[#965000]/30"
                      >
                        {serverError}
                      </div>
                    )}

                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn btn-cta w-full sm:w-auto"
                      >
                        {submitting ? 'Отправляем открытку…' : 'Записаться на встречу'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
