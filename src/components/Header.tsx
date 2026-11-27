import React, { useState } from 'react';
import { Volume2, VolumeX, Sparkles, ChevronRight } from 'lucide-react';
import { Language } from '../types';
import { isSoundEnabled, setSoundEnabled, playSound } from '../utils/sound';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  lang: Language;
  onSetLang: (lang: Language) => void;
  onReserveClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onSetLang,
  onReserveClick
}) => {
  const [sound, setSound] = useState(isSoundEnabled());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSoundToggle = () => {
    const nextState = !sound;
    setSound(nextState);
    setSoundEnabled(nextState);
    if (nextState) {
      playSound('coin');
    }
  };

  const navLinks = [
    { href: '#kits', labelEn: 'Kits', labelEs: 'Kits', labelPt: 'Kits' },
    { href: '#calculator', labelEn: 'Host ROI', labelEs: 'Calculadora ROI', labelPt: 'Retorno (ROI)' },
    { href: '#advantages', labelEn: 'Why Game Den?', labelEs: '¿Por qué Game Den?', labelPt: 'Por que Game Den?' },
    { href: '#faq', labelEn: 'Questions', labelEs: 'Preguntas', labelPt: 'Dúvidas' }
  ];

  // Ordered strictly as requested: 1 - EN, 2 - ES, 3 - PT (only siglas)
  const languageSiglas: Language[] = ['en', 'es', 'pt'];

  const getNavLinkLabel = (link: typeof navLinks[0]) => {
    if (lang === 'pt') return link.labelPt;
    if (lang === 'es') return link.labelEs;
    return link.labelEn;
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#0e0b29]/95 border-b border-[#3a3480]/60 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[84px] py-2.5 sm:py-2 flex items-center justify-between gap-4 sm:gap-8">
        
        {/* Zone 1: Brand wordmark element + 3 horizontal bars trigger directly under RETROSTAY */}
        <div className="flex flex-col items-start justify-center shrink-0">
          <a 
            href="#top" 
            onClick={() => playSound('blip')}
            className="group whitespace-nowrap shrink-0 transition-opacity hover:opacity-95"
            aria-label="RetroStay Home"
          >
            <BrandLogo size="md" />
          </a>

          {/* Tres rayas horizontales debajo de RETROSTAY para abrir el menú en mobile/tablet */}
          <button
            onClick={() => {
              playSound('switch');
              setMobileMenuOpen(!mobileMenuOpen);
            }}
            type="button"
            className="lg:hidden mt-1.5 flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#16123e] hover:bg-[#201b59] border border-[#FF7A00]/70 hover:border-[#FF7A00] transition-all cursor-pointer shadow-[0_0_12px_rgba(255,122,0,0.3)] active:scale-95 group"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {/* Tres rayas horizontales visibles y gruesas con animación */}
            <div className="flex flex-col justify-between w-5 h-3.5">
              <span className={`h-[2.5px] w-full rounded-full bg-[#FF7A00] transition-all duration-300 ${mobileMenuOpen ? 'rotate-45 translate-y-[5.5px]' : ''}`} />
              <span className={`h-[2.5px] w-full rounded-full bg-[#35e6d8] transition-all duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`} />
              <span className={`h-[2.5px] w-full rounded-full bg-[#ff4d94] transition-all duration-300 ${mobileMenuOpen ? '-rotate-45 -translate-y-[5.5px]' : ''}`} />
            </div>
            <span className="text-[11px] font-mono font-bold tracking-wider text-white uppercase group-hover:text-[#ffc93c] transition-colors">
              {mobileMenuOpen 
                ? (lang === 'pt' ? 'FECHAR' : lang === 'es' ? 'CERRAR' : 'CLOSE')
                : (lang === 'pt' ? 'MENU' : lang === 'es' ? 'MENÚ' : 'MENU')}
            </span>
          </button>
        </div>

        {/* Zone 2: Concise single-line nav links (desktop) */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#b9b3e0]">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => playSound('blip')}
              className="hover:text-white transition-colors hover:underline underline-offset-8 decoration-[#FF7A00] whitespace-nowrap shrink-0"
            >
              {getNavLinkLabel(link)}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action + Sound toggle + Siglas Language Selector */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Sound FX Toggle */}
          <button
            onClick={handleSoundToggle}
            type="button"
            className="p-2 rounded-lg text-[#b9b3e0] hover:text-[#ffc93c] hover:bg-[#1f1a52] transition-colors border border-transparent hover:border-[#3a3480]"
            title={sound ? 'Mute retro sound FX' : 'Enable retro sound FX'}
            aria-label="Toggle retro audio"
          >
            {sound ? <Volume2 className="w-5 h-5 text-[#ffc93c]" /> : <VolumeX className="w-5 h-5 opacity-60" />}
          </button>

          {/* Language Selector: 1-EN, 2-ES, 3-PT (only siglas) */}
          <div className="flex items-center p-0.5 rounded-lg bg-[#141038] border border-[#3a3480] text-xs font-mono font-bold tracking-wider">
            {languageSiglas.map((code) => {
              const sigla = code.toUpperCase();
              const isActive = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    playSound('switch');
                    onSetLang(code);
                  }}
                  className={`px-2 sm:px-2.5 py-1 rounded-md transition-all uppercase ${
                    isActive
                      ? 'bg-[#FF7A00] text-white shadow-[0_0_10px_rgba(255,122,0,0.5)] font-bold'
                      : 'text-[#b9b3e0] hover:text-white hover:bg-[#1f1a52]'
                  }`}
                  aria-label={`Language ${sigla}`}
                >
                  {sigla}
                </button>
              );
            })}
          </div>

          {/* Primary CTA Button */}
          <button
            onClick={() => {
              playSound('coin');
              setMobileMenuOpen(false);
              onReserveClick();
            }}
            type="button"
            className="hidden sm:flex px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#FF7A00] to-[#ff4d94] hover:from-[#ff8c1a] hover:to-[#ff6aa7] rounded-lg shadow-[0_0_20px_rgba(255,122,0,0.4)] hover:shadow-[0_0_25px_rgba(255,122,0,0.6)] transition-all active:scale-95 whitespace-nowrap shrink-0 items-center gap-1.5 sm:gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {lang === 'pt' ? 'Reservar Kit' : lang === 'es' ? 'Reservar Kit' : 'Reserve a Kit'}
            </span>
          </button>
        </div>

      </div>

      {/* Mobile & Tablet Dropdown Navigation Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden w-full border-t border-[#3a3480]/80 bg-[#0e0b29]/98 backdrop-blur-2xl shadow-2xl px-4 sm:px-6 py-4 animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  playSound('blip');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between py-3 px-3.5 rounded-xl text-base font-semibold text-[#d0caee] hover:text-white hover:bg-[#1a154a] active:bg-[#251f66] transition-colors border border-transparent hover:border-[#3a3480]/50"
              >
                <span className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#FF7A00] shadow-[0_0_8px_rgba(255,122,0,0.8)]" />
                  {getNavLinkLabel(link)}
                </span>
                <ChevronRight className="w-4 h-4 text-[#7d77b0]" />
              </a>
            ))}
          </nav>

          {/* Mobile CTA inside Drawer (prominent for phone users) */}
          <div className="mt-4 pt-3 border-t border-[#252055]">
            <button
              onClick={() => {
                playSound('coin');
                setMobileMenuOpen(false);
                onReserveClick();
              }}
              type="button"
              className="w-full py-3.5 text-sm font-bold text-white bg-gradient-to-r from-[#FF7A00] to-[#ff4d94] hover:from-[#ff8c1a] hover:to-[#ff6aa7] rounded-xl shadow-[0_0_20px_rgba(255,122,0,0.45)] flex items-center justify-center gap-2 active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {lang === 'pt' ? 'Reservar Kit Agora' : lang === 'es' ? 'Reservar Kit Ahora' : 'Reserve a Kit Now'}
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
