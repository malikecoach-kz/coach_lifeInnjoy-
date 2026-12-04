import React, {useEffect, useState} from 'react';
import {
  KLAB_INITIAL_SESSIONS,
  type BookingRecord,
  type LabSession,
} from './data/klabCatalog';
import {getNearestAvailableSession} from './utils/booking';
import {BookingPostcard} from './components/BookingPostcard';
import {Footer, HostBioModal, PrivacyModal} from './components/FooterAndModals';
import {Header} from './components/Header';
import {HeroCollage} from './components/HeroCollage';
import {HostAndAudience} from './components/HostAndAudience';
import {ProblemAndFormat} from './components/ProblemAndFormat';
import {ThemesGallery} from './components/ThemesGallery';

const STORAGE_KEY = 'klab_my_booking_ids';

function readStoredBookingIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveStoredBookingIds(ids: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota issues
  }
}

export default function App() {
  const [sessions, setSessions] = useState<LabSession[]>(KLAB_INITIAL_SESSIONS);
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    KLAB_INITIAL_SESSIONS[0].id,
  );
  const [myBookings, setMyBookings] = useState<BookingRecord[]>([]);
  const [hostModalOpen, setHostModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const res = await fetch('/api/sessions');
        if (res.ok) {
          const data = (await res.json()) as {sessions?: LabSession[]};
          if (active && Array.isArray(data.sessions) && data.sessions.length > 0) {
            setSessions(data.sessions);
            const firstAvailable = getNearestAvailableSession(data.sessions);
            if (firstAvailable) {
              setSelectedSessionId(firstAvailable.id);
            }
          }
        }
      } catch {
        // Fallback to initial sessions if offline
      }

      const ids = readStoredBookingIds();
      if (ids.length > 0) {
        try {
          const bRes = await fetch(
            `/api/bookings?ids=${encodeURIComponent(ids.join(','))}`,
          );
          if (bRes.ok) {
            const bData = (await bRes.json()) as {bookings?: BookingRecord[]};
            if (active && Array.isArray(bData.bookings)) {
              setMyBookings(bData.bookings);
            }
          }
        } catch {
          // Ignore hydration error
        }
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
  }): Promise<BookingRecord> => {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as {
      booking?: BookingRecord;
      sessions?: LabSession[];
      error?: string;
    };

    if (!res.ok || !data.booking) {
      throw new Error(data.error || 'Не удалось оформить запись.');
    }

    if (Array.isArray(data.sessions)) {
      setSessions(data.sessions);
    }

    setMyBookings((prev) => [data.booking!, ...prev]);
    const existingIds = readStoredBookingIds();
    saveStoredBookingIds([data.booking.id, ...existingIds]);

    return data.booking;
  };

  const handleCancelBooking = async (bookingId: string): Promise<void> => {
    const res = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}`, {
      method: 'DELETE',
    });
    const data = (await res.json()) as {
      cancelledId?: string;
      sessions?: LabSession[];
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || 'Не удалось отменить запись.');
    }

    if (Array.isArray(data.sessions)) {
      setSessions(data.sessions);
    }
    setMyBookings((prev) => prev.filter((b) => b.id !== bookingId));
    const remainingIds = readStoredBookingIds().filter((id) => id !== bookingId);
    saveStoredBookingIds(remainingIds);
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
