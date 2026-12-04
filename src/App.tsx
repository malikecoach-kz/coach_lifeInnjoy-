import React, {useEffect, useState} from 'react';
import {
  KLAB_INITIAL_SESSIONS,
  type BookingRecord,
  type LabSession,
} from './data/klabCatalog';
import {
  getNearestAvailableSession,
  mergeBookingsIntoSessions,
} from './utils/booking';
import {BookingPostcard} from './components/BookingPostcard';
import {Footer, HostBioModal, PrivacyModal} from './components/FooterAndModals';
import {Header} from './components/Header';
import {HeroCollage} from './components/HeroCollage';
import {HostAndAudience} from './components/HostAndAudience';
import {ProblemAndFormat} from './components/ProblemAndFormat';
import {ThemesGallery} from './components/ThemesGallery';

const BOOKINGS_STORAGE_KEY = 'klab_my_bookings';
const LEGACY_IDS_STORAGE_KEY = 'klab_my_booking_ids';

function readStoredBookings(): BookingRecord[] {
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is BookingRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.sessionId === 'string' &&
        item.status === 'confirmed',
    );
  } catch {
    return [];
  }
}

function saveStoredBookings(bookings: BookingRecord[]): void {
  try {
    window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    window.localStorage.setItem(
      LEGACY_IDS_STORAGE_KEY,
      JSON.stringify(bookings.map((b) => b.id)),
    );
  } catch {
    // Ignore storage quota issues
  }
}

