import React, {useEffect, useState} from 'react';
import {Check, Copy, X} from 'lucide-react';
import type {LabSession} from '../data/klabCatalog';

interface FooterProps {
  nearestSession?: LabSession;
  onOpenHostModal: () => void;
  onOpenPrivacyModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  nearestSession,
  onOpenHostModal,
  onOpenPrivacyModal,
}) => {
  const [copiedHandle, setCopiedHandle] = useState(false);

  const handleCopyTelegram = async () => {
    try {
      await navigator.clipboard.writeText('@coach_life_innjoy');
      setCopiedHandle(true);
      window.setTimeout(() => setCopiedHandle(false), 2200);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top: 0, behavior: reduced ? 'auto' : 'smooth'});
  };

  return (
    <footer className="footer-torn bg-[#4A3F35] text-[#D8CFC0] relative overflow-hidden pt-[90px] pb-0">
      <div className="wrap">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-9 pb-16">
          <div>
            <span className="inline-block bg-[#EFE8DA] rounded-[14px] px-3.5 pt-2 pb-1.5 mb-4">
              <img
                src="/assets/klab/logo-footer.png"
                alt="LIFE INNJOY"
                className="h-[54px] w-auto block"
              />
            </span>
            <p className="m-0 mb-3 text-[15px] leading-[1.6]">
              COACH LIFE INNJOY · Культурная лаборатория (КЛаб): арт-завтраки и живые встречи об
              искусстве, литературе и психологии. Атырау.
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              className="bg-transparent border border-[#D8CFC0]/50 text-[#D8CFC0] rounded-full px-5 py-2.5 cursor-pointer text-[15px] mt-2 transition-colors hover:bg-[#F2EDE4] hover:text-[#4A3F35]"
            >
              Наверх ↑
            </button>
          </div>

          <div>
            <h4 className="m-0 mb-3 font-['Caveat',cursive] font-medium text-[26px] text-[#F2A744]">
              Страница
            </h4>
            <div className="flex flex-col">
              <a
                href="#problem"
                className="no-underline text-[#D8CFC0] py-1 transition-all hover:text-white hover:translate-x-1"
              >
                Зачем
              </a>
              <a
                href="#format"
                className="no-underline text-[#D8CFC0] py-1 transition-all hover:text-white hover:translate-x-1"
              >
                Формат
              </a>
              <a
                href="#poster"
                className="no-underline text-[#D8CFC0] py-1 transition-all hover:text-white hover:translate-x-1"
              >
                Темы встреч
              </a>
              <a
                href="#faq"
                className="no-underline text-[#D8CFC0] py-1 transition-all hover:text-white hover:translate-x-1"
              >
                Вопросы
              </a>
            </div>
          </div>

          <div>
            <h4 className="m-0 mb-3 font-['Caveat',cursive] font-medium text-[26px] text-[#F2A744]">
              Связь
            </h4>
            <div className="flex flex-col items-start">
              <button
                type="button"
                onClick={handleCopyTelegram}
                className="inline-flex items-center gap-2 bg-transparent border-0 p-0 py-1 text-[#D8CFC0] cursor-pointer hover:text-white text-left text-[16px]"
              >
                <span>@coach_life_innjoy</span>
                {copiedHandle ? (
                  <Check className="w-3.5 h-3.5 text-[#F2A744]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 opacity-70" />
                )}
              </button>
              <button
                type="button"
                onClick={onOpenHostModal}
                className="bg-transparent border-0 p-0 py-1 text-[#D8CFC0] cursor-pointer hover:text-white hover:translate-x-1 transition-all text-left text-[16px]"
              >
                О Мадине и подходе
              </button>
              <a
                href="#signup"
                className="no-underline text-[#D8CFC0] py-1 transition-all hover:text-white hover:translate-x-1"
              >
                Занять место онлайн
              </a>
            </div>
          </div>

          <div>
            <h4 className="m-0 mb-3 font-['Caveat',cursive] font-medium text-[26px] text-[#F2A744]">
              Ближайшая встреча
            </h4>
            <p className="m-0 mb-3 text-[15px] leading-[1.6]">
              {nearestSession
                ? `${nearestSession.dateLabel} · ${nearestSession.timeLabel}`
                : '12 апреля, суббота · 11:00 – 13:00'}
              <br />
              {nearestSession?.venue ?? 'Кофейня-гостиная «Бюро», пр. Сатпаева, 24'}
            </p>
            <button
              type="button"
              onClick={onOpenPrivacyModal}
              className="bg-transparent border-0 p-0 text-[#D8CFC0]/90 underline underline-offset-4 cursor-pointer text-[15px] hover:text-white"
            >
              Политика конфиденциальности
            </button>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="serif text-[clamp(52px,12.2vw,184px)] leading-[0.85] whitespace-nowrap text-[#F2EDE4]/10 -mx-2.5 -mb-[0.12em] select-none pointer-events-none"
      >
        Культурная лаборатория
      </div>
    </footer>
  );
};

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const PaperModal: React.FC<ModalProps> = ({open, onClose, title, children}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#2B2118]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="sheet t2 max-w-[620px] w-full max-h-[86vh] overflow-y-auto p-7 sm:p-9 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть окно"
          className="absolute top-4 right-4 w-10 h-10 rounded-full border border-[#4A3F35]/20 bg-[#EFE8DA] flex items-center justify-center text-[#4A3F35] cursor-pointer hover:bg-[#4A3F35] hover:text-[#FBF7EE] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <h3 className="serif text-[34px] leading-[1.15] m-0 mb-4 pr-10 font-medium">{title}</h3>
        <div className="space-y-3.5 text-[16px] leading-[1.65] text-[#4A3F35]">{children}</div>
      </div>
    </div>
  );
};

