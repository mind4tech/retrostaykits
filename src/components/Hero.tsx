import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Language } from '../types';
import { playSound } from '../utils/sound';
import familyHeroImage from '../assets/images/family_game_den_florida_final.jpg';

interface HeroProps {
  lang: Language;
  onExploreKits: () => void;
  onOpenReserve: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  lang,
  onExploreKits,
  onOpenReserve
}) => {

  return (
    <section className="relative overflow-hidden pt-8 pb-16 lg:pt-14 lg:pb-24 border-b border-[#2b2568]/60">
      {/* Background radial glow with two-tone accents: orange & cyan */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-[#FF7A00]/15 via-[#35e6d8]/10 to-transparent blur-[120px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Split grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Left Column */}
          <div className="lg:col-span-6 xl:col-span-7 flex flex-col items-start">
            
            {/* Quiet text kicker - stays on one line on desktop/full page */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-[#35e6d8] mb-4 sm:whitespace-nowrap">
              <span className="whitespace-nowrap">
                {lang === 'pt'
                  ? 'Kits Prontos para Airbnb & Aluguel de Temporada'
                  : lang === 'es'
                  ? 'Kits listos para Airbnb & Alojamientos'
                  : 'Turnkey Game Den Kits for Vacation Rentals'}
              </span>
              <span aria-hidden="true" className="text-[#35e6d8]/70">·</span>
              <span className="whitespace-nowrap">
                {lang === 'pt' ? 'Lote Exclusivo 2026' : lang === 'es' ? 'Edición Limitada 2026' : 'First-Run Available'}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight text-white mb-6 text-balance">
              {lang === 'pt'
                ? 'Dê aos seus hóspedes uma Experiência inesquecível'
                : lang === 'es' 
                ? 'Ofrece a tus huéspedes una Experiencia inolvidable'
                : 'Give your guests an Experience to remember'}
            </h1>

            <p className="text-lg sm:text-xl text-[#b9b3e0] leading-relaxed max-w-xl mb-8">
              {lang === 'pt'
                ? 'Apresentamos o The Game Den: um espaço com um console de videogame retrô, combinado com um letreiro neon brilhante e arte de parede, em um kit com um guia de instalação simples. Fácil de montar.'
                : lang === 'es'
                ? 'Presentamos The Game Den: un espacio con una consola retro de videojuegos, acompañado de un letrero de neón brillante y arte de pared, todo empacado con una guía de instalación sencilla. Fácil de configurar.'
                : 'Introducing The Game Den: a space featuring a retro game console, bundled with a glowing neon sign and wall art, and packaged with a simple installation guide. Easy to set up.'}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto mb-8">
              <button
                onClick={() => {
                  playSound('coin');
                  onExploreKits();
                }}
                className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-[#FF7A00] to-[#ff4d94] hover:from-[#ff8c1a] hover:to-[#ff6aa7] text-white font-bold text-base rounded-lg shadow-[0_0_25px_rgba(255,122,0,0.45)] hover:shadow-[0_0_35px_rgba(255,122,0,0.65)] transition-all flex items-center justify-center gap-2.5 active:scale-95 whitespace-nowrap"
              >
                <span>
                  {lang === 'pt' ? 'Ver kits e preços' : lang === 'es' ? 'Ver los kits y precios' : 'See the kits'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => {
                  playSound('blip');
                  onOpenReserve();
                }}
                className="w-full sm:w-auto px-6 py-3.5 bg-transparent hover:bg-[#35e6d8]/10 text-[#35e6d8] border-2 border-[#35e6d8] font-bold text-base rounded-lg transition-all flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap"
              >
                <span>
                  {lang === 'pt' ? 'Garantir meu kit' : lang === 'es' ? 'Reservar kit prioritario' : 'Reserve a kit'}
                </span>
              </button>
            </div>

            {/* Micro Trust markers */}
            <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-[#9d97cf]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#35e6d8]" />
                {lang === 'pt' ? 'Sem furos nem reformas' : lang === 'es' ? 'Sin cables sueltos ni taladros' : 'No drills or wiring needed'}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#35e6d8]" />
                {lang === 'pt' ? 'Consoles oficiais originais' : lang === 'es' ? 'Hardware oficial no modificado' : '100% factory original hardware'}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#35e6d8]" />
                {lang === 'pt' ? 'Garantia de 7 dias no recebimento' : lang === 'es' ? 'Garantía 7 días de desempaque' : '7-day replacement warranty'}
              </span>
            </div>

          </div>

          {/* Right Column: Hero Photo - Family Playing */}
          <div className="lg:col-span-6 xl:col-span-5 w-full">
            <div className="relative rounded-2xl overflow-hidden border-2 border-[#3a3480] bg-[#0b0920] shadow-[0_0_50px_rgba(0,0,0,0.8)] shadow-[#FF7A00]/20 group">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={familyHeroImage}
                  alt="Family joyfully playing retro games together in vacation rental with Game Den neon sign above television"
                  className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                  loading="eager"
                />
              </div>
            </div>
          </div>

        </div>

        {/* 4-metric strip */}
        <div className="mt-14 pt-10 border-t border-[#3a3480]/50 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="p-4 rounded-xl bg-[#1b1747]/40 border border-[#3a3480]/40">
            <div className="font-display text-2xl sm:text-3xl text-[#ffc93c] tabular-nums mb-1">35 MIN</div>
            <div className="text-sm font-semibold text-white">
              {lang === 'pt' ? 'Montagem Rápida' : lang === 'es' ? 'Instalación Express' : 'Total Setup Time'}
            </div>
            <div className="text-xs text-[#b9b3e0] mt-0.5">
              {lang === 'pt' ? 'Sem furadeira ou técnicos' : lang === 'es' ? 'Sin electricistas ni herramientas' : 'Zero tools or tech skills'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#1b1747]/40 border border-[#3a3480]/40">
            <div className="font-display text-2xl sm:text-3xl text-[#35e6d8] tabular-nums mb-1">100%</div>
            <div className="text-sm font-semibold text-white">
              {lang === 'pt' ? 'Sem Danos na Parede' : lang === 'es' ? 'Cero Daños en Pared' : 'Removable Adhesive'}
            </div>
            <div className="text-xs text-[#b9b3e0] mt-0.5">
              {lang === 'pt' ? 'Fitas 3M Command inclusas' : lang === 'es' ? 'Tiras 3M Command incluidas' : '3M Command strips included'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#1b1747]/40 border border-[#3a3480]/40">
            <div className="font-display text-2xl sm:text-3xl text-[#FF7A00] tabular-nums mb-1 flex items-baseline gap-1.5 flex-wrap">
              <span>+12%</span>
              <span className="text-xs font-sans font-medium text-[#ffd0b0]">Average Daily Rate</span>
            </div>
            <div className="text-sm font-semibold text-white">
              {lang === 'pt' ? 'Diária Média Maior' : lang === 'es' ? 'Mayor Tarifa Promedio' : 'Average Rate Lift'}
            </div>
            <div className="text-xs text-[#b9b3e0] mt-0.5">
              {lang === 'pt' ? 'Filtro gamer no Airbnb' : lang === 'es' ? 'Amenidad destacada en Airbnb' : 'Airbnb game amenity boost'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#1b1747]/40 border border-[#3a3480]/40">
            <div className="font-display text-2xl sm:text-3xl text-white tabular-nums mb-1">7 DAYS</div>
            <div className="text-sm font-semibold text-white">
              {lang === 'pt' ? 'Garantia de Envio' : lang === 'es' ? 'Garantía Total' : 'Delivery Guarantee'}
            </div>
            <div className="text-xs text-[#b9b3e0] mt-0.5">
              {lang === 'pt' ? 'Troca expressa sem custo' : lang === 'es' ? 'Reemplazo express sin coste' : 'Free fast replacement'}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
