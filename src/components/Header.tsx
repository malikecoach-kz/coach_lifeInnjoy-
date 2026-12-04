import React, {useEffect, useRef, useState} from 'react';

interface HeaderProps {
  onOpenHostModal: () => void;
}

const NAV_ITEMS = [
  {href: '#problem', label: 'Зачем'},
  {href: '#format', label: 'Формат'},
  {href: '#poster', label: 'Темы'},
  {href: '#host', label: 'Ведущая'},
  {href: '#faq', label: 'Вопросы'},
];

export const Header: React.FC<HeaderProps> = ({onOpenHostModal}) => {
  const [shrink, setShrink] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState<string>('');
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const firstMenuLinkRef = useRef<HTMLAnchorElement | null>(null);
  const burgerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        setShrink(y >= 60);
        if (!menuOpen) {
          if (y > 400 && y > lastScrollY.current + 6) {
            setHidden(true);
          } else if (y < lastScrollY.current - 6 || y < 400) {
            setHidden(false);
          }
        }
        lastScrollY.current = y;
        const total = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(total > 0 ? Math.min(1, Math.max(0, y / total)) : 0);
      });
    };

    window.addEventListener('scroll', handleScroll, {passive: true});
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [menuOpen]);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.querySelector(item.href)).filter(
      (el): el is Element => Boolean(el),
    );
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(`#${entry.target.id}`);
          }
        }
      },
      {rootMargin: '-38% 0px -55% 0px'},
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle('lock', menuOpen);
    if (menuOpen) {
      setHidden(false);
      const timer = window.setTimeout(() => {
        firstMenuLinkRef.current?.focus();
      }, 250);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [menuOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        burgerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <>
      <div
        className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ${
          hidden && !menuOpen ? '-translate-y-full' : 'translate-y-0'
        }`}
        onFocus={() => setHidden(false)}
      >
        <header
          className={`wrap flex items-center justify-between gap-4 transition-all duration-300 ${
            shrink ? 'py-2.5' : 'py-5'
          }`}
        >
          <a
            href="#top"
            className={`flex items-center gap-2.5 no-underline rounded-full whitespace-nowrap shrink-0 transition-all duration-300 ${
              shrink
                ? 'bg-[#FBF7EE]/90 px-3.5 py-1 shadow-[0_4px_14px_rgba(74,63,53,0.12)]'
                : 'bg-transparent'
            }`}
          >
            <img
              src="/assets/klab/logo-header.png"
              alt="COACH LIFE INNJOY"
              className={`w-auto transition-all duration-300 ${shrink ? 'h-[34px]' : 'h-[44px]'}`}
            />
            <span className="serif text-[25px] leading-none text-[#4A3F35]">LIFE INNJOY</span>
          </a>

          <nav
            aria-label="Основное меню"
            className="hidden md:flex items-center gap-1 bg-[#FBF7EE]/88 border border-[#4A3F35]/15 rounded-full py-1.5 pl-3.5 pr-1.5 shadow-[0_6px_20px_rgba(74,63,53,0.14)] backdrop-blur-md"
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent = activeId === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={`text-[15px] px-3 py-2 rounded-full no-underline whitespace-nowrap shrink-0 transition-colors ${
                    isCurrent
                      ? 'bg-[#D97904]/22 text-[#4A3F35] font-normal'
                      : 'hover:bg-[#D97904]/14 text-[#4A3F35]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#signup"
              className="btn btn-cta !py-2.5 !px-5 !text-[15px] ml-1 whitespace-nowrap shrink-0"
            >
              Занять место
            </a>
          </nav>

          <button
            ref={burgerRef}
            type="button"
            className="md:hidden relative w-12 h-12 rounded-full border border-[#4A3F35]/20 bg-[#FBF7EE]/92 cursor-pointer shrink-0"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span
              className={`block absolute left-3.5 right-3.5 h-[2px] bg-[#4A3F35] transition-all duration-300 ${
                menuOpen ? 'top-[23px] rotate-45' : 'top-[18px]'
              }`}
            />
            <span
              className={`block absolute left-3.5 right-3.5 h-[2px] bg-[#4A3F35] transition-all duration-300 ${
                menuOpen ? 'top-[23px] -rotate-45' : 'top-[28px]'
              }`}
            />
          </button>
        </header>

        <div
          aria-hidden="true"
          className="h-[3px] bg-[#D97904] origin-left transition-transform duration-75"
          style={{transform: `scaleX(${progress})`}}
        />
      </div>

      {/* Mobile full-screen circular-reveal drawer */}
      <div
        id="mobile-menu"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-40 bg-[#EFE8DA] flex flex-col justify-center gap-2 px-8 pt-24 pb-10 transition-all duration-500 ${
          menuOpen ? 'visible opacity-100' : 'invisible opacity-0 pointer-events-none'
        }`}
        style={{
          clipPath: menuOpen
            ? 'circle(150% at calc(100% - 48px) 44px)'
            : 'circle(0% at calc(100% - 48px) 44px)',
        }}
      >
        {NAV_ITEMS.map((item, idx) => (
          <a
            key={item.href}
            ref={idx === 0 ? firstMenuLinkRef : undefined}
            href={item.href}
            onClick={closeMenu}
            className="serif text-[38px] sm:text-[44px] leading-[1.25] no-underline text-[#4A3F35] py-1"
          >
            {item.label}
          </a>
        ))}
        <button
          type="button"
          onClick={() => {
            closeMenu();
            onOpenHostModal();
          }}
          className="serif text-[38px] sm:text-[44px] leading-[1.25] text-left bg-transparent border-0 p-0 cursor-pointer text-[#965000] py-1"
        >
          О Мадине и методе
        </button>
        <a
          href="#signup"
          onClick={closeMenu}
          className="btn btn-cta mt-5 self-start !text-[17px]"
        >
          Занять место
        </a>
      </div>
    </>
  );
};