function readLegacyBookingIds(): string[] {
  try {
    const raw = window.localStorage.getItem(LEGACY_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

async function parseJsonSafely<T>(res: Response): Promise<T | null> {
  try {
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export default function App() {
  const [sessions, setSessions] = useState<LabSession[]>(() =>
    mergeBookingsIntoSessions(
      KLAB_INITIAL_SESSIONS,
      KLAB_INITIAL_SESSIONS,
      typeof window !== 'undefined' ? readStoredBookings() : [],
    ),
  );
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    KLAB_INITIAL_SESSIONS[0].id,
  );
  const [myBookings, setMyBookings] = useState<BookingRecord[]>(() =>
    typeof window !== 'undefined' ? readStoredBookings() : [],
  );
  const [hostModalOpen, setHostModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const storedBookings = readStoredBookings();
      const legacyIds = readLegacyBookingIds();
      const lookupIds = Array.from(
        new Set([...storedBookings.map((b) => b.id), ...legacyIds]),
      );

      let serverSessions = KLAB_INITIAL_SESSIONS;
      try {
        const res = await fetch('/api/sessions');
        if (res.ok) {
          const data = await parseJsonSafely<{sessions?: LabSession[]}>(res);
          if (data && Array.isArray(data.sessions) && data.sessions.length > 0) {
            serverSessions = data.sessions;
          }
        }
      } catch {
        // Fallback to initial sessions if offline
      }

      let activeBookings = storedBookings;
      if (lookupIds.length > 0) {
        try {
          const bRes = await fetch(
            `/api/bookings?ids=${encodeURIComponent(lookupIds.join(','))}`,
          );
          if (bRes.ok) {
            const bData = await parseJsonSafely<{bookings?: BookingRecord[]}>(bRes);
            if (bData && Array.isArray(bData.bookings) && bData.bookings.length > 0) {
              const byId = new Map<string, BookingRecord>();
              for (const b of bData.bookings) {
                byId.set(b.id, b);
              }
              for (const b of storedBookings) {
                if (!byId.has(b.id)) {
                  byId.set(b.id, b);
                }
              }
              activeBookings = Array.from(byId.values());
              saveStoredBookings(activeBookings);
            }
          }
        } catch {
          // Keep locally persisted bookings when serverless state is stateless
        }
      }

      if (!active) return;

      const merged = mergeBookingsIntoSessions(
        KLAB_INITIAL_SESSIONS,
        serverSessions,
        activeBookings,
      );
      setMyBookings(activeBookings);
      setSessions(merged);
      const firstAvailable = getNearestAvailableSession(merged);
      if (firstAvailable) {
        setSelectedSessionId(firstAvailable.id);
      }
    }

    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const signupEl = document.getElementById('signup');
      const rectTop = signupEl ? signupEl.getBoundingClientRect().top : 9999;
      setShowStickyCta(y > 700 && rectTop > window.innerHeight * 0.6);
    };
    window.addEventListener('scroll', onScroll, {passive: true});
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const nearestSession = getNearestAvailableSession(sessions);

  const scrollToSignupAndSelect = (sessionId?: string) => {
    if (sessionId) {
      setSelectedSessionId(sessionId);
    }
    const target = document.getElementById('signup');
    if (target) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({behavior: reduced ? 'auto' : 'smooth', block: 'start'});
    }
  };

  const handleCreateBooking = async (payload: {
    name: string;
    contact: string;
    sessionId: string;
    attendanceMode: 'in-person' | 'gift';
    note: string;
  }): Promise<{booking: BookingRecord; telegramDelivered?: boolean}> => {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
    });

    const data = await parseJsonSafely<{
      booking?: BookingRecord;
      sessions?: LabSession[];
      telegramDelivered?: boolean;
      error?: string;
    }>(res);

    if (!res.ok || !data?.booking) {
      throw new Error(data?.error || 'Не удалось оформить запись.');
    }

    const updatedBookings = [data.booking, ...myBookings];
    setMyBookings(updatedBookings);
    saveStoredBookings(updatedBookings);

    const baseServerSessions = Array.isArray(data.sessions) ? data.sessions : sessions;
    setSessions(
      mergeBookingsIntoSessions(
        KLAB_INITIAL_SESSIONS,
        baseServerSessions,
        updatedBookings,
      ),
    );

    return {
      booking: data.booking,
      telegramDelivered: data.telegramDelivered,
    };
  };

  const handleCancelBooking = async (bookingId: string): Promise<void> => {
    const res = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}`, {
      method: 'DELETE',
    });
    const data = await parseJsonSafely<{
      cancelledId?: string;
      sessions?: LabSession[];
      error?: string;
    }>(res);
    if (!res.ok && res.status !== 404) {
      throw new Error(data?.error || 'Не удалось отменить запись.');
    }

    const remainingBookings = myBookings.filter((b) => b.id !== bookingId);
    setMyBookings(remainingBookings);
    saveStoredBookings(remainingBookings);

    const serverSessions = Array.isArray(data?.sessions)
      ? data.sessions
      : KLAB_INITIAL_SESSIONS;
    setSessions(
      mergeBookingsIntoSessions(
        KLAB_INITIAL_SESSIONS,
        serverSessions,
        remainingBookings,
      ),
    );
  };

  return (
    <div className="relative min-h-screen">
      <Header onOpenHostModal={() => setHostModalOpen(true)} />

      <main>
        <HeroCollage
          nearestSession={nearestSession}
          onBookNearest={scrollToSignupAndSelect}
        />

        <ProblemAndFormat
          nearestSession={nearestSession}
          onSelectSession={scrollToSignupAndSelect}
        />

        <ThemesGallery
          sessions={sessions}
          selectedSessionId={selectedSessionId}
          onSelectSession={scrollToSignupAndSelect}
        />

        <HostAndAudience onOpenHostModal={() => setHostModalOpen(true)} />

        <BookingPostcard
          sessions={sessions}
          selectedSessionId={selectedSessionId}
          onChangeSessionId={setSelectedSessionId}
          myBookings={myBookings}
          onCreateBooking={handleCreateBooking}
          onCancelBooking={handleCancelBooking}
        />
      </main>

      <Footer
        nearestSession={nearestSession}
        onOpenHostModal={() => setHostModalOpen(true)}
        onOpenPrivacyModal={() => setPrivacyModalOpen(true)}
      />

      {/* Mobile sticky CTA */}
      <div
        className={`md:hidden fixed left-4 right-4 bottom-4 z-40 transition-transform duration-300 ${
          showStickyCta ? 'translate-y-0' : 'translate-y-[140%]'
        }`}
      >
        <a
          href="#signup"
          className="btn btn-cta w-full text-center shadow-[0_10px_26px_rgba(74,63,53,0.35)]"
        >
          Занять свой час
        </a>
      </div>

      <HostBioModal
        open={hostModalOpen}
        onClose={() => setHostModalOpen(false)}
        onBookClick={() => scrollToSignupAndSelect()}
      />
      <PrivacyModal
        open={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />
    </div>
  );
}
