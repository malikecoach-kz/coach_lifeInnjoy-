import type {BookingRecord, LabSession} from '../data/klabCatalog.ts';
import {buildTelegramBookingMessage} from './booking.ts';

export interface TelegramDeliveryResult {
  delivered: boolean;
  reason?: 'not_configured' | 'api_error' | 'network_error';
}

export async function sendBookingToTelegram(
  booking: BookingRecord,
  session: LabSession,
): Promise<TelegramDeliveryResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    return {delivered: false, reason: 'not_configured'};
  }

  const text = buildTelegramBookingMessage(booking, session);
  const endpoint = `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.warn(`Telegram Bot API returned HTTP ${response.status}`);
      return {delivered: false, reason: 'api_error'};
    }

    return {delivered: true};
  } catch (err) {
    console.warn('Telegram delivery failed:', err instanceof Error ? err.message : 'unknown error');
    return {delivered: false, reason: 'network_error'};
  }
}
