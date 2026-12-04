import React, {useRef, useState} from 'react';
import type {LabSession} from '../data/klabCatalog';
import {
  BotanicalSketch,
  ConversationIcon,
  LiteratureIcon,
  PaintingIcon,
  PostageStamp,
  Postmark,
  PsychologyIcon,
} from './CollageMotifs';

interface HeroCollageProps {
  nearestSession?: LabSession;
  onBookNearest: (sessionId?: string) => void;
}

export const HeroCollage: React.FC<HeroCollageProps> = ({nearestSession, onBookNearest}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<string>('');

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt(`rotateY(${(x * 10).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg)`);
  };

  return (
    <section id="top" className="relative pt-[132px] md:pt-[150px] pb-[84px] md:pb-[96px] overflow-hidden">
      {/* Watercolor paper washes */}
      <i
        className="wash"
        style={{width: 620, height: 520, left: -180, top: 40, background: '#D97904'}}
      />
      <i
        className="wash"
        style={{width: 520, height: 460, right: -140, top: -80, background: '#C98A6B'}}
      />
      <i
        className="wash"
        style={{
          width: 420,
          height: 380,
          right: '20%',
          bottom: -140,
          background: '#8FA07F',
          animationDelay: '-9s',
        }}
      />

      <div className="wrap flex flex-wrap gap-10 items-center">
        {/* Left column: Editorial proposition */}
        <div className="flex-1 basis-[440px] min-w-0">
          <span
            className="hand text-[24px] block mb-2 hero-ld"
            style={{'--d': '0.05s'} as React.CSSProperties}
          >
            COACH LIFE INNJOY · Арт-завтраки и Культурная лаборатория КЛаб
          </span>

          <h1
            className="m-0 mb-6 text-[clamp(44px,5vw,74px)] leading-none tracking-[-0.01em] font-medium"
            style={{fontFamily: "'Cormorant Garamond', serif"}}
          >
            <span className="hero-ln">
              <span style={{'--d': '0.15s'} as React.CSSProperties}>
                <b className="ini">С</b>покойствие
              </span>
            </span>
            <span className="hero-ln">
              <span style={{'--d': '0.32s'} as React.CSSProperties}>в голове</span>
            </span>
          </h1>

          <p
            className="serif text-[clamp(22px,2.4vw,28px)] leading-[1.3] max-w-[540px] m-0 mb-7 hero-ld"
            style={{'--d': '0.5s'} as React.CSSProperties}
          >
            Час для себя вместо информационного шума: смотрим на картину, думаем вслух и
            говорим о важном с психологом за неспешным арт-завтраком.
          </p>

          <ul
            className="flex flex-wrap gap-x-7 gap-y-4 m-0 mb-8 p-0 list-none hero-ld"
            style={{'--d': '0.7s'} as React.CSSProperties}
          >
            {[
              {icon: <PaintingIcon />, label: 'Картина'},
              {icon: <LiteratureIcon />, label: 'Литература'},
              {icon: <PsychologyIcon />, label: 'Психология'},
              {icon: <ConversationIcon />, label: 'Разговор'},
            ].map((item) => (
              <li
                key={item.label}
                className="flex flex-col items-center gap-1 text-[14px] text-[#6F6155] transition-transform duration-300 hover:-translate-y-1 hover:-rotate-3"
              >
                {item.icon}
                <span>{item.label}</span>
              </li>
            ))}
          </ul>

          <div
            className="hero-ld flex flex-col items-start"
            style={{'--d': '0.88s'} as React.CSSProperties}
          >
            <a
              href="#signup"
              onClick={(e) => {
                e.preventDefault();
                onBookNearest(nearestSession?.id);
              }}
              className="btn btn-cta"
            >
              Занять свой час
            </a>
            <p className="mt-3.5 mb-0 text-[14px] text-[#6F6155]">
              Живые арт-завтраки в Атырау · ближайшая встреча:{' '}
              <strong className="font-medium text-[#4A3F35]">
                {nearestSession
                  ? `${nearestSession.dateLabel}, ${nearestSession.timeLabel}`
                  : '12 апреля, 11:00'}
              </strong>
            </p>
          </div>
        </div>

        {/* Right column: Tactile 3D Collage Stage */}
        <div
          className="flex-initial w-full max-w-[580px] aspect-[1/1.05] sm:aspect-[1/1.02] relative mx-auto"
          style={{perspective: '1100px'}}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setTilt('')}
        >
          <div
            ref={stageRef}
            className="collage-stage absolute inset-0"
            style={tilt ? {transform: tilt} : undefined}
          >
            {/* Botanical sketch card */}
            <div
              className="pc w-[42%] right-[2%] -top-[4%]"
              style={{'--z': '20px', '--r': '5deg', '--d': '0.45s'} as React.CSSProperties}
            >
              <div className="shd relative">
                <i
                  className="tape sage"
                  style={{left: '30%', top: '-8px', transform: 'rotate(3deg)'}}
                />
                <div className="sheet t1 p-3 aspect-[3/4] flex items-center justify-center !bg-[#F3EBD9]">
                  <BotanicalSketch />
                </div>
              </div>
            </div>

            {/* Botticelli Primavera framed sheet */}
            <div
              className="pc w-[88%] left-0 top-[20%]"
              style={{'--z': '50px', '--r': '-2.6deg', '--d': '0.25s'} as React.CSSProperties}
            >
              <div className="shd relative">
                <i
                  className="tape"
                  style={{left: '6%', top: '-10px', transform: 'rotate(-8deg)'}}
                />
                <i
                  className="tape rose"
                  style={{right: '8%', bottom: '-10px', transform: 'rotate(-5deg)'}}
                />
                <div className="sheet t3 p-3">
                  <img
                    src="/assets/klab/hero-primavera.jpg"
                    alt="Сандро Боттичелли, «Весна», около 1480 года"
                    width={900}
                    height={591}
                    className="block w-full h-auto"
                  />
                </div>
              </div>
            </div>

            {/* Madina Polaroid */}
            <div
              className="pc w-[36%] right-[3%] bottom-0"
              style={{'--z': '90px', '--r': '4.5deg', '--d': '0.7s'} as React.CSSProperties}
            >
              <div className="shd relative">
                <i
                  className="tape rose"
                  style={{left: '32%', top: '-10px', transform: 'rotate(2deg)'}}
                />
                <div className="sheet t5 pt-2.5 px-2.5 pb-2">
                  <img
                    src="/assets/klab/madina-polaroid.jpg"
                    alt="Мадина, психолог и ведущая КЛаба"
                    width={640}
                    height={640}
                    className="block w-full h-auto aspect-square object-cover object-[50%_28%]"
                  />
                  <span className="hand block text-center text-[24px] sm:text-[26px] pt-1.5">
                    Мадина
                  </span>
                </div>
              </div>
            </div>

            {/* Sticky note */}
            <div
              className="pc w-[35%] left-[2%] bottom-[3%]"
              style={{'--z': '110px', '--r': '-6deg', '--d': '0.9s'} as React.CSSProperties}
            >
              <div className="shd relative">
                <i
                  className="tape sage"
                  style={{left: '35%', top: '-10px', transform: 'rotate(-3deg)'}}
                />
                <div className="sheet t2 !bg-[#F2C783] px-3 sm:px-4 py-3 sm:py-4 text-center">
                  <span className="hand !text-[#4A3F35] text-[22px] sm:text-[29px] leading-[1.05] block">
                    час
                    <br />
                    для себя
                  </span>
                </div>
              </div>
            </div>

            <div className="absolute -top-3.5 -left-2 z-10 -rotate-6">
              <PostageStamp id="hero-k" label="К" bg="#965000" />
            </div>
            <div className="absolute -top-7 left-8 z-10 rotate-12 pointer-events-none">
              <Postmark id="hero-pm" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
