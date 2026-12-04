import React from 'react';
import type {LabSession} from '../data/klabCatalog';
import {formatSeatsLabel, getRemainingSeats, isSessionAvailable} from '../utils/booking';
import {PostageStamp} from './CollageMotifs';

interface ThemesGalleryProps {
  sessions: LabSession[];
  selectedSessionId: string;
  onSelectSession: (sessionId: string) => void;
}

export const ThemesGallery: React.FC<ThemesGalleryProps> = ({
  sessions,
  selectedSessionId,
  onSelectSession,
}) => {
  return (
    <section
      id="poster"
      className="relative py-[96px] overflow-hidden"
      style={{background: 'linear-gradient(var(--bg), #E8DFCD 35%, var(--bg))'}}
    >
      <i
        className="wash"
        style={{
          width: 560,
          height: 480,
          left: -180,
          top: '10%',
          background: '#C98A6B',
          opacity: 0.28,
        }}
      />

      <div className="wrap">
        <h2 className="serif text-[clamp(34px,4.6vw,56px)] leading-[1.1] m-0 mb-5">
          Темы встреч и расписание
        </h2>
        <p className="max-w-[640px] text-[19px] m-0 mb-11 text-[#6F6155]">
          Каждая встреча длится 90–120 минут за завтраком: одна тема, картина, вопросы и живой
          разговор. Можно прийти на одну встречу, а можно на весь цикл.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 pt-3">
          {sessions.map((session, idx) => {
            const remaining = getRemainingSeats(session);
            const available = isSessionAvailable(session);
            const isSelected = selectedSessionId === session.id;
            const isPrimaryCta = idx === 0 || isSelected;

            return (
              <div
                key={session.id}
                className={`shd relative min-w-0 hover:rotate-0 hover:-translate-y-2 ${
                  session.isWide ? 'md:col-span-2' : ''
                }`}
                style={{'--r': session.rotation} as React.CSSProperties}
              >
                <i
                  className="tape"
                  style={{left: '14%', top: '-9px', transform: 'rotate(-4deg)'}}
                />

                <div className="absolute -top-4 -left-3 z-20 rotate-[5deg] w-[58px] pointer-events-none">
                  <PostageStamp
                    id={`theme-${session.id}`}
                    label={session.roman}
                    bg={session.stampBg}
                    fontSize={session.roman === 'III' ? 26 : 34}
                    className="w-full h-auto drop-shadow-[0_3px_4px_rgba(74,63,53,0.3)]"
                  />
                </div>

                <article
                  className={`sheet ${session.clip} h-full p-3.5 flex flex-col ${
                    session.isWide ? 'md:flex-row md:gap-3' : ''
                  } ${isSelected ? 'ring-2 ring-[#D97904] ring-offset-2 ring-offset-[#EFE8DA]' : ''}`}
                >
                  <div
                    className={`overflow-hidden bg-[#E6DCC8] ${
                      session.isWide
                        ? 'h-[210px] md:h-auto md:flex-[0_0_42%] md:min-h-[290px]'
                        : 'h-[205px]'
                    }`}
                  >
                    <img
                      src={session.image}
                      alt={session.imageAlt}
                      style={{objectPosition: session.imagePosition}}
                      className="w-full h-full object-cover block sepia-[0.12] saturate-[0.9] transition-transform duration-700 hover:scale-105"
                    />
                  </div>

                  <div
                    className={`flex flex-col gap-2.5 flex-1 ${
                      session.isWide ? 'p-3.5 md:px-4 md:py-3.5' : 'pt-5 px-2 pb-2'
                    }`}
                  >
                    <div className="text-[12px] uppercase tracking-[0.14em] text-[#6F6155] font-medium">
                      {session.formatLabel} · {session.dateLabel} · {session.timeLabel}
                    </div>

                    <h3 className="serif m-0 text-[clamp(26px,2.4vw,33px)] leading-[1.1] font-medium text-[#4A3F35]">
                      {session.title}
                    </h3>

                    {session.tag && (
                      <span className="hand text-[23px] -mt-1">{session.tag}</span>
                    )}

                    <p className="m-0 text-[16px] leading-[1.55] flex-1">{session.description}</p>

                    <div className="border-t border-[#4A3F35]/15 pt-2.5 mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[14px] text-[#6F6155]">
                      <span className={available ? 'text-[#4A3F35] font-normal' : 'text-[#965000]'}>
                        {formatSeatsLabel(remaining, session.capacity)}
                      </span>
                      <span className="font-medium text-[#4A3F35]">{session.priceLabel}</span>
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        disabled={!available}
                        onClick={() => onSelectSession(session.id)}
                        className={`btn ${isPrimaryCta ? 'btn-cta' : 'btn-out'}`}
                      >
                        {!available
                          ? 'Мест нет'
                          : isSelected
                            ? 'Выбрано · перейти к записи'
                            : 'Записаться'}
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
