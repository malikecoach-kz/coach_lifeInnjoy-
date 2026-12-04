import React from 'react';
import type {LabSession} from '../data/klabCatalog';
import {formatSeatsLabel, getRemainingSeats} from '../utils/booking';
import {ConversationIcon, LiteratureIcon, PsychologyIcon} from './CollageMotifs';

interface ProblemAndFormatProps {
  nearestSession?: LabSession;
  onSelectSession: (sessionId: string) => void;
}

const RIBBON_WORDS = [
  'Искусство',
  'Литература',
  'Психология',
  'Арт-завтраки',
  'Дискуссии',
  'Красота и гармония',
  'Познание себя',
];

export const ProblemAndFormat: React.FC<ProblemAndFormatProps> = ({
  nearestSession,
  onSelectSession,
}) => {
  const remaining = nearestSession ? getRemainingSeats(nearestSession) : 6;

  return (
    <>
      {/* Running Ink Ribbon */}
      <div className="rib-w">
        <div className="ribbon" aria-hidden="true">
          <div className="track">
            {[0, 1].map((dup) => (
              <div key={dup} className="set">
                {RIBBON_WORDS.map((word) => (
                  <span key={`${dup}-${word}`} className="serif">
                    {word}
                    <i />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section: Why / Noise vs Calm */}
      <section id="problem" className="relative py-[96px] overflow-hidden">
        <i
          className="wash"
          style={{
            width: 480,
            height: 420,
            right: -140,
            top: 60,
            background: '#8C9BA5',
            opacity: 0.28,
          }}
        />
        <div className="wrap">
          <h2 className="serif text-[clamp(34px,4.6vw,56px)] leading-[1.1] m-0 mb-5">
            Информации много. Спокойствия мало.
          </h2>
          <p className="max-w-[600px] text-[19px] m-0 mb-12 text-[#6F6155]">Знакомо?</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-14">
            <div className="shd relative hover:rotate-0 hover:-translate-y-1.5" style={{'--r': '-1.6deg'} as React.CSSProperties}>
              <i
                className="tape"
                style={{left: '38%', top: '-10px', transform: 'rotate(-3deg)'}}
              />
              <div className="sheet t2 px-6 py-8 text-[19px] leading-[1.4]">
                Лента не заканчивается, а ясности не прибавляется.
              </div>
            </div>

            <div className="shd relative hover:rotate-0 hover:-translate-y-1.5" style={{'--r': '1.2deg'} as React.CSSProperties}>
              <i
                className="tape sage"
                style={{left: '38%', top: '-10px', transform: 'rotate(3deg)'}}
              />
              <div className="sheet t4 px-6 py-8 text-[19px] leading-[1.4]">
                Мысли идут по кругу, пока вы заняты другим.
              </div>
            </div>

            <div className="shd relative hover:rotate-0 hover:-translate-y-1.5" style={{'--r': '-0.8deg'} as React.CSSProperties}>
              <i
                className="tape rose"
                style={{left: '38%', top: '-10px', transform: 'rotate(-2deg)'}}
              />
              <div className="sheet t6 px-6 py-8 text-[19px] leading-[1.4]">
                Час только для себя всё время откладывается.
              </div>
            </div>
          </div>

          <p className="serif text-[clamp(26px,3vw,38px)] leading-[1.2] max-w-[760px] m-0">
            КЛаб — это утренний арт-завтрак, где можно остановиться:{' '}
            <em className="text-[#965000]">меньше шума, больше своих мыслей.</em>
          </p>
        </div>
      </section>

      {/* Section: Format Bento */}
      <section id="format" className="relative py-[96px] overflow-hidden">
        <div className="wrap">
          <h2 className="serif text-[clamp(34px,4.6vw,56px)] leading-[1.1] m-0 mb-5 max-w-[820px]">
            Не лекция. Не терапия. Не урок рисования.
          </h2>
          <p className="max-w-[620px] text-[19px] m-0 mb-12 text-[#6F6155]">
            Это пространство, где картина становится входом в разговор о себе за живым завтраком.
            Элементы арт-терапевтического подхода без разбора вашей жизни.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 auto-rows-[minmax(190px,auto)] gap-6">
            {/* Large Picture Bento */}
            <div
              className="md:col-span-2 lg:row-span-2 shd relative hover:rotate-0 hover:-translate-y-1.5"
              style={{'--r': '-0.7deg'} as React.CSSProperties}
            >
              <i
                className="tape"
                style={{left: '8%', top: '-10px', transform: 'rotate(-5deg)'}}
              />
              <div className="sheet t1 h-full p-3 flex flex-col">
                <img
                  src="/assets/klab/format-bento.jpg"
                  alt="Обсуждение живописи и живая беседа за столом"
                  className="w-full h-full min-h-[280px] md:min-h-[320px] object-cover object-[center_30%] block"
                />
                <div className="absolute left-5 bottom-5 right-5 bg-[#FBF7EE]/94 px-4 py-3.5">
                  <h3 className="serif m-0 text-[30px] leading-[1.05] font-medium">Картина</h3>
                  <p className="m-0 mt-1 text-[15px]">
                    Смотрим дольше, чем принято. Сначала молча.
                  </p>
                </div>
              </div>
            </div>

            {/* Story */}
            <div
              className="shd relative hover:rotate-0 hover:-translate-y-1.5"
              style={{'--r': '1deg'} as React.CSSProperties}
            >
              <i
                className="tape sage"
                style={{right: '10%', top: '-10px', transform: 'rotate(4deg)'}}
              />
              <div className="sheet t3 h-full p-6 flex flex-col gap-2">
                <LiteratureIcon />
                <h3 className="serif mt-1.5 mb-0.5 text-[32px] leading-[1.05] font-medium">
                  История
                </h3>
                <p className="m-0 text-[16px]">Кто писал и что с ним было. Биография как зеркало.</p>
              </div>
            </div>

            {/* Page */}
            <div
              className="shd relative hover:rotate-0 hover:-translate-y-1.5"
              style={{'--r': '-1.2deg'} as React.CSSProperties}
            >
              <i
                className="tape rose"
                style={{left: '10%', top: '-10px', transform: 'rotate(-4deg)'}}
              />
              <div className="sheet t5 h-full p-6 flex flex-col gap-2">
                <PsychologyIcon />
                <h3 className="serif mt-1.5 mb-0.5 text-[32px] leading-[1.05] font-medium">
                  Страница
                </h3>
                <p className="m-0 text-[16px]">
                  Короткая запись или набросок. Без оценки и «правильно».
                </p>
              </div>
            </div>

            {/* Conversation */}
            <div
              className="md:col-span-2 shd relative hover:rotate-0 hover:-translate-y-1.5"
              style={{'--r': '0.7deg'} as React.CSSProperties}
            >
              <i
                className="tape"
                style={{left: '45%', top: '-10px', transform: 'rotate(2deg)'}}
              />
              <div className="sheet t2 h-full p-6 flex flex-col gap-2">
                <ConversationIcon />
                <h3 className="serif mt-1.5 mb-0.5 text-[32px] leading-[1.05] font-medium">
                  Разговор
                </h3>
                <p className="m-0 text-[16px] max-w-[500px]">
                  Говорит тот, кто хочет. Быть интересной не нужно. Здесь нет правильных ответов,
                  и никто не оценивает.
                </p>
              </div>
            </div>

            {/* Nearest Meeting Card (warm ochre) */}
            <div
              className="md:col-span-2 lg:col-span-4 shd relative hover:rotate-0 hover:-translate-y-1.5"
              style={{'--r': '-0.4deg'} as React.CSSProperties}
            >
              <i
                className="tape sage"
                style={{left: '12%', top: '-10px', transform: 'rotate(-3deg)'}}
              />
              <div className="sheet t4 !bg-[#D97904] !text-[#2B2118] h-full p-6 md:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                <div className="space-y-2.5 flex-1">
                  <span className="hand !text-[#2B2118] text-[26px] block">
                    ближайший арт-завтрак · {nearestSession?.roman ?? 'I'}
                  </span>
                  <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[16px]">
                    <b className="font-medium">Когда</b>
                    <span>
                      {nearestSession
                        ? `${nearestSession.dateLabel} · ${nearestSession.timeLabel}`
                        : '12 апреля, суббота · 11:00 – 13:00'}
                    </span>
                    <b className="font-medium">Где</b>
                    <span>
                      {nearestSession?.venue ?? 'Кофейня-гостиная «Бюро», пр. Сатпаева, 24'}
                    </span>
                    <b className="font-medium">Сколько</b>
                    <span>
                      {nearestSession?.priceLabel ?? '12 000 ₸'} (завтрак, напиток и материалы
                      включены)
                    </span>
                    <b className="font-medium">Мест</b>
                    <span>
                      {nearestSession
                        ? formatSeatsLabel(remaining, nearestSession.capacity)
                        : 'до 10 человек'}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => nearestSession && onSelectSession(nearestSession.id)}
                    className="btn !bg-[#4A3F35] !text-[#F2EDE4] hover:!bg-[#2B2118]"
                  >
                    Занять место онлайн
                  </button>
                  <span className="text-[13px] text-[#2B2118]/85">
                    Предоплата 50% после подтверждения
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
