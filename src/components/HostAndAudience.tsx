import React from 'react';
import {CLUB_FAQ} from '../data/klabCatalog';

interface HostAndAudienceProps {
  onOpenHostModal: () => void;
}

export const HostAndAudience: React.FC<HostAndAudienceProps> = ({onOpenHostModal}) => {
  return (
    <>
      {/* Host section */}
      <section id="host" className="relative py-[96px] overflow-hidden">
        <div className="wrap flex flex-wrap gap-x-16 gap-y-12 items-center">
          <div className="flex-[0_1_360px] w-full relative mx-auto md:mx-0">
            <div className="shd relative" style={{'--r': '-3deg'} as React.CSSProperties}>
              <i
                className="tape"
                style={{left: '36%', top: '-10px', transform: 'rotate(-2deg)'}}
              />
              <div className="sheet t4 pt-3.5 px-3.5 pb-3">
                <img
                  src="/assets/klab/madina-host.jpg"
                  alt="Мадина, психолог и арт-терапевт"
                  className="block w-full h-auto aspect-square object-cover"
                />
                <span className="hand block text-center text-[34px] pt-2">Мадина</span>
              </div>
            </div>
          </div>

          <div className="flex-1 basis-[380px]">
            <h2 className="serif text-[clamp(34px,4.6vw,56px)] leading-[1.1] m-0 mb-5">
              Кто ведёт
            </h2>
            <p className="max-w-[540px] text-[19px] m-0 mb-4">
              Я Мадина, психолог, коуч и арт-терапевт, работаю в Атырау. Проект{' '}
              <strong className="font-medium">COACH LIFE INNJOY</strong> и Культурная лаборатория
              КЛаб — место, где искусство и психология встречаются в живом утреннем разговоре: без
              оценок и без «правильных» ответов.
            </p>
            <p className="max-w-[540px] text-[17px] text-[#6F6155] m-0">
              На каждой встрече я бережно веду группу через наблюдение за произведением искусства,
              короткие письменные практики и диалог за завтраком.
            </p>
            <p className="sig">Мадина</p>
            <button
              type="button"
              onClick={onOpenHostModal}
              className="mt-4 inline-flex items-center gap-1.5 font-medium text-[16px] text-[#4A3F35] underline decoration-[#D97904] decoration-2 underline-offset-4 bg-transparent border-0 p-0 cursor-pointer hover:text-[#965000]"
            >
              Подробнее о Мадине и подходе →
            </button>
          </div>
        </div>
      </section>

      {/* For whom / Not for whom dark torn section */}
      <section className="dark-torn py-[120px] md:py-[130px] overflow-hidden">
        <div className="wrap">
          <h2 className="serif text-[clamp(34px,4.6vw,56px)] leading-[1.1] m-0 mb-12 text-[#F2EDE4]">
            Подойдёт, если вы…
          </h2>
          <div className="flex flex-wrap gap-x-16 gap-y-12">
            <div className="flex-1 basis-[320px]">
              <ul className="m-0 pl-5 flex flex-col gap-3.5 text-[19px] list-disc">
                <li>любите смотреть на картины дольше минуты;</li>
                <li>устали от разговоров на бегу и поверхностных встреч;</li>
                <li>хотите подумать вслух среди людей, которым это тоже интересно.</li>
              </ul>
            </div>

            <div className="flex-1 basis-[320px] md:border-l md:border-[#F2EDE4]/35 md:pl-10">
              <h3 className="serif text-[30px] m-0 mb-4 text-[#F2A744] font-medium">
                Это не для вас, если
              </h3>
              <ul className="m-0 pl-5 flex flex-col gap-3 text-[17px] text-[#D8CFC0] list-disc">
                <li>
                  вам нужна индивидуальная терапия или помощь в острой ситуации: это другой
                  формат, и я подскажу бережного специалиста;
                </li>
                <li>вы ждёте академическую лекцию по истории искусства с датами и экзаменом;</li>
                <li>
                  вам важно, чтобы всё было «правильно»: здесь ценятся живые впечатления, а не
                  готовые ответы.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ section */}
      <section id="faq" className="relative py-[96px] overflow-hidden">
        <div className="wrap">
          <h2 className="serif text-[clamp(34px,4.6vw,56px)] leading-[1.1] m-0 mb-10">
            Что обычно спрашивают
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 items-start border-t border-[#4A3F35]/35">
            {CLUB_FAQ.map((item) => (
              <details key={item.q} className="border-b border-[#4A3F35]/35 group">
                <summary className="font-normal text-[19px] py-5 text-[#4A3F35] transition-all hover:text-[#965000] hover:pl-1.5">
                  {item.q}
                </summary>
                <p className="m-0 mb-5 max-w-[640px] text-[16px] text-[#6F6155] leading-[1.6]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