export const HostBioModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onBookClick: () => void;
}> = ({open, onClose, onBookClick}) => (
  <PaperModal open={open} onClose={onClose} title="Мадина · COACH LIFE INNJOY">
    <p>
      Психолог, коуч и специалист по арт-терапевтическому подходу. Работаю в Атырау с темами
      внутренней опоры, поиска собственного ритма жизни, личных границ и творческого осмысления
      перемен.
    </p>
    <p>
      <strong>Как проходит арт-завтрак КЛаб:</strong> мы собираемся небольшой группой до 10
      человек утром выходного дня за кофе и завтраком. Сначала смотрим на выбранное произведение
      искусства без спешки и лекционных шаблонов, затем пробуем короткую письменную или визуальную
      заметку для себя, и только по желанию делимся мыслями в тёплой беседе.
    </p>
    <p className="text-[#6F6155]">
      Арт-завтраки не заменяют индивидуальную психотерапию, но дают бережное пространство, где
      можно выдохнуть и услышать собственный голос.
    </p>
    <div className="pt-2">
      <button
        type="button"
        onClick={() => {
          onClose();
          onBookClick();
        }}
        className="btn btn-cta"
      >
        Записаться на встречу
      </button>
    </div>
  </PaperModal>
);

export const PrivacyModal: React.FC<{open: boolean; onClose: () => void}> = ({
  open,
  onClose,
}) => (
  <PaperModal open={open} onClose={onClose} title="Политика конфиденциальности">
    <p>
      Ваши имя и контакт (Telegram, номер телефона или email), оставленные при онлайн-записи на
      встречу COACH LIFE INNJOY (КЛаб), используются исключительно для подтверждения места,
      отправки адреса и деталей предстоящего арт-завтрака.
    </p>
    <p>
      Данные не передаются третьим лицам и не используются для массовых рассылок. Вы можете в любой
      момент отменить запись на странице или написать Мадине в Telegram{' '}
      <strong>@coach_life_innjoy</strong>.
    </p>
  </PaperModal>
);
